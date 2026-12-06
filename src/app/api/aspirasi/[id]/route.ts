import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { ASPIRASI_CATEGORIES } from "@/lib/data";
import { deleteAspiration, updateAspiration } from "@/lib/aspirasi-store";

const patchSchema = z.object({
  status: z.enum(["BARU", "DIPROSES", "SELESAI"]).optional(),
  tanggapan: z.string().max(1500).optional().nullable(),
  kategori: z.enum(ASPIRASI_CATEGORIES).optional(),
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

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Status, kategori, atau catatan tanggapan tidak valid." },
      { status: 400 }
    );
  }

  const result = await updateAspiration(id, session.user.role, parsed.data);
  if (!result.record) {
    return NextResponse.json(
      { error: "Aspirasi tidak ditemukan untuk peran Anda." },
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
  const result = await deleteAspiration(id, session.user.role);
  if (!result.deleted) {
    return NextResponse.json(
      { error: "Aspirasi tidak ditemukan untuk peran Anda." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
