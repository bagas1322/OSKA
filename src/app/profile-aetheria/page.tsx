import type { Metadata } from "next";
import { AETHERIA_PHILOSOPHY, DOCUMENTATION_SLOTS, SITE_INFO } from "@/lib/data";
import { PortraitFrame } from "@/components/PortraitFrame";

export const metadata: Metadata = {
  title: "Profile Kabinet Aetheria | OSKA SMKN 1 Ciomas 26/27",
  description:
    "Filosofi logo Aetheria, makna nama Kabinet Aetheria 2026/2027, dan galeri dokumentasi kegiatan OSKA SMKN 1 Ciomas.",
};

export default function ProfileAetheriaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
      <section className="brutal-box rounded-2xl p-7 sm:p-10">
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
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
              Identitas Resmi Periode {SITE_INFO.period}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-syne)] text-[clamp(2rem,4.8vw,3.5rem)] font-extrabold leading-tight text-[#121212]">
              Makna Nama Kabinet Aetheria 2026/2027
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#121212]/85">
              <strong>Aetheria</strong> berasal dari gagasan tentang ruang langit tertinggi yang
              jernih dan luas. Nama ini dipilih sebagai representasi tekad OSIS dan MPK{" "}
              {SITE_INFO.school.name} untuk menjadi ruang gerak yang terbuka, bercita-cita tinggi,
              namun tetap berpijak pada kebutuhan nyata seluruh siswa.
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#121212]/85">
              Dengan menggabungkan keberanian aksi eksekutif (OSIS) dan keteguhan integritas
              legislatif (MPK), Kabinet Aetheria hadir membawa budaya kerja yang kolaboratif,
              transparan, dan berdampak bagi sekolah.
            </p>
          </div>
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
          {AETHERIA_PHILOSOPHY.map((item) => (
            <article
              key={item.code}
              className="brutal-box brutal-card-hover flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <span className="inline-block rounded-md border-2 border-[#121212] bg-[#FAF9F6] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#121212]">
                  ELEMEN {item.code}
                </span>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#121212]">
                  {item.element}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#121212]/80">{item.meaning}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/75">
              Arsip Visual
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              Galeri Dokumentasi Kegiatan
            </h2>
          </div>
          <p className="text-xs font-medium text-[#121212]/75">
            Grid Bento foto asli kegiatan OSKA 26/27
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {DOCUMENTATION_SLOTS.map((slot) => (
            <article
              key={slot.id}
              className={`brutal-box flex flex-col overflow-hidden rounded-2xl ${slot.span}`}
            >
              <PortraitFrame
                src={slot.photoPath}
                alt={slot.title}
                slotCode={slot.id.toUpperCase()}
                placeholderLabel={slot.title}
                accentBg="bg-[#FAF9F6]"
                accentText="text-[#121212]"
                aspectClass="aspect-[16/10]"
              />
              <div className="p-4">
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
                  {slot.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#121212]/75">{slot.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
