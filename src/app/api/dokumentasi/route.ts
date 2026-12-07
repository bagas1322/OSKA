import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import {
  createDocumentationItem,
  listDocumentationItems,
} from "@/lib/dokumentasi-store";
import { DOKUMENTASI_CATEGORIES } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const { items, storageMode } = await listDocumentationItems();
  return NextResponse.json({ items, storageMode });
}

export async function POST(request: Request) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (role !== "OSIS") {
    return NextResponse.json(
      { error: "Hanya admin OSIS yang dapat menambahkan dokumentasi." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const judul = String(body.judul ?? "").trim();
  const kategori = String(body.kategori ?? "").trim() || DOKUMENTASI_CATEGORIES[0];
  const tanggal = String(body.tanggal ?? "").trim();
  const fotoUrl = String(body.fotoUrl ?? "").trim();
  const keterangan = String(body.keterangan ?? "").trim();

  if (!judul || !tanggal || !fotoUrl || !keterangan) {
    return NextResponse.json(
      { error: "Judul, tanggal, foto dokumentasi, dan keterangan wajib diisi." },
      { status: 400 }
    );
  }

  const { item, storageMode } = await createDocumentationItem({
    org: "OSIS",
    judul,
    kategori,
    tanggal,
    fotoUrl,
    keterangan,
  });

  revalidateTag("dokumentasi");
  revalidatePath("/dokumentasi");

  return NextResponse.json({ item, storageMode }, { status: 201 });
}
