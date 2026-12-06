import type { NextAuthConfig } from "next-auth";
import type { OrgRole } from "@/lib/data";

export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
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
} satisfies NextAuthConfig;
