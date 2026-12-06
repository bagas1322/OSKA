import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import type { OrgRole } from "@/lib/data";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["OSIS", "MPK"]),
});

// Local fallback accounts allow testing RBAC flows before a remote PostgreSQL URL is configured.
const FALLBACK_ACCOUNTS: Record<
  OrgRole,
  { id: string; email: string; password: string; name: string; role: OrgRole; division: string }
> = {
  OSIS: {
    id: "fallback-osis-admin",
    email: "osisaetheria@sch.id",
    password: "aetehriaosis123",
    name: "Pengurus OSIS Kabinet Aetheria",
    role: "OSIS",
    division: "Badan Pengurus Harian OSIS",
  },
  MPK: {
    id: "fallback-mpk-admin",
    email: "mpkaetheria@sch.id",
    password: "aetheriampk123",
    name: "Pengurus MPK Kabinet Aetheria",
    role: "MPK",
    division: "Badan Pengurus Harian MPK",
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password, role } = parsed.data;
        const normalizedEmail = email.trim().toLowerCase();

        try {
          const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
          });

          if (user && user.role === role) {
            const valid = await bcrypt.compare(password, user.passwordHash);
            if (!valid) return null;
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role as OrgRole,
              division: user.division ?? undefined,
            };
          }

          if (user && user.role !== role) {
            return null;
          }
        } catch {
          // Database unavailable in local preview; evaluate explicit dev fallback accounts below.
        }

        const fallback = FALLBACK_ACCOUNTS[role];
        if (normalizedEmail === fallback.email && password === fallback.password) {
          return {
            id: fallback.id,
            email: fallback.email,
            name: fallback.name,
            role: fallback.role,
            division: fallback.division,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.division = user.division;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = (token.role as OrgRole) ?? "OSIS";
        session.user.division = token.division as string | undefined;
      }
      return session;
    },
  },
});
