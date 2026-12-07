import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { AETHERIA_PHILOSOPHY, SITE_INFO } from "@/lib/data";

export interface PhilosophyItem {
  code: string;
  element: string;
  meaning: string;
}

export interface ProfileAetheriaRecord {
  judul: string;
  subjudul: string;
  maknaNama: string;
  nilaiBudaya: string[];
  filosofi: PhilosophyItem[];
  bannerUrl: string;
  updatedAt: string;
}

const PROFILE_ROW_ID = "profile-aetheria";

export const DEFAULT_PROFILE_AETHERIA: ProfileAetheriaRecord = {
  judul: "Makna Nama Kabinet Aetheria 2026/2027",
  subjudul: `Identitas Resmi Periode ${SITE_INFO.period}`,
  maknaNama:
    "Aetheria berasal dari gagasan tentang ruang langit tertinggi yang jernih dan luas. Nama ini dipilih sebagai representasi tekad OSIS dan MPK SMK Negeri 1 Ciomas untuk menjadi ruang gerak yang terbuka, bercita-cita tinggi, namun tetap berpijak pada kebutuhan nyata seluruh siswa.\n\nDengan menggabungkan keberanian aksi eksekutif (OSIS) dan keteguhan integritas legislatif (MPK), Kabinet Aetheria hadir membawa budaya kerja yang kolaboratif, transparan, dan berdampak bagi sekolah.",
  nilaiBudaya: [
    "Kolaboratif: Sinergi lintas departemen OSIS, komisi MPK, dan ekstrakurikuler.",
    "Transparan: Terbuka dalam perencanaan, pelaksanaan, dan evaluasi program kerja.",
    "Responsif: Cepat menindaklanjuti aspirasi nyata warga SMKN 1 Ciomas.",
    "Berintegritas: Menjunjung etika organisasi dan tanggung jawab di setiap amanah.",
  ],
  filosofi: AETHERIA_PHILOSOPHY.map((item) => ({
    code: item.code,
    element: item.element,
    meaning: item.meaning,
  })),
  bannerUrl: "/images/hero-oska-2627.jpg",
  updatedAt: new Date(0).toISOString(),
};

const globalProfileMemory = globalThis as unknown as {
  aetheriaProfileSetting?: ProfileAetheriaRecord;
};

function parseFilosofi(raw: string | null | undefined): PhilosophyItem[] {
  if (!raw) return DEFAULT_PROFILE_AETHERIA.filosofi;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => ({
        code: String(item.code ?? String(idx + 1).padStart(2, "0")),
        element: String(item.element ?? ""),
        meaning: String(item.meaning ?? ""),
      }));
    }
  } catch {
    // Fallback to default philosophy items if stored JSON is malformed.
  }
  return DEFAULT_PROFILE_AETHERIA.filosofi;
}

const getCachedProfileAetheria = unstable_cache(
  async (): Promise<ProfileAetheriaRecord> => {
    try {
      const row = await prisma.profileAetheriaSetting.findUnique({
        where: { id: PROFILE_ROW_ID },
      });
      if (row) {
        return {
          judul: row.judul,
          subjudul: row.subjudul,
          maknaNama: row.maknaNama,
          nilaiBudaya:
            row.nilaiBudaya.length > 0
              ? row.nilaiBudaya
              : DEFAULT_PROFILE_AETHERIA.nilaiBudaya,
          filosofi: parseFilosofi(row.filosofiJson),
          bannerUrl: row.bannerUrl || DEFAULT_PROFILE_AETHERIA.bannerUrl,
          updatedAt: row.updatedAt.toISOString(),
        };
      }
    } catch {
      // Fallback to memory or default below.
    }
    return globalProfileMemory.aetheriaProfileSetting ?? DEFAULT_PROFILE_AETHERIA;
  },
  ["profile-aetheria-setting"],
  { revalidate: 60, tags: ["profile-aetheria"] }
);

export async function getProfileAetheriaSetting(): Promise<ProfileAetheriaRecord> {
  return getCachedProfileAetheria();
}

export async function saveProfileAetheriaSetting(input: {
  judul: string;
  subjudul: string;
  maknaNama: string;
  nilaiBudaya: string[];
  filosofi: PhilosophyItem[];
  bannerUrl: string;
}): Promise<{ setting: ProfileAetheriaRecord; storageMode: "postgres" | "memory" }> {
  const filosofiJson = JSON.stringify(input.filosofi);
  try {
    const row = await prisma.profileAetheriaSetting.upsert({
      where: { id: PROFILE_ROW_ID },
      create: {
        id: PROFILE_ROW_ID,
        judul: input.judul,
        subjudul: input.subjudul,
        maknaNama: input.maknaNama,
        nilaiBudaya: input.nilaiBudaya,
        filosofiJson,
        bannerUrl: input.bannerUrl,
      },
      update: {
        judul: input.judul,
        subjudul: input.subjudul,
        maknaNama: input.maknaNama,
        nilaiBudaya: input.nilaiBudaya,
        filosofiJson,
        bannerUrl: input.bannerUrl,
      },
    });
    return {
      storageMode: "postgres",
      setting: {
        judul: row.judul,
        subjudul: row.subjudul,
        maknaNama: row.maknaNama,
        nilaiBudaya: row.nilaiBudaya,
        filosofi: parseFilosofi(row.filosofiJson),
        bannerUrl: row.bannerUrl,
        updatedAt: row.updatedAt.toISOString(),
      },
    };
  } catch {
    const setting: ProfileAetheriaRecord = {
      judul: input.judul,
      subjudul: input.subjudul,
      maknaNama: input.maknaNama,
      nilaiBudaya: input.nilaiBudaya,
      filosofi: input.filosofi,
      bannerUrl: input.bannerUrl,
      updatedAt: new Date().toISOString(),
    };
    globalProfileMemory.aetheriaProfileSetting = setting;
    return { setting, storageMode: "memory" };
  }
}
