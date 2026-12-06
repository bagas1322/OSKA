import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getOrgStructure, saveVisionMission } from "@/lib/org-store";

const updateVmSchema = z.object({
  visi: z.string().trim().min(10, "Teks visi minimal 10 karakter.").max(1000),
  misi: z.array(z.string().trim().min(5, "Setiap poin misi minimal 5 karakter.").max(500)).min(1, "Minimal 1 poin misi diperlukan."),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const data = await getOrgStructure(session.user.role);
  return NextResponse.json({ visionMission: data.visionMission, storageMode: data.storageMode });
}

export async function PUT(request: Request) {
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

  const parsed = updateVmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data Visi & Misi tidak valid." },
      { status: 400 }
    );
  }

  const result = await saveVisionMission(session.user.role, parsed.data);
  return NextResponse.json(result);
}
