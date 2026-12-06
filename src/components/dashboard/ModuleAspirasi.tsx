"use client";

import { useState, useMemo, useEffect } from "react";
import { Download, Search, Trash2, Check, Inbox } from "lucide-react";
import { ASPIRASI_CATEGORIES, type OrgRole } from "@/lib/data";
import type { AspirationRecord, AspirationStatusValue } from "@/lib/aspirasi-store";
import { DeleteConfirmModal } from "@/components/dashboard/DeleteConfirmModal";

interface ModuleAspirasiProps {
  role: OrgRole;
  items: AspirationRecord[];
  initialSearch?: string;
  onUpdated: (updated: AspirationRecord) => void;
  onDeleted: (id: string) => void;
}

const PAGE_SIZE = 6;

function statusDisplay(status: AspirationStatusValue): { label: string; style: string } {
  if (status === "BARU") return { label: "Pending", style: "bg-[#F59E0B] text-[#121212]" };
  if (status === "DIPROSES") return { label: "Proses", style: "bg-[#2563EB] text-white" };
  return { label: "Selesai", style: "bg-[#16A34A] text-white" };
}

export function ModuleAspirasi({
  role,
  items,
  initialSearch = "",
  onUpdated,
  onDeleted,
}: ModuleAspirasiProps) {
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<"SEMUA" | AspirationStatusValue>("SEMUA");
  const [categoryFilter, setCategoryFilter] = useState<string>("SEMUA");
  const [sortOrder, setSortOrder] = useState<"TERBARU" | "TERLAMA">("TERBARU");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [draftCategories, setDraftCategories] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AspirationRecord | null>(null);

  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    const replies: Record<string, string> = {};
    const cats: Record<string, string> = {};
    for (const item of items) {
      replies[item.id] = item.tanggapan ?? "";
      cats[item.id] = item.kategori;
    }
    setDraftReplies(replies);
    setDraftCategories(cats);
  }, [items]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (statusFilter !== "SEMUA" && item.status !== statusFilter) return false;
      if (categoryFilter !== "SEMUA" && item.kategori !== categoryFilter) return false;
      if (q) {
        const match =
          item.deskripsi.toLowerCase().includes(q) ||
          item.kategori.toLowerCase().includes(q) ||
          (item.namaPengirim ?? "anonim").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sortOrder === "TERBARU" ? tb - ta : ta - tb;
    });
  }, [items, search, statusFilter, categoryFilter, sortOrder]);

  const paginated = filtered.slice(0, visibleCount);

  async function savePatch(
    item: AspirationRecord,
    nextStatus: AspirationStatusValue
  ) {
    setSavingId(item.id);
    setSavedId(null);
    try {
      const res = await fetch(`/api/aspirasi/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          tanggapan: draftReplies[item.id] ?? "",
          kategori: draftCategories[item.id] ?? item.kategori,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      onUpdated(data.record);
      setSavedId(item.id);
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete(): Promise<boolean> {
    if (!deleteTarget) return false;
    const res = await fetch(`/api/aspirasi/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onDeleted(deleteTarget.id);
      return true;
    }
    return false;
  }

  function exportCsv() {
    const headers = ["ID", "Tujuan", "Kategori", "Pengirim", "Status", "Deskripsi", "Tanggapan", "Tanggal"];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filtered.map((item) => [
      item.id,
      item.tujuan,
      item.kategori,
      item.namaPengirim ?? "Anonim",
      statusDisplay(item.status).label,
      item.deskripsi,
      item.tanggapan ?? "",
      new Date(item.createdAt).toLocaleString("id-ID"),
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-aspirasi-${role.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
            Modul 02 / Manajemen Aspirasi Terisolasi
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            Kotak Aspirasi Siswa/i ({role})
          </h1>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="brutal-btn inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-white px-4 text-xs font-bold text-[#121212] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      <div className="brutal-box flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#121212]/65" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari isi aspirasi, pengirim, atau kategori..."
              className="min-h-[44px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] pl-10 pr-4 text-sm text-[#121212]"
            />
          </div>

          <select
            aria-label="Filter kategori aspirasi"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] md:col-span-4"
          >
            <option value="SEMUA">Semua Kategori</option>
            {ASPIRASI_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Urutkan aspirasi"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "TERBARU" | "TERLAMA")}
            className="min-h-[44px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] md:col-span-3"
          >
            <option value="TERBARU">Urutkan: Terbaru</option>
            <option value="TERLAMA">Urutkan: Terlama</option>
          </select>
        </div>

        <div className="no-scrollbar -mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {(
            [
              { key: "SEMUA", label: `Semua (${items.length})` },
              { key: "BARU", label: `Pending (${items.filter((i) => i.status === "BARU").length})` },
              { key: "DIPROSES", label: `Proses (${items.filter((i) => i.status === "DIPROSES").length})` },
              { key: "SELESAI", label: `Selesai (${items.filter((i) => i.status === "SELESAI").length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[42px] shrink-0 rounded-xl border-2 border-[#121212] px-3.5 text-xs font-bold transition-colors ${
                statusFilter === tab.key
                  ? `${accentBg} text-white shadow-[2px_2px_0px_#121212]`
                  : "bg-white text-[#121212] hover:bg-[#FAF9F6]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {paginated.length === 0 ? (
        <div className="brutal-box flex flex-col items-center rounded-2xl p-10 text-center">
          <Inbox className="h-10 w-10 text-[#121212]/65" aria-hidden="true" />
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#121212]">
            Tidak ada aspirasi yang sesuai filter.
          </p>
          <p className="mt-1 text-xs text-[#121212]/70">
            Ubah kata kunci pencarian atau pilih tab status lain.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {paginated.map((item) => {
              const badge = statusDisplay(item.status);
              return (
                <article
                  key={item.id}
                  className="brutal-box flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`rounded-md border-2 border-[#121212] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${badge.style}`}
                      >
                        {badge.label.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        aria-label={`Hapus aspirasi ${item.id}`}
                        onClick={() => setDeleteTarget(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FFE8EB] text-[#991B1B] hover:bg-[#D92638] hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-3 text-xs font-bold text-[#121212]">
                      {item.namaPengirim ?? "Anonim (Transparan)"}
                    </p>
                    <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/65">
                      {new Date(item.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#121212]">
                      {item.deskripsi}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 border-t-2 border-[#121212]/15 pt-4">
                    <div>
                      <label
                        htmlFor={`cat-${item.id}`}
                        className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold uppercase text-[#121212]/75"
                      >
                        Kategori
                      </label>
                      <select
                        id={`cat-${item.id}`}
                        value={draftCategories[item.id] ?? item.kategori}
                        onChange={(e) =>
                          setDraftCategories((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        className="mt-1 min-h-[38px] w-full rounded-lg border-2 border-[#121212] bg-[#FAF9F6] px-2.5 text-xs font-semibold text-[#121212]"
                      >
                        {ASPIRASI_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`reply-${item.id}`}
                        className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold uppercase text-[#121212]/75"
                      >
                        Balasan Resmi Pengurus {role}
                      </label>
                      <textarea
                        id={`reply-${item.id}`}
                        rows={2}
                        value={draftReplies[item.id] ?? ""}
                        onChange={(e) =>
                          setDraftReplies((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Tulis balasan atau tindak lanjut resmi..."
                        className="mt-1 w-full rounded-lg border-2 border-[#121212] bg-[#FAF9F6] p-2.5 text-xs text-[#121212]"
                      />
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                      <div className="grid grid-cols-3 gap-1.5 sm:flex">
                        {(
                          [
                            { code: "BARU", label: "Pending" },
                            { code: "DIPROSES", label: "Proses" },
                            { code: "SELESAI", label: "Selesai" },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.code}
                            type="button"
                            disabled={savingId === item.id}
                            onClick={() => savePatch(item, st.code)}
                            className={`min-h-[42px] rounded-lg border-2 border-[#121212] px-2.5 text-xs font-bold transition-colors sm:min-h-[38px] sm:text-[11px] ${
                              item.status === st.code
                                ? `${accentBg} text-white`
                                : "bg-white text-[#121212] hover:bg-[#FAF9F6]"
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>

                      {savedId === item.id && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#121212]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Tersimpan
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="brutal-btn min-h-[44px] rounded-xl bg-white px-6 text-sm font-bold text-[#121212]"
              >
                Muat Lebih Banyak ({filtered.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </>
      )}

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        itemLabel="aspirasi"
        description={
          deleteTarget
            ? `Laporan dari ${deleteTarget.namaPengirim ?? "Anonim"} akan dihapus secara permanen dari kotak aspirasi ${role}.`
            : ""
        }
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
