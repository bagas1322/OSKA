"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { MapPin, ExternalLink } from "lucide-react";
import { BERANDA_CONTENT, SITE_INFO } from "@/lib/data";
import type { HeroSettingRecord } from "@/lib/content-store";
import { PortraitFrame } from "@/components/PortraitFrame";

export function BerandaClient({ hero }: { hero: HeroSettingRecord }) {
  const stickyHeroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stickyHeroRef,
    offset: ["start start", "end start"],
  });

  // Hero stays pinned while Section 2 (#141413) slides straight up over it like a curtain.
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.4]);

  return (
    <div className="relative">
      <div ref={stickyHeroRef} className="relative min-h-[100svh] bg-[#F7F5F0]">
        <section
          id="hero"
          className="sticky top-0 z-0 flex min-h-[100svh] flex-col items-center justify-center bg-[#F7F5F0] px-4 pb-10 pt-24 text-center text-[#141413] sm:pt-20"
        >
          <motion.div
            style={{ scale: heroScale, opacity: heroOpacity }}
            className="mx-auto flex w-full max-w-4xl flex-col items-center"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="flex justify-center"
            >
              <img
                src={SITE_INFO.logoAsset}
                alt="Logo Kabinet Aetheria SMKN 1 Ciomas"
                className="h-24 w-24 object-contain sm:h-36 sm:w-36"
              />
            </motion.div>

            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 font-[family-name:var(--font-syne)] text-[clamp(2rem,8.5vw,4.75rem)] font-extrabold leading-[1.02] tracking-tight text-[#141413] sm:mt-5"
              >
                {SITE_INFO.shortName}
              </motion.h1>
            </div>

            <p className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-[clamp(1.05rem,3.5vw,1.625rem)] font-bold text-[#141413] sm:mt-3">
              {hero.subtitle}
            </p>

            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#52514E] sm:mt-3 sm:max-w-2xl sm:text-lg">
              {hero.tagline}
            </p>

            <div className="mt-6 grid w-full max-w-sm grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
              <Link
                href="/aspirasi"
                className="brutal-btn col-span-2 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#141413] px-6 text-sm font-bold text-[#F7F5F0]"
              >
                Kirim Aspirasi Siswa
              </Link>
              <Link
                href="/struktur-osis"
                className="brutal-btn inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#C81E32] px-4 text-sm font-bold text-white sm:px-6"
              >
                Struktur OSIS
              </Link>
              <Link
                href="/struktur-mpk"
                className="brutal-btn inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1B49B8] px-4 text-sm font-bold text-white sm:px-6"
              >
                Struktur MPK
              </Link>
            </div>
          </motion.div>
        </section>
      </div>

      <section
        id="hero-media"
        className="relative z-10 flex min-h-[85svh] flex-col justify-center border-t-2 border-[#33322E] bg-[#141413] py-14 text-[#F7F5F0] sm:py-20 sm:shadow-[0_-20px_50px_rgba(0,0,0,0.28)]"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#A8A6A0]">
                Kabinet Aetheria &middot; {SITE_INFO.school.name}
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#F7F5F0] sm:text-4xl">
                Dokumentasi Resmi Pengurus OSKA
              </h2>
            </div>
            <span className="w-fit rounded-md border border-[#33322E] bg-[#1F1E1C] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#F7F5F0]">
              PERIODE {SITE_INFO.period}
            </span>
          </div>

          <div className="mx-auto w-full overflow-hidden rounded-2xl border-2 border-[#33322E] bg-[#1F1E1C] shadow-[6px_6px_0px_#000000]">
            <PortraitFrame
              src={hero.heroImageUrl}
              alt="Foto bersama pengurus OSKA SMKN 1 Ciomas Kabinet Aetheria 2026/2027"
              slotCode="HERO-MEDIA"
              placeholderLabel="Foto Resmi Kebersamaan Kabinet Aetheria 2026/2027"
              accentBg="bg-[#1F1E1C]"
              accentText="text-[#F7F5F0]"
              aspectClass="aspect-[16/9] md:aspect-[21/9]"
            />
            <div className="flex flex-col gap-2 bg-[#1F1E1C] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-[#F7F5F0]">
                Dokumentasi Resmi Pengurus OSIS &amp; MPK {SITE_INFO.school.name}
              </p>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#A8A6A0]">
                PERIODE {SITE_INFO.period}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="tentang"
        className="relative z-20 border-t-2 border-[#141413] bg-[#EFECE6] py-14 text-[#141413] sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-6xl px-4 sm:px-6"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#4A4945]">
                01 / Sinergi Organisasi
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(1.75rem,3.5vw,2.75rem)] font-extrabold leading-tight text-[#141413]">
                {BERANDA_CONTENT.tentang.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4A4945]">
                {BERANDA_CONTENT.tentang.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/profile-aetheria"
                  className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-[#FFFFFF] px-5 text-sm font-bold text-[#141413]"
                >
                  Filosofi Kabinet Aetheria
                </Link>
                <Link
                  href="/informasi"
                  className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-[#141413] px-5 text-sm font-bold text-[#F7F5F0]"
                >
                  Pusat Informasi OSKA
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="inline-block rounded-lg border-2 border-[#141413] bg-[#C81E32] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
                    EKSEKUTIF SISWA
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
                    OSIS SMKN 1 Ciomas
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A4945]">
                    Merancang dan mengeksekusi program kerja kesiswaan melalui 7 BPH sejajar dan 6
                    departemen aktif (KBP, DPHBN, KWU, KJOB, SLS, KSIT).
                  </p>
                </div>
                <Link
                  href="/struktur-osis"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FDECEC] px-4 text-sm font-bold text-[#8F1422] transition-colors hover:bg-[#C81E32] hover:text-white"
                >
                  Buka Struktur OSIS
                </Link>
              </div>

              <div className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="inline-block rounded-lg border-2 border-[#141413] bg-[#1B49B8] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
                    LEGISLATIF SISWA
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
                    MPK SMKN 1 Ciomas
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A4945]">
                    Menampung aspirasi siswa, menetapkan aturan organisasi, serta mengawasi kinerja
                    OSIS melalui 4 BPH sejajar dan 3 komisi.
                  </p>
                </div>
                <Link
                  href="/struktur-mpk"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#141413] bg-[#EBF1FF] px-4 text-sm font-bold text-[#133485] transition-colors hover:bg-[#1B49B8] hover:text-white"
                >
                  Buka Struktur MPK
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section
        id="visi-misi"
        className="relative z-20 border-t-2 border-[#141413] bg-[#FAF9F6] py-14 text-[#141413] sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-6xl px-4 sm:px-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border-2 border-[#141413] bg-[#141413] p-7 text-[#F7F5F0] shadow-[4px_4px_0px_#C81E32] lg:col-span-5 lg:p-9">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#A8A6A0]">
                02 / Visi Umum OSKA 26/27
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-extrabold leading-snug sm:text-3xl">
                Arah Gerak Kabinet Aetheria
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#F7F5F0]/90 sm:text-lg">
                {BERANDA_CONTENT.visiMisiUmum.visi}
              </p>
            </div>

            <div className="brutal-box rounded-2xl p-7 shadow-[4px_4px_0px_#1B49B8] lg:col-span-7 lg:p-9">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#52514E]">
                Misi Bersama OSIS &amp; MPK
              </p>
              <ol className="mt-5 flex flex-col divide-y-2 divide-[#141413]">
                {BERANDA_CONTENT.visiMisiUmum.misi.map((item, idx) => (
                  <li key={item} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#141413] bg-[#EFECE6] font-[family-name:var(--font-jetbrains-mono)] text-sm font-bold text-[#141413]">
                      0{idx + 1}
                    </span>
                    <p className="pt-1 text-sm leading-relaxed font-medium text-[#141413] sm:text-base">
                      {item}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>
      </section>

      <section
        id="lokasi"
        className="relative z-20 border-t-2 border-[#2E2D2A] bg-[#141413] py-14 text-[#F7F5F0] sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-6xl px-4 sm:px-6"
        >
          <div className="overflow-hidden rounded-2xl border-2 border-[#2E2D2A] bg-[#1F1E1C] shadow-[6px_6px_0px_#000000]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-between border-b-2 border-[#2E2D2A] p-7 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-9">
                <div>
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#A8A6A0]">
                    03 / Lokasi Sekolah
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#F7F5F0] sm:text-3xl">
                    {SITE_INFO.school.name}
                  </h2>
                  <div className="mt-5 flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C81E32]"
                      strokeWidth={2.25}
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-relaxed text-[#A8A6A0] sm:text-base">
                      {SITE_INFO.school.address}
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=SMK+Negeri+1+Ciomas+Bogor"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#F7F5F0] bg-[#F7F5F0] px-5 text-sm font-bold text-[#141413] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                  >
                    <span>Buka di Google Maps</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="min-h-[300px] bg-[#141413] lg:col-span-7 lg:min-h-[360px]">
                <iframe
                  title="Peta Lokasi SMK Negeri 1 Ciomas"
                  src={SITE_INFO.school.mapEmbedUrl}
                  className="h-full min-h-[300px] w-full border-0 lg:min-h-[360px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
