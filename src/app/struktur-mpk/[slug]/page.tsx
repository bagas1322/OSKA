import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MPK_KOMISI_META, SITE_INFO } from "@/lib/data";
import { getOrgStructure } from "@/lib/org-store";
import { getDivisionBySlug } from "@/lib/division-store";
import { PortraitFrame } from "@/components/PortraitFrame";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const komisi = MPK_KOMISI_META.find((k) => k.slug === slug);
  if (!komisi) {
    return { title: "Komisi Tidak Ditemukan | OSKA SMKN 1 Ciomas" };
  }
  return {
    title: `${komisi.nama} (${komisi.fokus}) | MPK SMKN 1 Ciomas 26/27`,
    description: komisi.deskripsi,
  };
}

export default async function DetailKomisiMpkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [komisi, { members }] = await Promise.all([
    getDivisionBySlug("MPK", slug),
    getOrgStructure("MPK"),
  ]);
  if (!komisi) notFound();

  const roster = members
    .filter((m) => m.group === "KOMISI" && m.unitCode === komisi.kode)
    .sort((a, b) => Number(b.isLeader) - Number(a.isLeader) || a.sortOrder - b.sortOrder);

  const ketua = roster.find((m) => m.isLeader);
  const anggota = roster.filter((m) => !m.isLeader);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <div className="mb-6">
        <Link
          href="/struktur-mpk"
          className="brutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#121212]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Struktur MPK</span>
        </Link>
      </div>

      <section className="brutal-box overflow-hidden rounded-2xl">
        <PortraitFrame
          src={komisi.bannerPhotoUrl || komisi.groupPhotoUrl}
          alt={`Banner foto bersama ${komisi.nama}`}
          slotCode={`BANNER · KOMISI 0${komisi.nomor}`}
          placeholderLabel={`Banner Foto Bersama Komisi 0${komisi.nomor}`}
          accentBg="bg-[#E6EEFF]"
          accentText="text-[#1E3A8A]"
          aspectClass="aspect-[16/9] sm:aspect-[21/9]"
          imagePosition="center"
        />
        <div className="bg-[#1D4ED8] p-6 text-white sm:p-8">
          <span className="inline-block rounded-lg border-2 border-[#121212] bg-white px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#1E3A8A]">
            KOMISI 0{komisi.nomor} &middot; MPK &middot; {SITE_INFO.period}
          </span>
          <h1 className="mt-4 font-[family-name:var(--font-syne)] text-[clamp(1.75rem,4.5vw,3rem)] font-extrabold leading-tight">
            {komisi.nama}: {komisi.fokus}
          </h1>
        </div>
      </section>

      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="brutal-box rounded-2xl p-6 lg:col-span-5 sm:p-7">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            01 / Deskripsi Komisi
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#121212]">
            Wewenang &amp; Tanggung Jawab
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#121212]/85 sm:text-base">
            {komisi.deskripsi}
          </p>
          <p className="mt-4 rounded-xl border-2 border-[#121212] bg-[#E6EEFF] p-3.5 text-xs font-semibold text-[#1E3A8A]">
            Fokus Komisi: {komisi.fokus}
          </p>
        </div>

        <div className="brutal-box rounded-2xl p-6 lg:col-span-7 sm:p-7">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
            02 / Program Kerja (Proker)
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#121212]">
            Agenda Kerja {komisi.nama}
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {komisi.proker.map((item, idx) => (
              <div
                key={item.namaProker}
                className="flex flex-col gap-2 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#1E3A8A]">
                    PROKER 0{idx + 1}
                  </span>
                  <h3 className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
                    {item.namaProker}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#121212]/80">
                    {item.deskripsi}
                  </p>
                </div>
                <span className="w-fit shrink-0 rounded-md border-2 border-[#121212] bg-white px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#121212]">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-14">
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
          03 / Susunan Pengurus
        </p>
        <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
          Ketua &amp; Anggota {komisi.nama} ({roster.length} Orang)
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {ketua && (
            <article className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl bg-[#E6EEFF]">
              <PortraitFrame
                src={ketua.photoUrl}
                alt={`Foto ${ketua.fullName} - Ketua ${komisi.nama}`}
                slotCode={`K${komisi.nomor}-KETUA`}
                placeholderLabel={ketua.fullName}
                accentBg="bg-[#E6EEFF]"
                accentText="text-[#1E3A8A]"
              />
              <div className="p-4">
                <span className="inline-block rounded-md border-2 border-[#121212] bg-[#1D4ED8] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-white">
                  KETUA KOMISI
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
                  {ketua.fullName}
                </h3>
              </div>
            </article>
          )}

          {anggota.map((person, idx) => (
            <article
              key={person.id}
              className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
            >
              <PortraitFrame
                src={person.photoUrl}
                alt={`Foto ${person.fullName} - Anggota ${komisi.nama}`}
                slotCode={`K${komisi.nomor}-${String(idx + 1).padStart(2, "0")}`}
                placeholderLabel={person.fullName}
                accentBg="bg-[#FAF9F6]"
                accentText="text-[#121212]"
              />
              <div className="p-4">
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold text-[#1E3A8A]">
                  ANGGOTA {komisi.nama.toUpperCase()}
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
                  {person.fullName}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
