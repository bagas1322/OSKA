import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import {
  deleteDocumentationItem,
  getDocumentationItemById,
  updateDocumentationItem,
} from "@/lib/dokumentasi-store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (role !== "OSIS") {
    return NextResponse.json(
      { error: "Hanya admin OSIS yang dapat mengubah dokumentasi." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await getDocumentationItemById(id);
  if (!existing) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const judul = body.judul !== undefined ? String(body.judul).trim() : undefined;
  const kategori = body.kategori !== undefined ? String(body.kategori).trim() : undefined;
  const tanggal = body.tanggal !== undefined ? String(body.tanggal).trim() : undefined;
  const fotoUrl = body.fotoUrl !== undefined ? String(body.fotoUrl).trim() : undefined;
  const keterangan =
    body.keterangan !== undefined ? String(body.keterangan).trim() : undefined;

  if (
    (judul !== undefined && !judul) ||
    (tanggal !== undefined && !tanggal) ||
    (fotoUrl !== undefined && !fotoUrl) ||
    (keterangan !== undefined && !keterangan)
  ) {
    return NextResponse.json(
      { error: "Field dokumentasi tidak boleh kosong." },
      { status: 400 }
    );
  }

  const { item, storageMode } = await updateDocumentationItem(id, {
    judul,
    kategori,
    tanggal,
    fotoUrl,
    keterangan,
  });

  if (!item) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  revalidateTag("dokumentasi");
  revalidatePath("/dokumentasi");

  return NextResponse.json({ item, storageMode });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (role !== "OSIS") {
    return NextResponse.json(
      { error: "Hanya admin OSIS yang dapat menghapus dokumentasi." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await getDocumentationItemById(id);
  if (!existing) {
    return NextResponse.json({ error: "Dokumentasi tidak ditemukan." }, { status: 404 });
  }

  const { deleted, storageMode } = await deleteDocumentationItem(id);
  if (!deleted) {
    return NextResponse.json({ error: "Gagal menghapus dokumentasi." }, { status: 404 });
  }

  revalidateTag("dokumentasi");
  revalidatePath("/dokumentasi");

  return NextResponse.json({ ok: true, storageMode });
}
