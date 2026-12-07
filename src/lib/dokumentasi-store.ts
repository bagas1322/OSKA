import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { OrgRole } from "@/lib/data";

export interface DocumentationItemRecord {
  id: string;
  org: OrgRole;
  judul: string;
  kategori: string;
  tanggal: string;
  fotoUrl: string;
  keterangan: string;
  createdAt: string;
  updatedAt: string;
}

const globalDocMemory = globalThis as unknown as {
  aetheriaDocs?: DocumentationItemRecord[];
};

function getMemoryDocs(): DocumentationItemRecord[] {
  if (!globalDocMemory.aetheriaDocs) {
    globalDocMemory.aetheriaDocs = [];
  }
  return globalDocMemory.aetheriaDocs;
}

function mapDocRow(row: {
  id: string;
  org: string;
  judul: string;
  kategori: string;
  tanggal: string;
  fotoUrl: string;
  keterangan: string;
  createdAt: Date;
  updatedAt: Date;
}): DocumentationItemRecord {
  return {
    id: row.id,
    org: (row.org as OrgRole) || "OSIS",
    judul: row.judul,
    kategori: row.kategori,
    tanggal: row.tanggal,
    fotoUrl: row.fotoUrl,
    keterangan: row.keterangan,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const getCachedDocumentationItems = unstable_cache(
  async (): Promise<{ items: DocumentationItemRecord[]; storageMode: "postgres" | "memory" }> => {
    try {
      const rows = await prisma.documentationItem.findMany({
        orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
      });
      return {
        storageMode: "postgres",
        items: rows.map(mapDocRow),
      };
    } catch {
      const items = [...getMemoryDocs()].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return { items, storageMode: "memory" };
    }
  },
  ["dokumentasi-list"],
  { revalidate: 60, tags: ["dokumentasi"] }
);

export async function listDocumentationItems(): Promise<{
  items: DocumentationItemRecord[];
  storageMode: "postgres" | "memory";
}> {
  return getCachedDocumentationItems();
}

export async function getDocumentationItemById(
  id: string
): Promise<DocumentationItemRecord | null> {
  try {
    const row = await prisma.documentationItem.findUnique({ where: { id } });
    if (row) return mapDocRow(row);
  } catch {
    // Fallback to memory store below.
  }
  return getMemoryDocs().find((item) => item.id === id) ?? null;
}

export async function createDocumentationItem(input: {
  org?: OrgRole;
  judul: string;
  kategori: string;
  tanggal: string;
  fotoUrl: string;
  keterangan: string;
}): Promise<{ item: DocumentationItemRecord; storageMode: "postgres" | "memory" }> {
  const org: OrgRole = input.org ?? "OSIS";
  try {
    const row = await prisma.documentationItem.create({
      data: {
        org,
        judul: input.judul,
        kategori: input.kategori,
        tanggal: input.tanggal,
        fotoUrl: input.fotoUrl,
        keterangan: input.keterangan,
      },
    });
    return { item: mapDocRow(row), storageMode: "postgres" };
  } catch {
    const now = new Date().toISOString();
    const record: DocumentationItemRecord = {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      org,
      judul: input.judul,
      kategori: input.kategori,
      tanggal: input.tanggal,
      fotoUrl: input.fotoUrl,
      keterangan: input.keterangan,
      createdAt: now,
      updatedAt: now,
    };
    getMemoryDocs().unshift(record);
    return { item: record, storageMode: "memory" };
  }
}

export async function updateDocumentationItem(
  id: string,
  input: {
    judul?: string;
    kategori?: string;
    tanggal?: string;
    fotoUrl?: string;
    keterangan?: string;
  }
): Promise<{ item: DocumentationItemRecord | null; storageMode: "postgres" | "memory" }> {
  try {
    const row = await prisma.documentationItem.update({
      where: { id },
      data: {
        ...(input.judul !== undefined ? { judul: input.judul } : {}),
        ...(input.kategori !== undefined ? { kategori: input.kategori } : {}),
        ...(input.tanggal !== undefined ? { tanggal: input.tanggal } : {}),
        ...(input.fotoUrl !== undefined ? { fotoUrl: input.fotoUrl } : {}),
        ...(input.keterangan !== undefined ? { keterangan: input.keterangan } : {}),
      },
    });
    return { item: mapDocRow(row), storageMode: "postgres" };
  } catch {
    const list = getMemoryDocs();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return { item: null, storageMode: "memory" };
    const updated: DocumentationItemRecord = {
      ...list[idx],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    list[idx] = updated;
    return { item: updated, storageMode: "memory" };
  }
}

export async function deleteDocumentationItem(
  id: string
): Promise<{ deleted: boolean; storageMode: "postgres" | "memory" }> {
  try {
    await prisma.documentationItem.delete({ where: { id } });
    return { deleted: true, storageMode: "postgres" };
  } catch {
    const list = getMemoryDocs();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return { deleted: false, storageMode: "memory" };
    list.splice(idx, 1);
    return { deleted: true, storageMode: "memory" };
  }
}
