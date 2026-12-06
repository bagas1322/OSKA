import { prisma } from "@/lib/prisma";
import type { OrgRole } from "@/lib/data";

export type AspirationStatusValue = "BARU" | "DIPROSES" | "SELESAI";

export interface AspirationRecord {
  id: string;
  tujuan: OrgRole;
  kategori: string;
  namaPengirim: string | null;
  deskripsi: string;
  status: AspirationStatusValue;
  tanggapan: string | null;
  createdAt: string;
  updatedAt: string;
}

const globalMemoryStore = globalThis as unknown as {
  aetheriaMemoryAspirations?: AspirationRecord[];
};

function getMemoryStore(): AspirationRecord[] {
  if (!globalMemoryStore.aetheriaMemoryAspirations) {
    globalMemoryStore.aetheriaMemoryAspirations = [];
  }
  return globalMemoryStore.aetheriaMemoryAspirations;
}

export async function createAspiration(input: {
  tujuan: OrgRole;
  kategori: string;
  namaPengirim?: string;
  deskripsi: string;
}): Promise<{ record: AspirationRecord; storageMode: "postgres" | "memory" }> {
  const cleanName = input.namaPengirim?.trim() || null;

  try {
    const created = await prisma.aspiration.create({
      data: {
        tujuan: input.tujuan,
        kategori: input.kategori,
        namaPengirim: cleanName,
        deskripsi: input.deskripsi.trim(),
      },
    });
    return {
      storageMode: "postgres",
      record: {
        id: created.id,
        tujuan: created.tujuan as OrgRole,
        kategori: created.kategori,
        namaPengirim: created.namaPengirim,
        deskripsi: created.deskripsi,
        status: created.status as AspirationStatusValue,
        tanggapan: created.tanggapan,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
    };
  } catch {
    const now = new Date().toISOString();
    const record: AspirationRecord = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tujuan: input.tujuan,
      kategori: input.kategori,
      namaPengirim: cleanName,
      deskripsi: input.deskripsi.trim(),
      status: "BARU",
      tanggapan: null,
      createdAt: now,
      updatedAt: now,
    };
    getMemoryStore().unshift(record);
    return { record, storageMode: "memory" };
  }
}

export async function listAspirationsByRole(
  role: OrgRole
): Promise<{ items: AspirationRecord[]; storageMode: "postgres" | "memory" }> {
  try {
    const rows = await prisma.aspiration.findMany({
      where: { tujuan: role },
      orderBy: { createdAt: "desc" },
    });
    return {
      storageMode: "postgres",
      items: rows.map((row) => ({
        id: row.id,
        tujuan: row.tujuan as OrgRole,
        kategori: row.kategori,
        namaPengirim: row.namaPengirim,
        deskripsi: row.deskripsi,
        status: row.status as AspirationStatusValue,
        tanggapan: row.tanggapan,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
    };
  } catch {
    const items = getMemoryStore().filter((item) => item.tujuan === role);
    return { items, storageMode: "memory" };
  }
}

export async function updateAspiration(
  id: string,
  role: OrgRole,
  patch: { status?: AspirationStatusValue; tanggapan?: string | null; kategori?: string }
): Promise<{ record: AspirationRecord | null; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.aspiration.findFirst({
      where: { id, tujuan: role },
    });
    if (!existing) {
      return { record: null, storageMode: "postgres" };
    }
    const updated = await prisma.aspiration.update({
      where: { id },
      data: {
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.tanggapan !== undefined ? { tanggapan: patch.tanggapan?.trim() || null } : {}),
        ...(patch.kategori !== undefined ? { kategori: patch.kategori } : {}),
      },
    });
    return {
      storageMode: "postgres",
      record: {
        id: updated.id,
        tujuan: updated.tujuan as OrgRole,
        kategori: updated.kategori,
        namaPengirim: updated.namaPengirim,
        deskripsi: updated.deskripsi,
        status: updated.status as AspirationStatusValue,
        tanggapan: updated.tanggapan,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    };
  } catch {
    const store = getMemoryStore();
    const target = store.find((item) => item.id === id && item.tujuan === role);
    if (!target) {
      return { record: null, storageMode: "memory" };
    }
    if (patch.status !== undefined) target.status = patch.status;
    if (patch.tanggapan !== undefined) target.tanggapan = patch.tanggapan?.trim() || null;
    if (patch.kategori !== undefined) target.kategori = patch.kategori;
    target.updatedAt = new Date().toISOString();
    return { record: { ...target }, storageMode: "memory" };
  }
}

export async function deleteAspiration(
  id: string,
  role: OrgRole
): Promise<{ deleted: boolean; storageMode: "postgres" | "memory" }> {
  try {
    const existing = await prisma.aspiration.findFirst({ where: { id, tujuan: role } });
    if (!existing) return { deleted: false, storageMode: "postgres" };
    await prisma.aspiration.delete({ where: { id } });
    return { deleted: true, storageMode: "postgres" };
  } catch {
    const store = getMemoryStore();
    const idx = store.findIndex((item) => item.id === id && item.tujuan === role);
    if (idx === -1) return { deleted: false, storageMode: "memory" };
    store.splice(idx, 1);
    return { deleted: true, storageMode: "memory" };
  }
}
