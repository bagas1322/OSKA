"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import {
  MPK_KOMISI_META,
  OSIS_DEPARTEMEN_META,
  type MemberRecord,
  type OrgRole,
} from "@/lib/data";
import type { DivisionProfileRecord } from "@/lib/division-store";
import { PortraitFrame } from "@/components/PortraitFrame";
import { DeleteConfirmModal } from "@/components/dashboard/DeleteConfirmModal";

interface ModuleStrukturProps {
  role: OrgRole;
  members: MemberRecord[];
  divisions: DivisionProfileRecord[];
  initialSearch?: string;
  onRefresh: () => Promise<void>;
}

const ITEMS_PER_PAGE = 10;

export function ModuleStruktur({
  role,
  members,
  divisions,
  initialSearch = "",
  onRefresh,
}: ModuleStrukturProps) {
  const isOsis = role === "OSIS";
  const roleSlug = role.toLowerCase();
  const divisionPathSegment = isOsis ? "departemen" : "komisi";
  const accentBg = isOsis ? "bg-[#C81E32]" : "bg-[#1B49B8]";
  const accentSoft = isOsis ? "bg-[#FDECEC]" : "bg-[#EBF1FF]";
  const accentText = isOsis ? "text-[#8F1422]" : "text-[#133485]";

  const storageKey = `aetheria_struktur_${role}`;
  const [search, setSearch] = useState(initialSearch);
  const [unitFilter, setUnitFilter] = useState<string>("SEMUA");
  const [currentPage, setCurrentPage] = useState(1);
  const [hydrated, setHydrated] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MemberRecord | null>(null);
  const [clearPhotoTarget, setClearPhotoTarget] = useState<DivisionProfileRecord | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlUnit = params.get("unit");
    const urlPage = Number(params.get("page"));
    if (urlUnit || (!Number.isNaN(urlPage) && urlPage >= 1)) {
      if (urlUnit) setUnitFilter(urlUnit);
      if (!Number.isNaN(urlPage) && urlPage >= 1) setCurrentPage(urlPage);
    } else {
      try {
        const raw = window.sessionStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as { unit?: string; page?: number };
          if (saved.unit) setUnitFilter(saved.unit);
          if (saved.page && saved.page >= 1) setCurrentPage(saved.page);
        }
      } catch {
        // Ignore storage read errors.
      }
    }
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({ unit: unitFilter, page: currentPage })
      );
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "struktur");
      url.searchParams.set("unit", unitFilter);
      url.searchParams.set("page", String(currentPage));
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Ignore history/storage write errors.
    }
  }, [hydrated, storageKey, unitFilter, currentPage]);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setCurrentPage(1);
    }
  }, [initialSearch]);

  const filterOptions = useMemo(() => {
    if (isOsis) {
      return [
        { code: "SEMUA", label: "Semua" },
        { code: "BPH", label: "BPH" },
        ...OSIS_DEPARTEMEN_META.map((d) => ({ code: d.kode, label: d.kode })),
      ];
    }
    return [
      { code: "SEMUA", label: "Semua" },
      { code: "BPH", label: "BPH" },
      ...MPK_KOMISI_META.map((k) => ({ code: k.kode, label: k.nama })),
    ];
  }, [isOsis]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (unitFilter !== "SEMUA") {
        if (unitFilter === "BPH" && m.group !== "BPH") return false;
        if (unitFilter !== "BPH" && m.unitCode !== unitFilter) return false;
      }
      if (q) {
        const hit =
          m.fullName.toLowerCase().includes(q) ||
          m.roleTitle.toLowerCase().includes(q) ||
          (m.unitCode ?? "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [members, search, unitFilter]);

  const totalItems = filteredMembers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMembers = filteredMembers.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  async function confirmDeleteMember(): Promise<boolean> {
    if (!deleteTarget) return false;
    const res = await fetch(`/api/org/members/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      return true;
    }
    return false;
  }

  async function confirmClearDivisionPhoto(): Promise<boolean> {
    if (!clearPhotoTarget) return false;
    const res = await fetch(`/api/org/divisions/${clearPhotoTarget.slug}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      return true;
    }
    return false;
  }

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
              Modul 03A / Foto Bersama, Deskripsi &amp; Proker Divisi
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              Kelola Foto Bersama &amp; Profil {isOsis ? "Departemen" : "Komisi"}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {divisions.map((div) => (
            <article key={div.slug} className="brutal-box flex flex-col overflow-hidden rounded-2xl">
              <PortraitFrame
                src={div.groupPhotoUrl}
                alt={`Foto bersama ${div.nama}`}
                slotCode={isOsis ? `DEPT 0${div.nomor} · ${div.kode}` : `KOMISI 0${div.nomor}`}
                placeholderLabel={`Foto Bersama ${div.kode}`}
                accentBg={accentSoft}
                accentText={accentText}
                aspectClass="aspect-[16/10]"
                imagePosition="center"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${accentText}`}>
                      {div.kode}
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-[#121212]/65">
                      {div.proker.length} PROKER
                    </span>
                  </div>
                  <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-bold leading-snug text-[#121212]">
                    {div.nama}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs text-[#121212]/75">{div.deskripsi}</p>
                </div>

                <div className="mt-4 flex gap-2 border-t-2 border-[#121212]/15 pt-3">
                  <Link
                    href={`/dashboard/${roleSlug}/${divisionPathSegment}/${div.slug}/edit`}
                    className={`brutal-btn flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white ${accentBg}`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Foto &amp; Detail</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Hapus foto bersama ${div.nama}`}
                    onClick={() => setClearPhotoTarget(div)}
                    className="flex h-[42px] w-[42px] items-center justify-center rounded-xl border-2 border-[#121212] bg-[#FDECEC] text-[#8F1422] hover:bg-[#C81E32] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6 border-t-2 border-[#121212]/20 pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
              Modul 03B / Daftar Pengurus &amp; Upload Foto Potret
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              Struktur Organisasi {role} ({members.length} Pengurus)
            </h2>
          </div>

          <Link
            href={`/dashboard/${roleSlug}/struktur/tambah`}
            className={`brutal-btn inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 text-xs font-bold text-white sm:text-sm ${accentBg}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Pengurus {role}</span>
          </Link>
        </div>

        <div className="brutal-box flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#121212]/65" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama pengurus, jabatan, atau kode departemen/komisi..."
              className="min-h-[44px] w-full rounded-xl border-2 border-[#121212] bg-[#FAF9F6] pl-10 pr-4 text-sm text-[#121212]"
            />
          </div>

          <div className="no-scrollbar -mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {filterOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  setUnitFilter(opt.code);
                  setCurrentPage(1);
                }}
                className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#121212] px-3.5 text-xs font-bold transition-colors ${unitFilter === opt.code
                  ? `${accentBg} text-white shadow-[2px_2px_0px_#121212]`
                  : "bg-white text-[#121212] hover:bg-[#FAF9F6]"
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {paginatedMembers.map((member) => (
            <article
              key={member.id}
              className="brutal-box flex flex-col overflow-hidden rounded-2xl"
            >
              <PortraitFrame
                src={member.photoUrl}
                alt={`Foto ${member.fullName}`}
                slotCode={member.unitCode ?? member.group}
                placeholderLabel={member.fullName}
                accentBg={accentSoft}
                accentText={accentText}
                aspectClass="aspect-[3/4]"
                imagePosition="pose"
              />
              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${accentText}`}>
                      {member.isLeader ? "KETUA" : member.group}
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/60">
                      #{member.sortOrder}
                    </span>
                  </div>
                  <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-sm font-bold leading-snug text-[#121212]">
                    {member.fullName}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#121212]/75">{member.roleTitle}</p>
                </div>

                <div className="mt-3 flex gap-1.5 border-t-2 border-[#121212]/15 pt-3">
                  <Link
                    href={`/dashboard/${roleSlug}/struktur/${member.id}/edit`}
                    className="flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border-2 border-[#121212] bg-[#FAF9F6] text-[11px] font-bold text-[#121212] hover:bg-white"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    aria-label={`Hapus ${member.fullName}`}
                    onClick={() => setDeleteTarget(member)}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FDECEC] text-[#8F1422] hover:bg-[#C81E32] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <nav
          aria-label="Navigasi halaman pengurus"
          className="brutal-box flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:flex-row"
        >
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]">
            Halaman {safePage} dari {totalPages} ({totalItems} Data)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="brutal-btn flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#121212] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <span className="min-w-[64px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 py-2 text-center font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="brutal-btn flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#121212] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </section>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        itemLabel="pengurus"
        description={
          deleteTarget
            ? `${deleteTarget.fullName} (${deleteTarget.roleTitle}) akan dihapus secara permanen dari struktur ${role}.`
            : ""
        }
        onConfirm={confirmDeleteMember}
        onClose={() => setDeleteTarget(null)}
      />

      <DeleteConfirmModal
        open={Boolean(clearPhotoTarget)}
        itemLabel="foto bersama"
        successTitle="Foto Bersama Berhasil Dihapus"
        description={
          clearPhotoTarget
            ? `Foto bersama untuk ${clearPhotoTarget.nama} akan dihapus dan dikembalikan ke placeholder kosong.`
            : ""
        }
        onConfirm={confirmClearDivisionPhoto}
        onClose={() => setClearPhotoTarget(null)}
      />
    </div>
  );
}
