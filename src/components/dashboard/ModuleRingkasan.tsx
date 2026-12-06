"use client";

import { Inbox, ArrowRight } from "lucide-react";
import type { MemberRecord, OrgRole } from "@/lib/data";
import type { AspirationRecord } from "@/lib/aspirasi-store";
import type { DashboardTab } from "@/components/dashboard/DashboardShell";

interface ModuleRingkasanProps {
  role: OrgRole;
  aspirations: AspirationRecord[];
  members: MemberRecord[];
  onNavigateTab: (tab: DashboardTab) => void;
}

export function ModuleRingkasan({
  role,
  aspirations,
  members,
  onNavigateTab,
}: ModuleRingkasanProps) {
  const isOsis = role === "OSIS";
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";

  const pendingCount = aspirations.filter((a) => a.status === "BARU").length;
  const prosesCount = aspirations.filter((a) => a.status === "DIPROSES").length;
  const selesaiCount = aspirations.filter((a) => a.status === "SELESAI").length;
  const activeMembersCount = members.length;

  const recentFive = aspirations.slice(0, 5);

  const metrics = [
    {
      label: `Total Aspirasi ${role}`,
      value: aspirations.length,
      badge: "TERISOLASI",
      badgeStyle: `${accentBg} text-white`,
    },
    {
      label: "Status Pending",
      value: pendingCount,
      badge: "PENDING",
      badgeStyle: "bg-[#F59E0B] text-[#121212]",
    },
    {
      label: "Status Proses",
      value: prosesCount,
      badge: "PROSES",
      badgeStyle: "bg-[#2563EB] text-white",
    },
    {
      label: "Status Selesai",
      value: selesaiCount,
      badge: "SELESAI",
      badgeStyle: "bg-[#16A34A] text-white",
    },
    {
      label: "Total Pengurus Aktif",
      value: activeMembersCount,
      badge: isOsis ? "BPH + 6 DEPT" : "BPH + 3 KOMISI",
      badgeStyle: "bg-[#121212] text-white",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-wider text-[#121212]/70">
            Modul 01 / Ringkasan Operasional
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#121212] sm:text-3xl">
            Dashboard Ringkasan {role}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("aspirasi")}
          className={`brutal-btn inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 text-xs font-bold text-white sm:text-sm ${accentBg}`}
        >
          <span>Kelola Kotak Aspirasi</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {metrics.map((metric, idx) => (
          <div
            key={metric.label}
            className={`brutal-box flex flex-col justify-between rounded-2xl p-4 sm:p-5 ${
              idx === metrics.length - 1 ? "col-span-2 lg:col-span-1" : ""
            }`}
          >
            <span
              className={`inline-block w-fit rounded-md border-2 border-[#121212] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold sm:px-2.5 ${metric.badgeStyle}`}
            >
              {metric.badge}
            </span>
            <p className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold text-[#121212] sm:mt-4 sm:text-4xl">
              {metric.value}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#121212]/75">{metric.label}</p>
          </div>
        ))}
      </div>

      <section className="brutal-box rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#121212] pb-4">
          <div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#121212]">
              5 Aspirasi Terbaru yang Perlu Ditindaklanjuti
            </h2>
            <p className="text-xs text-[#121212]/75">
              Hanya menampilkan laporan yang ditujukan khusus kepada {role}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("aspirasi")}
            className="min-h-[40px] rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-4 text-xs font-bold text-[#121212] hover:bg-white"
          >
            Lihat Semua
          </button>
        </div>

        {recentFive.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <Inbox className="h-9 w-9 text-[#121212]/65" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold text-[#121212]">
              Belum ada aspirasi masuk untuk {role}.
            </p>
            <p className="mt-1 text-xs text-[#121212]/70">
              Laporan yang dikirim siswa melalui halaman /aspirasi akan otomatis muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col divide-y-2 divide-[#121212]/15">
            {recentFive.map((item) => {
              const statusLabel =
                item.status === "BARU"
                  ? "Pending"
                  : item.status === "DIPROSES"
                  ? "Proses"
                  : "Selesai";
              const statusColor =
                item.status === "BARU"
                  ? "bg-[#F59E0B] text-[#121212]"
                  : item.status === "DIPROSES"
                  ? "bg-[#2563EB] text-white"
                  : "bg-[#16A34A] text-white";

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded border border-[#121212] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-bold ${statusColor}`}
                      >
                        {statusLabel}
                      </span>
                      <span className="text-xs font-bold text-[#121212]">{item.kategori}</span>
                      <span className="text-xs text-[#121212]/65">
                        &middot; {item.namaPengirim ?? "Anonim"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-[#121212]/85">{item.deskripsi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab("aspirasi")}
                    className="min-h-[40px] shrink-0 self-start rounded-lg border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] hover:bg-white sm:self-center"
                  >
                    Tindak Lanjut
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
