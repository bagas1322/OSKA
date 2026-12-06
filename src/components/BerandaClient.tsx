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

  // Sticky full-viewport Hero recedes as the z-10 Hero-Media sheet glides up over it.
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);

  return (
    <div className="relative">
      <div ref={stickyHeroRef} className="relative h-screen min-h-[620px]">
        <section
          id="hero"
          className="sticky top-0 z-0 flex h-screen min-h-[620px] flex-col items-center justify-center px-4 pt-16 text-center"
        >
          <motion.div
            style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
            className="mx-auto flex max-w-4xl flex-col items-center"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              className="flex justify-center"
            >
              <img
                src={SITE_INFO.logoAsset}
                alt="Logo Kabinet Aetheria SMKN 1 Ciomas"
                className="h-28 w-28 object-contain sm:h-36 sm:w-36"
              />
            </motion.div>

            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 font-[family-name:var(--font-syne)] text-[clamp(2.25rem,6.5vw,4.75rem)] font-extrabold leading-[1.02] tracking-tight text-[#121212]"
              >
                {SITE_INFO.shortName}
              </motion.h1>
            </div>

            <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-[clamp(1.125rem,2.4vw,1.625rem)] font-bold text-[#121212]">
              {hero.subtitle}
            </p>

            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#121212]/80 sm:text-lg">
              {hero.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/aspirasi"
                className="brutal-btn inline-flex min-h-[48px] items-center rounded-xl bg-[#121212] px-6 text-sm font-bold text-white"
              >
                Kirim Aspirasi Siswa
              </Link>
              <Link
                href="/struktur-osis"
                className="brutal-btn inline-flex min-h-[48px] items-center rounded-xl bg-[#D92638] px-6 text-sm font-bold text-white"
              >
                Struktur OSIS
              </Link>
              <Link
                href="/struktur-mpk"
                className="brutal-btn inline-flex min-h-[48px] items-center rounded-xl bg-[#1D4ED8] px-6 text-sm font-bold text-white"
              >
                Struktur MPK
              </Link>
            </div>
          </motion.div>
        </section>
      </div>

      <div className="relative z-10 rounded-t-[2.5rem] border-t-2 border-[#121212] bg-[#FAF9F6] pb-16 pt-10 shadow-[0_-10px_30px_rgba(0,0,0,0.06)] sm:pt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <section id="hero-media" className="pb-12 sm:pb-16">
            <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border-2 border-[#121212] bg-white shadow-[6px_6px_0px_#121212]">
              <PortraitFrame
                src={hero.heroImageUrl}
                alt="Foto bersama pengurus OSKA SMKN 1 Ciomas Kabinet Aetheria 2026/2027"
                slotCode="HERO-MEDIA"
                placeholderLabel="Foto Resmi Kebersamaan Kabinet Aetheria 2026/2027"
                accentBg="bg-[#FAF9F6]"
                accentText="text-[#121212]"
                aspectClass="aspect-[16/9] md:aspect-[21/9]"
              />
              <div className="flex flex-col gap-2 bg-[#FFFFFF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-[#121212]">
                  Dokumentasi Resmi Pengurus OSIS &amp; MPK {SITE_INFO.school.name}
                </p>
                <span className="w-fit rounded-md border-2 border-[#121212] bg-[#FAF9F6] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]">
                  PERIODE {SITE_INFO.period}
                </span>
              </div>
            </div>
          </section>

          <motion.section
            id="tentang"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="py-12 sm:py-16"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
                  01 / Sinergi Organisasi
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(1.75rem,3.5vw,2.75rem)] font-extrabold leading-tight text-[#121212]">
                  {BERANDA_CONTENT.tentang.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#121212]/85">
                  {BERANDA_CONTENT.tentang.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/profile-aetheria"
                    className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-[#FFFFFF] px-5 text-sm font-bold text-[#121212]"
                  >
                    Filosofi Kabinet Aetheria
                  </Link>
                  <Link
                    href="/informasi"
                    className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-[#FAF9F6] px-5 text-sm font-bold text-[#121212]"
                  >
                    Pusat Informasi OSKA
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
                <div className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="inline-block rounded-lg border-2 border-[#121212] bg-[#D92638] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
                      EKSEKUTIF SISWA
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#121212]">
                      OSIS SMKN 1 Ciomas
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#121212]/80">
                      Merancang dan mengeksekusi program kerja kesiswaan melalui 7 BPH sejajar dan 6
                      departemen aktif (KBP, DPHBN, KWU, KJOB, SLS, KSIT).
                    </p>
                  </div>
                  <Link
                    href="/struktur-osis"
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#121212] bg-[#FFE8EB] px-4 text-sm font-bold text-[#991B1B] transition-colors hover:bg-[#D92638] hover:text-white"
                  >
                    Buka Struktur OSIS
                  </Link>
                </div>

                <div className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="inline-block rounded-lg border-2 border-[#121212] bg-[#1D4ED8] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white">
                      LEGISLATIF SISWA
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#121212]">
                      MPK SMKN 1 Ciomas
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#121212]/80">
                      Menampung aspirasi siswa, menetapkan aturan organisasi, serta mengawasi
                      kinerja OSIS melalui 4 BPH sejajar dan 3 komisi.
                    </p>
                  </div>
                  <Link
                    href="/struktur-mpk"
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#121212] bg-[#E6EEFF] px-4 text-sm font-bold text-[#1E3A8A] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                  >
                    Buka Struktur MPK
                  </Link>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section
            id="visi-misi"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="py-12 sm:py-16"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border-2 border-[#121212] bg-[#121212] p-7 text-white shadow-[4px_4px_0px_#D92638] lg:col-span-5 lg:p-9">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-white/75">
                  02 / Visi Umum OSKA 26/27
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-extrabold leading-snug sm:text-3xl">
                  Arah Gerak Kabinet Aetheria
                </h2>
                <p className="mt-5 text-base leading-relaxed text-white/90 sm:text-lg">
                  {BERANDA_CONTENT.visiMisiUmum.visi}
                </p>
              </div>

              <div className="brutal-box rounded-2xl p-7 lg:col-span-7 lg:p-9">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
                  Misi Bersama OSIS &amp; MPK
                </p>
                <ol className="mt-5 flex flex-col divide-y-2 divide-[#121212]">
                  {BERANDA_CONTENT.visiMisiUmum.misi.map((item, idx) => (
                    <li key={item} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#121212] bg-[#FAF9F6] font-[family-name:var(--font-jetbrains-mono)] text-sm font-bold text-[#121212]">
                        0{idx + 1}
                      </span>
                      <p className="pt-1 text-sm leading-relaxed font-medium text-[#121212] sm:text-base">
                        {item}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </motion.section>

          <motion.section
            id="lokasi"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="pt-12 sm:pt-16"
          >
            <div className="brutal-box overflow-hidden rounded-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-between border-b-2 border-[#121212] bg-[#FFFFFF] p-7 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-9">
                  <div>
                    <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
                      03 / Lokasi Sekolah
                    </p>
                    <h2 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
                      {SITE_INFO.school.name}
                    </h2>
                    <div className="mt-5 flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#D92638]"
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                      <p className="text-sm leading-relaxed text-[#121212]/85 sm:text-base">
                        {SITE_INFO.school.address}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=SMK+Negeri+1+Ciomas+Bogor"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FAF9F6] px-5 text-sm font-bold text-[#121212]"
                    >
                      <span>Buka di Google Maps</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="min-h-[300px] bg-[#FAF9F6] lg:col-span-7 lg:min-h-[360px]">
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
          </motion.section>
        </div>
      </div>
    </div>
  );
}
