import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { clearDivisionGroupPhoto, updateDivisionProfile } from "@/lib/division-store";

const prokerItemSchema = z.object({
  namaProker: z.string().trim().min(2).max(160),
  deskripsi: z.string().trim().min(2).max(600),
  status: z.string().trim().min(2).max(40),
});

const updateDivisionSchema = z.object({
  nama: z.string().trim().min(2).max(140).optional(),
  deskripsi: z.string().trim().min(5).max(2000).optional(),
  groupPhotoUrl: z.string().max(400).optional(),
  bannerPhotoUrl: z.string().max(400).optional(),
  proker: z.array(prokerItemSchema).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const { slug } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = updateDivisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data divisi tidak valid." },
      { status: 400 }
    );
  }

  const updated = await updateDivisionProfile(session.user.role, slug, parsed.data);
  if (!updated) {
    return NextResponse.json(
      { error: "Divisi tidak ditemukan untuk peran Anda." },
      { status: 404 }
    );
  }

  const basePath = session.user.role === "OSIS" ? "/struktur-osis" : "/struktur-mpk";
  revalidatePath(basePath);
  revalidatePath(`${basePath}/${slug}`);
  return NextResponse.json({ division: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const { slug } = await context.params;
  const updated = await clearDivisionGroupPhoto(session.user.role, slug);
  if (!updated) {
    return NextResponse.json(
      { error: "Divisi tidak ditemukan untuk peran Anda." },
      { status: 404 }
    );
  }

  const basePath = session.user.role === "OSIS" ? "/struktur-osis" : "/struktur-mpk";
  revalidatePath(basePath);
  revalidatePath(`${basePath}/${slug}`);
  return NextResponse.json({ ok: true, division: updated });
}
