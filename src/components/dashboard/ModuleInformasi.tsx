"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Newspaper } from "lucide-react";
import { INFORMASI_CATEGORIES, type OrgRole } from "@/lib/data";
import type { InformationPostRecord } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { DeleteConfirmModal } from "@/components/dashboard/DeleteConfirmModal";

interface ModuleInformasiProps {
  role: OrgRole;
  posts: InformationPostRecord[];
  onRefresh: () => Promise<void>;
}

export function ModuleInformasi({ role, posts, onRefresh }: ModuleInformasiProps) {
  const isOsis = role === "OSIS";
  const roleSlug = role.toLowerCase();
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB]" : "bg-[#E6EEFF]";
  const accentText = isOsis ? "text-[#991B1B]" : "text-[#1E3A8A]";

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("SEMUA");
  const [deleteTarget, setDeleteTarget] = useState<InformationPostRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (catFilter !== "SEMUA" && p.kategori !== catFilter) return false;
      if (q) {
        const hit =
          p.judul.toLowerCase().includes(q) ||
          p.deskripsi.toLowerCase().includes(q) ||
          p.kategori.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [posts, search, catFilter]);

  async function confirmDelete(): Promise<boolean> {
    if (!deleteTarget) return false;
    const res = await fetch(`/api/informasi/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      return true;
    }
    return false;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
            Modul 05 / Publikasi Informasi &amp; Agenda
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            Manajemen Informasi &amp; Event ({role})
          </h1>
        </div>

        <Link
          href={`/dashboard/${roleSlug}/informasi/tambah`}
          className={`brutal-btn inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 text-xs font-bold text-white sm:text-sm ${accentBg}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Informasi {role}</span>
        </Link>
      </div>

      <div className="brutal-box grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-12 sm:p-5">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#121212]/65" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul event, pengumuman, atau isi informasi..."
            className="min-h-[44px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] pl-10 pr-4 text-sm text-[#121212]"
          />
        </div>

        <select
          aria-label="Filter kategori informasi"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] sm:col-span-4"
        >
          <option value="SEMUA">Semua Kategori</option>
          {INFORMASI_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="brutal-box flex flex-col items-center rounded-2xl p-10 text-center">
          <Newspaper className="h-10 w-10 text-[#121212]/65" aria-hidden="true" />
          <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#121212]">
            Belum ada informasi berlabel {role}.
          </p>
          <p className="mt-1 text-xs text-[#121212]/75">
            Klik tombol &ldquo;Tambah Informasi {role}&rdquo; untuk membuka halaman publikasi baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <article key={post.id} className="brutal-box flex flex-col overflow-hidden rounded-2xl">
              <PortraitFrame
                src={post.posterUrl}
                alt={`Poster ${post.judul}`}
                slotCode={post.kategori.toUpperCase()}
                placeholderLabel={post.judul}
                accentBg={accentSoft}
                accentText={accentText}
                aspectClass="aspect-[16/10]"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#121212]/70">
                    {post.tanggal}
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#121212]">
                    {post.judul}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#121212]/80">{post.deskripsi}</p>
                </div>

                <div className="mt-4 flex gap-2 border-t-2 border-[#121212]/15 pt-3">
                  <Link
                    href={`/dashboard/${roleSlug}/informasi/${post.id}/edit`}
                    className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-[#121212] bg-[#FAF9F6] text-xs font-bold text-[#121212] hover:bg-white"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Hapus ${post.judul}`}
                    onClick={() => setDeleteTarget(post)}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FFE8EB] text-[#991B1B] hover:bg-[#D92638] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        itemLabel="informasi"
        description={
          deleteTarget
            ? `"${deleteTarget.judul}" akan dihapus secara permanen dari halaman publik /informasi.`
            : ""
        }
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
