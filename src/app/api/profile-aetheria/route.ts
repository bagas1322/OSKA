import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import {
  getProfileAetheriaSetting,
  saveProfileAetheriaSetting,
  type PhilosophyItem,
} from "@/lib/profile-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const setting = await getProfileAetheriaSetting();
  return NextResponse.json({ setting });
}

export async function PUT(request: Request) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  if (role !== "OSIS") {
    return NextResponse.json(
      { error: "Hanya admin OSIS yang dapat mengubah Profile Aetheria." },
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
  const subjudul = String(body.subjudul ?? "").trim();
  const maknaNama = String(body.maknaNama ?? "").trim();
  const bannerUrl = String(body.bannerUrl ?? "").trim();
  const rawNilai = Array.isArray(body.nilaiBudaya) ? body.nilaiBudaya : [];
  const nilaiBudaya = rawNilai
    .map((item) => String(item ?? "").trim())
    .filter(Boolean);

  const rawFilosofi = Array.isArray(body.filosofi) ? body.filosofi : [];
  const filosofi: PhilosophyItem[] = rawFilosofi
    .map((item, idx) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        code: String(obj.code ?? String(idx + 1).padStart(2, "0")).trim(),
        element: String(obj.element ?? "").trim(),
        meaning: String(obj.meaning ?? "").trim(),
      };
    })
    .filter((item) => item.element && item.meaning);

  if (!judul || !maknaNama || filosofi.length === 0) {
    return NextResponse.json(
      { error: "Judul kabinet, makna nama, dan minimal 1 filosofi logo wajib diisi." },
      { status: 400 }
    );
  }

  const { setting, storageMode } = await saveProfileAetheriaSetting({
    judul,
    subjudul: subjudul || "Identitas Resmi Periode 2026/2027",
    maknaNama,
    nilaiBudaya,
    filosofi,
    bannerUrl: bannerUrl || "/images/hero-oska-2627.jpg",
  });

  revalidateTag("profile-aetheria");
  revalidatePath("/profile-aetheria");

  return NextResponse.json({ setting, storageMode });
}
