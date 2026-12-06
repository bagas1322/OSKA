import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { ASPIRASI_CATEGORIES } from "@/lib/data";
import { createAspiration, listAspirationsByRole } from "@/lib/aspirasi-store";

const createSchema = z.object({
  tujuan: z.enum(["OSIS", "MPK"]),
  kategori: z.enum(ASPIRASI_CATEGORIES),
  namaPengirim: z.string().max(120).optional(),
  deskripsi: z
    .string()
    .trim()
    .min(10, "Deskripsi aspirasi minimal 10 karakter agar dapat ditindaklanjuti.")
    .max(2000, "Deskripsi aspirasi maksimal 2000 karakter."),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const result = await listAspirationsByRole(session.user.role);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir.";
    return NextResponse.json({ error: firstIssue, issues: parsed.error.issues }, { status: 400 });
  }

  const created = await createAspiration(parsed.data);
  return NextResponse.json(created, { status: 201 });
}
