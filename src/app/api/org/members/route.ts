import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createOrgMember } from "@/lib/org-store";

const createMemberSchema = z.object({
  group: z.enum(["BPH", "DEPARTEMEN", "KOMISI"]),
  unitCode: z.string().max(40).optional().nullable(),
  unitName: z.string().max(120).optional().nullable(),
  isLeader: z.boolean().optional(),
  roleTitle: z.string().trim().min(2, "Jabatan minimal 2 karakter.").max(120),
  fullName: z.string().trim().min(2, "Nama pengurus minimal 2 karakter.").max(120),
  photoUrl: z.string().max(600).optional().nullable(),
  sortOrder: z.number().int().min(1).max(999).optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = createMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid." },
      { status: 400 }
    );
  }

  if (session.user.role === "MPK" && parsed.data.group === "DEPARTEMEN") {
    return NextResponse.json(
      { error: "Akun MPK hanya dapat mengelola BPH MPK dan Komisi 1-3." },
      { status: 403 }
    );
  }

  if (session.user.role === "OSIS" && parsed.data.group === "KOMISI") {
    return NextResponse.json(
      { error: "Akun OSIS hanya dapat mengelola BPH OSIS dan Departemen 1-6." },
      { status: 403 }
    );
  }

  const result = await createOrgMember(session.user.role, parsed.data);
  revalidatePath("/struktur-osis", "layout");
  revalidatePath("/struktur-mpk", "layout");
  return NextResponse.json(result, { status: 201 });
}
