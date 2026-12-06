import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { deleteOrgMember, updateOrgMember } from "@/lib/org-store";

const patchMemberSchema = z.object({
  group: z.enum(["BPH", "DEPARTEMEN", "KOMISI"]).optional(),
  unitCode: z.string().max(40).optional().nullable(),
  unitName: z.string().max(120).optional().nullable(),
  isLeader: z.boolean().optional(),
  roleTitle: z.string().trim().min(2).max(120).optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  photoUrl: z.string().max(600).optional(),
  sortOrder: z.number().int().min(1).max(999).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = patchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data perubahan pengurus tidak valid." }, { status: 400 });
  }

  const result = await updateOrgMember(id, session.user.role, parsed.data);
  if (!result.member) {
    return NextResponse.json(
      { error: "Pengurus tidak ditemukan pada organisasi Anda." },
      { status: 404 }
    );
  }

  revalidatePath("/struktur-osis", "layout");
  revalidatePath("/struktur-mpk", "layout");
  return NextResponse.json(result);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await deleteOrgMember(id, session.user.role);
  if (!result.deleted) {
    return NextResponse.json(
      { error: "Pengurus tidak ditemukan pada organisasi Anda." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
