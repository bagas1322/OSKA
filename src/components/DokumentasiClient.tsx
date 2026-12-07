"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Calendar, Camera, Search, X } from "lucide-react";
import { DOKUMENTASI_CATEGORIES, SITE_INFO } from "@/lib/data";
import type { DocumentationItemRecord } from "@/lib/dokumentasi-store";

interface DokumentasiClientProps {
  initialItems: DocumentationItemRecord[];
}

function formatIndoDate(dateStr: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  if (!y || !m) return ym;
  const date = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(date.getTime())) return ym;
  return date.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

export function DokumentasiClient({ initialItems }: DokumentasiClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("Semua");
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [selected, setSelected] = useState<DocumentationItemRecord | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of initialItems) {
      if (/^\d{4}-\d{2}/.test(item.tanggal)) {
        set.add(item.tanggal.slice(0, 7));
      }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialItems.filter((item) => {
      const matchCategory = category === "Semua" || item.kategori === category;
      const matchMonth =
        monthFilter === "Semua" || item.tanggal.startsWith(monthFilter);
      const matchSearch =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.keterangan.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      return matchCategory && matchMonth && matchSearch;
    });
  }, [initialItems, search, category, monthFilter]);

  const filterTabs = ["Semua", ...DOKUMENTASI_CATEGORIES];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <section className="brutal-box rounded-2xl p-6 sm:p-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              Arsip Visual Resmi &middot; {SITE_INFO.period}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(2rem,4.8vw,3.4rem)] font-extrabold leading-tight text-[#141413]">
              Dokumentasi Kegiatan OSKA
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#141413]/80 sm:text-base">
              Galeri momen terbaik OSIS, MPK, dan seluruh program kerja departemen di{" "}
              {SITE_INFO.school.name}. Klik foto untuk melihat detail dan keterangan lengkap.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border-2 border-[#141413] bg-[#FAF9F6] px-4 py-2.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#141413] md:self-auto">
            <Camera className="h-4 w-4 text-[#D92638]" aria-hidden="true" />
            <span>{filteredItems.length} Dokumentasi Ditampilkan</span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t-2 border-[#141413]/15 pt-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#141413]/60"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul kegiatan, deskripsi, atau kategori..."
                aria-label="Cari dokumentasi kegiatan"
                className="min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white pl-10 pr-4 text-sm font-medium text-[#141413] placeholder:text-[#141413]/45 focus:outline-none focus:ring-2 focus:ring-[#D92638]"
              />
            </div>

            <div className="relative md:col-span-4">
              <Calendar
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#141413]/60"
                aria-hidden="true"
              />
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter bulan dan tahun"
                className="min-h-[44px] w-full rounded-xl border-2 border-[#141413] bg-white pl-10 pr-4 text-sm font-semibold text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#D92638]"
              >
                <option value="Semua">Semua Bulan &amp; Tahun</option>
                {monthOptions.map((ym) => (
                  <option key={ym} value={ym}>
                    {formatMonthLabel(ym)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Filter kategori dokumentasi"
          >
            {filterTabs.map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab)}
                  className={`min-h-[44px] shrink-0 rounded-full border-2 border-[#141413] px-4 text-xs font-bold transition-all sm:text-sm ${
                    active
                      ? "bg-[#141413] text-white shadow-[2px_2px_0px_#D92638]"
                      : "bg-[#FAF9F6] text-[#141413] hover:bg-[#EFECE6]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-8">
        {filteredItems.length === 0 ? (
          <div className="brutal-box rounded-2xl p-10 text-center">
            <p className="font-[family-name:var(--font-syne)] text-xl font-extrabold text-[#141413]">
              Belum Ada Dokumentasi yang Cocok
            </p>
            <p className="mt-2 text-sm text-[#141413]/75">
              {initialItems.length === 0
                ? "Admin OSIS belum mengunggah foto dokumentasi kegiatan. Cek kembali nanti."
                : "Coba ubah kata kunci pencarian, kategori, atau bulan kegiatan."}
            </p>
            {(search || category !== "Semua" || monthFilter !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("Semua");
                  setMonthFilter("Semua");
                }}
                className="brutal-btn mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#FAF9F6] px-5 text-sm font-bold text-[#141413]"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <motion.div
            layout
            className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="brutal-box brutal-card-hover break-inside-avoid overflow-hidden rounded-2xl p-3"
                >
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="group block w-full text-left focus:outline-none"
                    aria-label={`Lihat detail dokumentasi ${item.judul}`}
                  >
                    <div className="overflow-hidden rounded-xl border-2 border-[#141413] bg-[#EFECE6]">
                      <img
                        src={item.fotoUrl}
                        alt={item.judul}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full object-cover transition-transform duration-300 lg:group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-3 px-1 pb-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-block rounded-md border border-[#141413] bg-[#FFE8EB] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#991B1B]">
                          {item.kategori}
                        </span>
                        <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-[#141413]/70">
                          {formatIndoDate(item.tanggal)}
                        </span>
                      </div>
                      <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold leading-snug text-[#141413]">
                        {item.judul}
                      </h2>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#141413]/80 sm:text-sm">
                        {item.keterangan}
                      </p>
                    </div>
                  </button>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={selected.judul}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-[#141413] bg-[#FAF9F6] p-4 shadow-[6px_6px_0px_#141413] sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border-2 border-[#141413] bg-[#D92638] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
                    {selected.kategori}
                  </span>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#141413]/75">
                    {formatIndoDate(selected.tanggal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup lightbox dokumentasi"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[#141413] bg-white text-[#141413] hover:bg-[#EFECE6]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border-2 border-[#141413] bg-[#141413]">
                <img
                  src={selected.fotoUrl}
                  alt={selected.judul}
                  className="mx-auto max-h-[60svh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-4">
                <h2 className="font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#141413]">
                  {selected.judul}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#141413]/85 sm:text-base">
                  {selected.keterangan}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className="fixed bottom-6 right-6 z-40 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-[#141413] bg-[#141413] text-white shadow-[3px_3px_0px_#D92638] hover:bg-[#D92638]"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
