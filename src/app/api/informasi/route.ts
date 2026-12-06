import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { INFORMASI_CATEGORIES, type OrgRole } from "@/lib/data";
import { createInformationPost, listInformationPosts } from "@/lib/content-store";

const createPostSchema = z.object({
  judul: z.string().trim().min(4, "Judul minimal 4 karakter.").max(160),
  kategori: z.enum(INFORMASI_CATEGORIES),
  tanggal: z.string().trim().min(4, "Tanggal pelaksanaan wajib diisi.").max(40),
  posterUrl: z.string().max(300).optional().nullable(),
  deskripsi: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(4000),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orgParam = searchParams.get("org");
  const orgFilter: OrgRole | undefined =
    orgParam === "OSIS" || orgParam === "MPK" ? orgParam : undefined;

  const data = await listInformationPosts(orgFilter);
  return NextResponse.json(data);
}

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

  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Isian informasi tidak valid." },
      { status: 400 }
    );
  }

  const result = await createInformationPost(session.user.role, parsed.data);
  revalidatePath("/informasi");
  return NextResponse.json(result, { status: 201 });
}
