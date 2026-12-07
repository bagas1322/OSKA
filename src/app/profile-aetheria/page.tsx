import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_INFO } from "@/lib/data";
import { getProfileAetheriaSetting } from "@/lib/profile-store";
import { PortraitFrame } from "@/components/PortraitFrame";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Profile Kabinet Aetheria | OSKA SMKN 1 Ciomas 26/27",
  description:
    "Filosofi logo Aetheria, makna nama Kabinet Aetheria 2026/2027, dan nilai budaya kerja OSKA SMKN 1 Ciomas.",
};

export default async function ProfileAetheriaPage() {
  const profile = await getProfileAetheriaSetting();
  const paragraphs = profile.maknaNama
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      <section className="brutal-box rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="flex justify-center lg:col-span-5">
            <div className="flex aspect-square w-full max-w-[320px] items-center justify-center rounded-2xl border-2 border-[#121212] bg-[#FAF9F6] p-6">
              <img
                src={SITE_INFO.logoAsset}
                alt="Logo Resmi Kabinet Aetheria 2026/2027"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              {profile.subjudul}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(2rem,4.8vw,3.5rem)] font-extrabold leading-tight text-[#121212]">
              {profile.judul}
            </h1>
            <div className="mt-4 space-y-3">
              {paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-base leading-relaxed text-[#121212]/85"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border-2 border-[#121212]">
          <PortraitFrame
            src={profile.bannerUrl}
            alt="Banner Resmi Kabinet Aetheria 2026/2027"
            slotCode="KABINET AETHERIA 26/27"
            placeholderLabel="Banner Profile Kabinet Aetheria"
            accentBg="bg-[#EFECE6]"
            accentText="text-[#121212]"
            aspectClass="aspect-[21/9]"
            imagePosition="center"
          />
        </div>
      </section>

      <section className="mt-14">
        <div>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
            Bedah Lambang
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            Filosofi Logo Aetheria
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {profile.filosofi.map((item) => (
            <article
              key={`${item.code}-${item.element}`}
              className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <span className="inline-block rounded-md border-2 border-[#121212] bg-[#FAF9F6] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]">
                  ELEMEN {item.code}
                </span>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
                  {item.element}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#121212]/80">
                  {item.meaning}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {profile.nilaiBudaya.length > 0 && (
        <section className="mt-14">
          <div className="brutal-box rounded-2xl bg-[#FAF9F6] p-6 sm:p-8">
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              Etos &amp; Prinsip Gerak
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              Nilai &amp; Budaya Kerja Kabinet
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {profile.nilaiBudaya.map((nilai, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border-2 border-[#121212] bg-white p-4"
                >
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#991B1B]">
                    NILAI 0{idx + 1}
                  </span>
                  <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#121212]">
                    {nilai}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#121212]/15 pt-5">
              <p className="text-sm font-medium text-[#121212]/80">
                Ingin melihat jejak visual kegiatan OSIS &amp; MPK SMKN 1 Ciomas?
              </p>
              <Link
                href="/dokumentasi"
                className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#121212] px-5 text-sm font-bold text-white hover:bg-[#D92638]"
              >
                <span>Buka Galeri Dokumentasi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
