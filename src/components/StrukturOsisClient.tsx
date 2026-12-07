"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  SITE_INFO,
  type MemberRecord,
  type VisionMissionRecord,
} from "@/lib/data";
import type { DivisionProfileRecord } from "@/lib/division-store";
import { PortraitFrame } from "@/components/PortraitFrame";

interface StrukturOsisClientProps {
  members: MemberRecord[];
  visionMission: VisionMissionRecord;
  divisions: DivisionProfileRecord[];
}

export function StrukturOsisClient({
  members,
  visionMission,
  divisions,
}: StrukturOsisClientProps) {
  const bphList = members
    .filter((m) => m.group === "BPH")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const deptMembers = members.filter((m) => m.group === "DEPARTEMEN");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
      <section className="rounded-2xl border-2 border-[#121212] bg-[#D92638] p-7 text-white shadow-[4px_4px_0px_#121212] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-block rounded-lg border-2 border-[#121212] bg-white px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#991B1B]">
            EKSEKUTIF SISWA &middot; {SITE_INFO.period}
          </span>
          <Link
            href="/aspirasi?tujuan=OSIS"
            className="brutal-btn inline-flex min-h-[44px] items-center rounded-xl bg-white px-5 text-sm font-bold text-[#121212]"
          >
            Kirim Aspirasi ke OSIS
          </Link>
        </div>

        <h1 className="mt-5 font-[family-name:var(--font-syne)] text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-tight">
          Struktur OSIS SMKN 1 Ciomas
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/95 sm:text-lg">
          {visionMission.visi}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 border-t-2 border-white/30 pt-6 md:grid-cols-2">
          {visionMission.misi.map((misi, idx) => (
            <div
              key={`${idx}-${misi.slice(0, 16)}`}
              className="rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-4 text-[#121212]"
            >
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#991B1B]">
                MISI OSIS 0{idx + 1}
              </span>
              <p className="mt-1.5 text-sm font-medium leading-relaxed">{misi}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              Badan Pengurus Harian
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              BPH OSIS Sejajar ({bphList.length} Pengurus Inti)
            </h2>
          </div>
          <p className="text-xs font-medium text-[#121212]/75">
            Tampilan sejajar berurutan &middot; Kabinet Aetheria {SITE_INFO.period}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bphList.map((member, index) => (
              <motion.article
                key={member.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.15) }}
                className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
              >
              <PortraitFrame
                src={member.photoUrl}
                alt={`Foto ${member.fullName} - ${member.roleTitle}`}
                slotCode={`BPH-0${index + 1}`}
                placeholderLabel={member.fullName}
                accentBg="bg-[#FFE8EB]"
                accentText="text-[#991B1B]"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-[#991B1B]">
                    {member.roleTitle}
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold leading-snug text-[#121212]">
                    {member.fullName}
                  </h3>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              Bidang Pelaksana Program Kerja
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
              6 Departemen OSIS Kabinet Aetheria
            </h2>
          </div>
          <p className="text-xs font-medium text-[#121212]/75">
            Klik kartu departemen untuk melihat detail program kerja dan daftar anggota
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {divisions.map((dept, index) => {
            const roster = deptMembers.filter((m) => m.unitCode === dept.kode);
            const ketua = roster.find((m) => m.isLeader);

            return (
              <motion.article
                key={dept.slug}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.15) }}
                className="brutal-box brutal-card-hover flex flex-col overflow-hidden rounded-2xl"
              >
                <PortraitFrame
                  src={dept.groupPhotoUrl}
                  alt={`Foto bersama Departemen ${dept.kode} - ${dept.nama}`}
                  slotCode={`DEPARTEMEN 0${dept.nomor} · ${dept.kode}`}
                  placeholderLabel={`Foto Bersama ${dept.kode}`}
                  accentBg="bg-[#FFE8EB]"
                  accentText="text-[#991B1B]"
                  aspectClass="aspect-[16/10]"
                  imagePosition="center"
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block rounded-md border-2 border-[#121212] bg-[#D92638] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-white">
                        DEPARTEMEN 0{dept.nomor} &middot; {dept.kode}
                      </span>
                      <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold text-[#991B1B]">
                        {roster.length} PENGURUS
                      </span>
                    </div>

                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-bold leading-snug text-[#121212]">
                      {dept.nama}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#121212]/80">{dept.fokus}</p>

                    {ketua && (
                      <p className="mt-3 border-t border-[#121212]/15 pt-2.5 text-xs font-semibold text-[#121212]/80">
                        Ketua: <span className="font-bold text-[#121212]">{ketua.fullName}</span>
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/struktur-osis/${dept.slug}`}
                    className="brutal-btn mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FAF9F6] px-4 text-sm font-bold text-[#121212] hover:bg-[#D92638] hover:text-white"
                  >
                    <span>Lihat Detail &amp; Proker</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
