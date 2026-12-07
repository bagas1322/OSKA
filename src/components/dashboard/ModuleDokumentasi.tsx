"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DOKUMENTASI_CATEGORIES } from "@/lib/data";
import type { DocumentationItemRecord } from "@/lib/dokumentasi-store";
import { DeleteConfirmModal } from "@/components/dashboard/DeleteConfirmModal";

interface ModuleDokumentasiProps {
  items: DocumentationItemRecord[];
  onRefresh: () => Promise<void>;
}

const ITEMS_PER_PAGE = 10;

export function ModuleDokumentasi({ items, onRefresh }: ModuleDokumentasiProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<DocumentationItemRecord | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = categoryFilter === "Semua" || item.kategori === categoryFilter;
      const matchQuery =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.keterangan.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [items, search, categoryFilter]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  async function handleConfirmDelete(): Promise<boolean> {
    if (!deleteTarget) return false;
    const res = await fetch(`/api/dokumentasi/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (!res.ok) return false;
    await onRefresh();
    return true;
  }

  return (
    <div className="space-y-6 pb-20 sm:pb-6">
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-[#141413] bg-white p-5 shadow-[4px_4px_0px_#141413] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#991B1B]">
            Galeri Publik /dokumentasi &middot; {items.length} Foto
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413] sm:text-3xl">
            Manajemen Dokumentasi Kegiatan
          </h1>
        </div>
        <Link
          href="/dashboard/osis/dokumentasi/tambah"
          className="brutal-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D92638] px-5 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>+ Tambah Dokumentasi</span>
        </Link>
      </div>

      <div className="space-y-4 rounded-2xl border-2 border-[#141413] bg-white p-4 shadow-[4px_4px_0px_#141413] sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#141413]/55"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul kegiatan atau keterangan..."
            className="min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-[#FAF9F6] pl-10 pr-4 text-sm font-medium text-[#141413]"
          />
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {["Semua", ...DOKUMENTASI_CATEGORIES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] shrink-0 rounded-full border-2 border-[#141413] px-4 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#141413] text-white"
                    : "bg-[#FAF9F6] text-[#141413] hover:bg-[#EFECE6]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {paginatedItems.length === 0 ? (
        <div className="rounded-2xl border-2 border-[#141413] bg-white p-10 text-center shadow-[4px_4px_0px_#141413]">
          <p className="font-[family-name:var(--font-syne)] text-lg font-extrabold text-[#141413]">
            Belum Ada Dokumentasi
          </p>
          <p className="mt-1 text-sm text-[#141413]/75">
            Tambahkan foto kegiatan melalui tombol + Tambah Dokumentasi di atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {paginatedItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#141413] bg-white shadow-[4px_4px_0px_#141413]"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden border-b-2 border-[#141413] bg-[#EFECE6]">
                  <img
                    src={item.fotoUrl}
                    alt={item.judul}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-[#141413] bg-[#FFE8EB] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#991B1B]">
                      {item.kategori}
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-[#141413]/70">
                      {item.tanggal}
                    </span>
                  </div>
                  <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold leading-snug text-[#141413]">
                    {item.judul}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#141413]/75">
                    {item.keterangan}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t-2 border-[#141413]/15 p-3">
                <Link
                  href={`/dashboard/osis/dokumentasi/${item.id}/edit`}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#141413] bg-[#FAF9F6] px-3 text-xs font-bold text-[#141413] hover:bg-[#EFECE6]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#141413] bg-[#FFE8EB] px-3 text-xs font-bold text-[#991B1B] hover:bg-[#D92638] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-[#141413] bg-white px-4 py-3 shadow-[3px_3px_0px_#141413]">
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#141413]/75">
            Halaman {safePage} dari {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FAF9F6] text-[#141413] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Halaman berikutnya"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FAF9F6] text-[#141413] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        itemLabel={deleteTarget?.judul ?? ""}
        description="Foto dokumentasi ini akan dihapus permanen dari galeri publik /dokumentasi."
        successTitle="Dokumentasi Berhasil Dihapus"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
