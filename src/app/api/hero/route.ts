import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getHeroSetting, updateHeroSetting } from "@/lib/content-store";

const heroSchema = z.object({
  heroImageUrl: z.string().max(300).optional(),
  subtitle: z.string().trim().min(3, "Subjudul minimal 3 karakter.").max(120).optional(),
  tagline: z.string().trim().min(5, "Tagline minimal 5 karakter.").max(240).optional(),
});

export async function GET() {
  const hero = await getHeroSetting();
  return NextResponse.json({ hero });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  if (session.user.role !== "OSIS") {
    return NextResponse.json(
      { error: "Pengaturan Hero Beranda hanya dapat diakses oleh pengurus OSIS." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = heroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pengaturan Hero tidak valid." },
      { status: 400 }
    );
  }

  const hero = await updateHeroSetting(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ hero });
}
