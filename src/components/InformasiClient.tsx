"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Calendar, Newspaper, Search, ArrowRight } from "lucide-react";
import { INFORMASI_CATEGORIES, type OrgRole } from "@/lib/data";
import type { InformationPostRecord } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";

interface InformasiClientProps {
  posts: InformationPostRecord[];
}

export function InformasiClient({ posts }: InformasiClientProps) {
  const [orgFilter, setOrgFilter] = useState<"SEMUA" | OrgRole>("SEMUA");
  const [catFilter, setCatFilter] = useState<string>("SEMUA");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (orgFilter !== "SEMUA" && post.org !== orgFilter) return false;
      if (catFilter !== "SEMUA" && post.kategori !== catFilter) return false;
      if (q) {
        const hit =
          post.judul.toLowerCase().includes(q) ||
          post.deskripsi.toLowerCase().includes(q) ||
          post.kategori.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [posts, orgFilter, catFilter, search]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <section className="brutal-box rounded-2xl p-5 sm:p-10">
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#121212]/70">
          Publikasi Resmi OSIS &amp; MPK
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-tight text-[#121212]">
          Pusat Informasi &amp; Agenda OSKA
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#121212]/80 sm:text-base">
          Pengumuman resmi, agenda event sekolah, dan publikasi kegiatan dari OSIS &amp; MPK SMKN 1
          Ciomas Kabinet Aetheria 2026/2027.
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t-2 border-[#121212]/15 pt-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#121212]/65" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul event, lomba, atau pengumuman..."
                className="box-border min-h-[44px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#121212] bg-[#FAF9F6] pl-10 pr-4 text-sm text-[#121212]"
              />
            </div>

            <select
              aria-label="Filter kategori informasi"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="box-border min-h-[44px] w-full max-w-full min-w-0 appearance-none rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-xs font-bold text-[#121212] md:col-span-4"
            >
              <option value="SEMUA">Semua Kategori</option>
              {INFORMASI_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="no-scrollbar -mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {(["SEMUA", "OSIS", "MPK"] as const).map((src) => {
              const active = orgFilter === src;
              const activeBg =
                src === "OSIS" ? "bg-[#C81E32]" : src === "MPK" ? "bg-[#1B49B8]" : "bg-[#141413]";
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setOrgFilter(src)}
                  className={`min-h-[42px] shrink-0 rounded-xl border-2 border-[#121212] px-4 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold transition-colors ${
                    active
                      ? `${activeBg} text-white shadow-[2px_2px_0px_#121212]`
                      : "bg-[#FAF9F6] text-[#121212] hover:bg-white"
                  }`}
                >
                  {src === "SEMUA" ? "SEMUA SUMBER" : src}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="brutal-box mt-8 flex flex-col items-center rounded-2xl p-10 text-center sm:p-12">
          <Newspaper className="h-10 w-10 text-[#121212]/65" aria-hidden="true" />
          <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
            {posts.length === 0
              ? "Belum ada informasi atau agenda yang dipublikasikan"
              : "Tidak ada informasi pada filter yang dipilih"}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#121212]/75">
            {posts.length === 0
              ? "Pengumuman, event sekolah, dan hasil evaluasi yang dipublikasikan pengurus OSIS dan MPK melalui dashboard akan tampil otomatis di sini."
              : "Coba ubah kata kunci pencarian, filter sumber (OSIS/MPK), atau kategori."}
          </p>
        </section>
      ) : (
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => {
            const isOsis = post.org === "OSIS";
            const badgeBg = isOsis ? "bg-[#C81E32]" : "bg-[#1B49B8]";
            const softBg = isOsis ? "bg-[#FDECEC]" : "bg-[#EBF1FF]";
            const accentText = isOsis ? "text-[#8F1422]" : "text-[#133485]";

            return (
              <article
                key={post.id}
                className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
              >
                <PortraitFrame
                  src={post.posterUrl}
                  alt={`Poster ${post.judul}`}
                  slotCode={`${post.org} · ${post.kategori.toUpperCase()}`}
                  placeholderLabel={post.judul}
                  accentBg={softBg}
                  accentText={accentText}
                  aspectClass="aspect-[16/10]"
                  imagePosition="center"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-md border-2 border-[#121212] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-white ${badgeBg}`}
                      >
                        {post.org}
                      </span>
                      <span className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold text-[#121212]/75">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.tanggal}
                      </span>
                    </div>

                    <p className={`mt-3 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold ${accentText}`}>
                      {post.kategori}
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold leading-snug text-[#121212]">
                      {post.judul}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#121212]/80">
                      {post.deskripsi}
                    </p>
                  </div>

                  <Link
                    href={`/informasi/${post.id}`}
                    className="brutal-btn mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FAF9F6] px-4 text-sm font-bold text-[#121212] hover:bg-white"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
