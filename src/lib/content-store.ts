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
): Promise<{ items: InformationPostRecord[]; storageMode: "memory" }> {
  const all = getMemoryInfoPosts();
  const items = orgFilter ? all.filter((p) => p.org === orgFilter) : [...all];
  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return { items, storageMode: "memory" };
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
): Promise<{ post: InformationPostRecord; storageMode: "memory" }> {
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
): Promise<{ post: InformationPostRecord | null; storageMode: "memory" }> {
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

export async function deleteInformationPost(
  id: string,
  org: OrgRole
): Promise<{ deleted: boolean; storageMode: "memory" }> {
  const store = getMemoryInfoPosts();
  const idx = store.findIndex((p) => p.id === id && p.org === org);
  if (idx === -1) return { deleted: false, storageMode: "memory" };
  store.splice(idx, 1);
  return { deleted: true, storageMode: "memory" };
}

export async function getHeroSetting(): Promise<HeroSettingRecord> {
  return { ...getMemoryHeroSetting() };
}

export async function updateHeroSetting(input: {
  heroImageUrl?: string;
  subtitle?: string;
  tagline?: string;
}): Promise<HeroSettingRecord> {
  const current = getMemoryHeroSetting();
  if (input.heroImageUrl !== undefined && input.heroImageUrl.trim()) {
    current.heroImageUrl = input.heroImageUrl.trim();
  }
  if (input.subtitle !== undefined && input.subtitle.trim()) {
    current.subtitle = input.subtitle.trim();
  }
  if (input.tagline !== undefined && input.tagline.trim()) {
    current.tagline = input.tagline.trim();
  }
  current.updatedAt = new Date().toISOString();
  return { ...current };
}
