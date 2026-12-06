import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE_INFO } from "@/lib/data";
import { getOrgStructure } from "@/lib/org-store";
import { listDivisions } from "@/lib/division-store";
import { PortraitFrame } from "@/components/PortraitFrame";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktur MPK | OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
  description:
    "Visi, Misi, Badan Pengurus Harian sejajar, dan 3 Komisi MPK SMKN 1 Ciomas Kabinet Aetheria 2026/2027.",
};

export default async function StrukturMpkPage() {
  const [{ members, visionMission }, divisions] = await Promise.all([
    getOrgStructure("MPK"),
    listDivisions("MPK"),
  ]);
  const bphList = members
    .filter((m) => m.group === "BPH")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const komisiMembers = members.filter((m) => m.group === "KOMISI");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
      <section className="rounded-2xl border-2 border-[#121212] bg-[#1D4ED8] p-7 text-white shadow-[4px_4px_0px_#121212] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-block rounded-lg border-2 border-[#121212] bg-white px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#1E3A8A]">
            LEGISLATIF SISWA &middot; {SITE_INFO.period}
          </span>
          <Link
            href="/aspirasi?tujuan=MPK"
            className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-white px-5 text-sm font-bold text-[#121212]"
          >
            Kirim Aspirasi ke MPK
          </Link>
        </div>

        <h1 className="mt-5 font-[family-name:var(--font-syne)] text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-tight">
          Struktur MPK SMKN 1 Ciomas
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/95 sm:text-lg">
          {visionMission.visi}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 border-t-2 border-white/30 pt-6 md:grid-cols-2">
          {visionMission.misi.map((misi, idx) => (
            <div
              key={`${idx}-${misi.slice(0, 16)}`}
              className="rounded-xl border-2 border-[#121212] bg-[#E6EEFF] p-4 text-[#121212]"
            >
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#1E3A8A]">
                MISI MPK 0{idx + 1}
              </span>
              <p className="mt-1.5 text-sm font-medium leading-relaxed">{misi}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              Badan Pengurus Harian
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              BPH MPK Sejajar ({bphList.length} Pengurus Inti)
            </h2>
          </div>
          <p className="text-xs font-medium text-[#121212]/75">
            Tampilan sejajar berurutan &middot; Foto potret resmi pengurus
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bphList.map((member, index) => (
            <article
              key={member.id}
              className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
            >
              <PortraitFrame
                src={member.photoUrl}
                alt={`Foto ${member.fullName} - ${member.roleTitle}`}
                slotCode={`MPK-0${index + 1}`}
                placeholderLabel={member.fullName}
                accentBg="bg-[#E6EEFF]"
                accentText="text-[#1E3A8A]"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#1E3A8A]">
                    {member.roleTitle}
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold leading-snug text-[#121212]">
                    {member.fullName}
                  </h3>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
              Alat Kelengkapan Legislatif
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              3 Komisi MPK Kabinet Aetheria
            </h2>
          </div>
          <p className="text-xs font-medium text-[#121212]/75">
            Klik kartu komisi untuk melihat detail program kerja dan susunan anggota
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {divisions.map((komisi) => {
            const roster = komisiMembers.filter((m) => m.unitCode === komisi.kode);
            return (
              <article
                key={komisi.slug}
                className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
              >
                <PortraitFrame
                  src={komisi.groupPhotoUrl}
                  alt={`Foto bersama ${komisi.nama}`}
                  slotCode={`KOMISI 0${komisi.nomor}`}
                  placeholderLabel={`Foto Bersama Komisi 0${komisi.nomor}`}
                  accentBg="bg-[#E6EEFF]"
                  accentText="text-[#1E3A8A]"
                  aspectClass="aspect-[16/10]"
                  imagePosition="center"
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block rounded-md border-2 border-[#121212] bg-[#1D4ED8] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-white">
                        KOMISI 0{komisi.nomor}
                      </span>
                      <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#1E3A8A]">
                        {roster.length} PENGURUS
                      </span>
                    </div>
                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-bold leading-snug text-[#121212]">
                      {komisi.fokus}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#121212]/80">
                      {komisi.deskripsi}
                    </p>
                  </div>

                  <Link
                    href={`/struktur-mpk/${komisi.slug}`}
                    className="brutal-btn mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FAF9F6] px-4 text-sm font-bold text-[#121212] hover:bg-[#1D4ED8] hover:text-white"
                  >
                    <span>Lihat Detail &amp; Proker</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
