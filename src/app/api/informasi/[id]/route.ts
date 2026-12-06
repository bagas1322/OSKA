import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { INFORMASI_CATEGORIES } from "@/lib/data";
import { deleteInformationPost, updateInformationPost } from "@/lib/content-store";

const patchPostSchema = z.object({
  judul: z.string().trim().min(4).max(160).optional(),
  kategori: z.enum(INFORMASI_CATEGORIES).optional(),
  tanggal: z.string().trim().min(4).max(40).optional(),
  posterUrl: z.string().max(300).optional(),
  deskripsi: z.string().trim().min(10).max(4000).optional(),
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

  const parsed = patchPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Perubahan informasi tidak valid." }, { status: 400 });
  }

  const result = await updateInformationPost(id, session.user.role, parsed.data);
  if (!result.post) {
    return NextResponse.json(
      { error: "Informasi tidak ditemukan untuk peran Anda." },
      { status: 404 }
    );
  }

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
  const result = await deleteInformationPost(id, session.user.role);
  if (!result.deleted) {
    return NextResponse.json(
      { error: "Informasi tidak ditemukan untuk peran Anda." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
