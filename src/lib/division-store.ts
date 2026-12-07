import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  MPK_KOMISI_META,
  OSIS_DEPARTEMEN_META,
  type OrgRole,
  type ProkerItem,
} from "@/lib/data";

export interface DivisionProfileRecord {
  org: OrgRole;
  nomor: number;
  slug: string;
  kode: string;
  nama: string;
  fokus: string;
  deskripsi: string;
  groupPhotoUrl: string;
  bannerPhotoUrl: string;
  proker: ProkerItem[];
}

function getDefaultDivisions(org: OrgRole): DivisionProfileRecord[] {
  if (org === "OSIS") {
    return OSIS_DEPARTEMEN_META.map((d) => ({
      org: "OSIS",
      nomor: d.nomor,
      slug: d.slug,
      kode: d.kode,
      nama: d.nama,
      fokus: d.fokus,
      deskripsi: d.deskripsi,
      groupPhotoUrl: d.groupPhoto,
      bannerPhotoUrl: d.bannerPhoto,
      proker: d.proker,
    }));
  }
  return MPK_KOMISI_META.map((k) => ({
    org: "MPK",
    nomor: k.nomor,
    slug: k.slug,
    kode: k.kode,
    nama: `${k.nama} - ${k.fokus}`,
    fokus: k.fokus,
    deskripsi: k.deskripsi,
    groupPhotoUrl: k.groupPhoto,
    bannerPhotoUrl: k.bannerPhoto,
    proker: k.proker,
  }));
}

function parseProker(json: string | null | undefined, fallback: ProkerItem[]): ProkerItem[] {
  if (!json) return fallback;
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to default proker list if stored JSON is malformed.
  }
  return fallback;
}

const getCachedDivisions = unstable_cache(
  async (org: OrgRole): Promise<DivisionProfileRecord[]> => {
    const defaults = getDefaultDivisions(org);
    try {
      const rows = await prisma.divisionProfile.findMany({ where: { org } });
      const bySlug = new Map(rows.map((r) => [r.slug, r]));
      return defaults.map((def) => {
        const saved = bySlug.get(def.slug);
        if (!saved) return def;
        return {
          ...def,
          nama: saved.nama || def.nama,
          deskripsi: saved.deskripsi || def.deskripsi,
          groupPhotoUrl: saved.groupPhotoUrl ?? "",
          bannerPhotoUrl: saved.bannerPhotoUrl ?? "",
          proker: parseProker(saved.prokerJson, def.proker),
        };
      });
    } catch {
      return defaults;
    }
  },
  ["divisions-by-org"],
  { revalidate: 60, tags: ["divisions"] }
);

export async function listDivisions(org: OrgRole): Promise<DivisionProfileRecord[]> {
  return getCachedDivisions(org);
}

export async function getDivisionBySlug(
  org: OrgRole,
  slug: string
): Promise<DivisionProfileRecord | null> {
  const all = await listDivisions(org);
  return all.find((d) => d.slug === slug) ?? null;
}

export async function updateDivisionProfile(
  org: OrgRole,
  slug: string,
  input: {
    nama?: string;
    deskripsi?: string;
    groupPhotoUrl?: string;
    bannerPhotoUrl?: string;
    proker?: ProkerItem[];
  }
): Promise<DivisionProfileRecord | null> {
  const current = await getDivisionBySlug(org, slug);
  if (!current) return null;

  const nextNama = input.nama?.trim() || current.nama;
  const nextDeskripsi = input.deskripsi?.trim() || current.deskripsi;
  const nextGroupPhoto =
    input.groupPhotoUrl !== undefined ? input.groupPhotoUrl.trim() : current.groupPhotoUrl;
  const nextBannerPhoto =
    input.bannerPhotoUrl !== undefined ? input.bannerPhotoUrl.trim() : current.bannerPhotoUrl;
  const nextProker = input.proker ?? current.proker;

  await prisma.divisionProfile.upsert({
    where: { slug },
    update: {
      nama: nextNama,
      deskripsi: nextDeskripsi,
      groupPhotoUrl: nextGroupPhoto,
      bannerPhotoUrl: nextBannerPhoto,
      prokerJson: JSON.stringify(nextProker),
    },
    create: {
      org,
      slug,
      kode: current.kode,
      nama: nextNama,
      deskripsi: nextDeskripsi,
      groupPhotoUrl: nextGroupPhoto,
      bannerPhotoUrl: nextBannerPhoto,
      prokerJson: JSON.stringify(nextProker),
    },
  });

  revalidateTag("divisions");

  return {
    ...current,
    nama: nextNama,
    deskripsi: nextDeskripsi,
    groupPhotoUrl: nextGroupPhoto,
    bannerPhotoUrl: nextBannerPhoto,
    proker: nextProker,
  };
}

export async function clearDivisionGroupPhoto(
  org: OrgRole,
  slug: string
): Promise<DivisionProfileRecord | null> {
  return updateDivisionProfile(org, slug, { groupPhotoUrl: "" });
}
