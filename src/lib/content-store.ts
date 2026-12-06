import { prisma } from "@/lib/prisma";
import { SITE_INFO, type OrgRole } from "@/lib/data";

export interface InformationPostRecord {
  id: string;
  org: OrgRole;
  judul: string;
  kategori: string;
  tanggal: string;
  posterUrl: string;
  deskripsi: string;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSettingRecord {
  heroImageUrl: string;
  subtitle: string;
  tagline: string;
  updatedAt: string;
}

const HERO_ROW_ID = "beranda-hero";

const DEFAULT_HERO: HeroSettingRecord = {
  heroImageUrl: "/images/hero-oska-2627.jpg",
  subtitle: `${SITE_INFO.cabinetName} ${SITE_INFO.period}`,
  tagline: SITE_INFO.tagline,
  updatedAt: new Date().toISOString(),
};

const globalContentMemory = globalThis as unknown as {
  aetheriaInfoPosts?: InformationPostRecord[];
  aetheriaHeroSetting?: HeroSettingRecord;
};

function getMemoryInfoPosts(): InformationPostRecord[] {
  if (!globalContentMemory.aetheriaInfoPosts) {
    globalContentMemory.aetheriaInfoPosts = [];
  }
  return globalContentMemory.aetheriaInfoPosts;
}

function getMemoryHeroSetting(): HeroSettingRecord {
  if (!globalContentMemory.aetheriaHeroSetting) {
    globalContentMemory.aetheriaHeroSetting = { ...DEFAULT_HERO };
  }
  return globalContentMemory.aetheriaHeroSetting;
}

export async function listInformationPosts(
  orgFilter?: OrgRole
): Promise<{ items: InformationPostRecord[]; storageMode: "postgres" | "memory" }> {
  try {
    const rows = await prisma.informationPost.findMany({
      where: orgFilter ? { org: orgFilter } : undefined,
      orderBy: { createdAt: "desc" },
    });
    return {
      storageMode: "postgres",
      items: rows.map((row) => ({
        id: row.id,
        org: row.org as OrgRole,
        judul: row.judul,
        kategori: row.kategori,
        tanggal: row.tanggal,
        posterUrl: row.posterUrl ?? "",
        deskripsi: row.deskripsi,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
    };
  } catch {
    const all = getMemoryInfoPosts();
    const items = orgFilter ? all.filter((p) => p.org === orgFilter) : [...all];
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { items, storageMode: "memory" };
  }
}

export async function getInformationPostById(
  id: string
): Promise<InformationPostRecord | null> {
  try {
    const row = await prisma.informationPost.findUnique({ where: { id } });
    if (row) {
      return {
        id: row.id,
        org: row.org as OrgRole,
        judul: row.judul,
        kategori: row.kategori,
        tanggal: row.tanggal,
        posterUrl: row.posterUrl ?? "",
        deskripsi: row.deskripsi,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      };
    }
  } catch {
    // Fallback to memory store below.
  }
  return getMemoryInfoPosts().find((p) => p.id === id) ?? null;
}

export async function createInformationPost(
  org: OrgRole,
  input: {
    judul: string;
    kategori: string;
    tanggal: string;
    posterUrl?: string | null;
    deskripsi: string;
  }
): Promise<{ post: InformationPostRecord; storageMode: "postgres" | "memory" }> {
  try {
    const created = await prisma.informationPost.create({
      data: {
        org,
        judul: input.judul.trim(),
        kategori: input.kategori,
        tanggal: input.tanggal.trim(),
        posterUrl: input.posterUrl?.trim() || null,
        deskripsi: input.deskripsi.trim(),
      },
    });
    return {
      storageMode: "postgres",
      post: {
        id: created.id,
        org: created.org as OrgRole,
        judul: created.judul,
        kategori: created.kategori,
        tanggal: created.tanggal,
        posterUrl: created.posterUrl ?? "",
        deskripsi: created.deskripsi,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
    };
  } catch {
    const now = new Date().toISOString();
    const post: InformationPostRecord = {
      id: `info-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      org,
      judul: input.judul.trim(),
      kategori: input.kategori,
      tanggal: input.tanggal.trim(),
      posterUrl: input.posterUrl?.trim() ?? "",
      deskripsi: input.deskripsi.trim(),
      createdAt: now,
      updatedAt: now,
    };
    getMemoryInfoPosts().unshift(post);
    return { post, storageMode: "memory" };
  }
}

export async function updateInformationPost(
  id: string,
  org: OrgRole,
  patch: Partial<{
    judul: string;
    kategori: string;
    tanggal: string;
    posterUrl: string;
    deskripsi: string;
  }>
): Promise<{ post: InformationPostRecord | null; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.informationPost.findFirst({ where: { id, org } });
    if (!existing) return { post: null, storageMode: "postgres" };
    const updated = await prisma.informationPost.update({
      where: { id },
      data: {
        ...(patch.judul !== undefined ? { judul: patch.judul.trim() } : {}),
        ...(patch.kategori !== undefined ? { kategori: patch.kategori } : {}),
        ...(patch.tanggal !== undefined ? { tanggal: patch.tanggal.trim() } : {}),
        ...(patch.posterUrl !== undefined ? { posterUrl: patch.posterUrl } : {}),
        ...(patch.deskripsi !== undefined ? { deskripsi: patch.deskripsi.trim() } : {}),
      },
    });
    return {
      storageMode: "postgres",
      post: {
        id: updated.id,
        org: updated.org as OrgRole,
        judul: updated.judul,
        kategori: updated.kategori,
        tanggal: updated.tanggal,
        posterUrl: updated.posterUrl ?? "",
        deskripsi: updated.deskripsi,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    };
  } catch {
    const store = getMemoryInfoPosts();
    const target = store.find((p) => p.id === id && p.org === org);
    if (!target) return { post: null, storageMode: "memory" };
    if (patch.judul !== undefined) target.judul = patch.judul.trim();
    if (patch.kategori !== undefined) target.kategori = patch.kategori;
    if (patch.tanggal !== undefined) target.tanggal = patch.tanggal.trim();
    if (patch.posterUrl !== undefined) target.posterUrl = patch.posterUrl;
    if (patch.deskripsi !== undefined) target.deskripsi = patch.deskripsi.trim();
    target.updatedAt = new Date().toISOString();
    return { post: { ...target }, storageMode: "memory" };
  }
}

export async function deleteInformationPost(
  id: string,
  org: OrgRole
): Promise<{ deleted: boolean; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.informationPost.findFirst({ where: { id, org } });
    if (!existing) return { deleted: false, storageMode: "postgres" };
    await prisma.informationPost.delete({ where: { id } });
    return { deleted: true, storageMode: "postgres" };
  } catch {
    const store = getMemoryInfoPosts();
    const idx = store.findIndex((p) => p.id === id && p.org === org);
    if (idx === -1) return { deleted: false, storageMode: "memory" };
    store.splice(idx, 1);
    return { deleted: true, storageMode: "memory" };
  }
}

export async function getHeroSetting(): Promise<HeroSettingRecord> {
  try {
    const row = await prisma.siteHeroSetting.findUnique({
      where: { id: HERO_ROW_ID },
    });
    if (row) {
      return {
        heroImageUrl: row.heroImageUrl,
        subtitle: row.subtitle,
        tagline: row.tagline,
        updatedAt: row.updatedAt.toISOString(),
      };
    }
  } catch {
    // Fallback to memory setting when DB is unreachable.
  }
  return { ...getMemoryHeroSetting() };
}

export async function updateHeroSetting(input: {
  heroImageUrl?: string;
  subtitle?: string;
  tagline?: string;
}): Promise<HeroSettingRecord> {
  const current = await getHeroSetting();
  const nextImage = input.heroImageUrl?.trim() || current.heroImageUrl;
  const nextSubtitle = input.subtitle?.trim() || current.subtitle;
  const nextTagline = input.tagline?.trim() || current.tagline;

  try {
    const saved = await prisma.siteHeroSetting.upsert({
      where: { id: HERO_ROW_ID },
      update: {
        heroImageUrl: nextImage,
        subtitle: nextSubtitle,
        tagline: nextTagline,
      },
      create: {
        id: HERO_ROW_ID,
        heroImageUrl: nextImage,
        subtitle: nextSubtitle,
        tagline: nextTagline,
      },
    });
    return {
      heroImageUrl: saved.heroImageUrl,
      subtitle: saved.subtitle,
      tagline: saved.tagline,
      updatedAt: saved.updatedAt.toISOString(),
    };
  } catch {
    const mem = getMemoryHeroSetting();
    mem.heroImageUrl = nextImage;
    mem.subtitle = nextSubtitle;
    mem.tagline = nextTagline;
    mem.updatedAt = new Date().toISOString();
    return { ...mem };
  }
}
