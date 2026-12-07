"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Search,
  LogOut,
  LayoutGrid,
  MessageSquareText,
  Users,
  FileEdit,
  ExternalLink,
  Newspaper,
  Image as ImageIcon,
  Camera,
  Sparkles,
} from "lucide-react";
import { SITE_INFO, type MemberRecord, type OrgRole } from "@/lib/data";
import type { AspirationRecord } from "@/lib/aspirasi-store";

export type DashboardTab =
  | "ringkasan"
  | "aspirasi"
  | "struktur"
  | "visi-misi"
  | "informasi"
  | "hero-beranda"
  | "profile-aetheria"
  | "dokumentasi";

interface DashboardShellProps {
  role: OrgRole;
  userName: string;
  userEmail: string;
  division?: string;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  aspirations: AspirationRecord[];
  members: MemberRecord[];
  onQuickSelectMember: (name: string) => void;
  onQuickSelectAspiration: (query: string) => void;
  children: React.ReactNode;
}

const ALL_NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  desc: string;
  icon: typeof LayoutGrid;
  osisOnly?: boolean;
}> = [
  { id: "ringkasan", label: "Dashboard Ringkasan", desc: "Metrik & aktivitas terbaru", icon: LayoutGrid },
  { id: "aspirasi", label: "Kotak Aspirasi Siswa/i", desc: "Tinjau, balas, ekspor CSV", icon: MessageSquareText },
  { id: "struktur", label: "Manajemen Struktur", desc: "Pengurus & upload foto 3:4", icon: Users },
  { id: "visi-misi", label: "Editor Visi & Misi", desc: "Edit & live preview publik", icon: FileEdit },
  { id: "informasi", label: "Manajemen Informasi", desc: "Event, pengumuman & poster", icon: Newspaper },
  { id: "hero-beranda", label: "Pengaturan Hero Beranda", desc: "Banner & tagline utama", icon: ImageIcon, osisOnly: true },
  { id: "profile-aetheria", label: "Editor Profile Aetheria", desc: "Filosofi, makna & banner kabinet", icon: Sparkles, osisOnly: true },
  { id: "dokumentasi", label: "Manajemen Dokumentasi", desc: "Galeri foto kegiatan /dokumentasi", icon: Camera, osisOnly: true },
];

export function DashboardShell({
  role,
  userName,
  userEmail,
  division,
  activeTab,
  onSelectTab,
  aspirations,
  members,
  onQuickSelectMember,
  onQuickSelectAspiration,
  children,
}: DashboardShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isOsis = role === "OSIS";
  const navItems = ALL_NAV_ITEMS.filter((item) => !item.osisOnly || isOsis);
  const accentBg = isOsis ? "bg-[#D92638]" : "bg-[#1D4ED8]";
  const accentSoft = isOsis ? "bg-[#FFE8EB] text-[#991B1B]" : "bg-[#E6EEFF] text-[#1E3A8A]";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const matchedMembers = q
    ? members.filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.roleTitle.toLowerCase().includes(q) ||
          (m.unitCode ?? "").toLowerCase().includes(q)
      ).slice(0, 5)
    : [];
  const matchedAspirations = q
    ? aspirations.filter(
        (a) =>
          a.deskripsi.toLowerCase().includes(q) ||
          a.kategori.toLowerCase().includes(q) ||
          (a.namaPengirim ?? "").toLowerCase().includes(q)
      ).slice(0, 4)
    : [];

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-16">
      <header className="sticky top-0 z-30 border-b-2 border-[#121212] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu navigasi dashboard"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="brutal-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#FAF9F6] text-[#121212]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-lg border-2 border-[#121212] px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold text-white shadow-[2px_2px_0px_#121212] ${accentBg}`}
              >
                ROLE: {role}
              </span>
              <span className="hidden font-[family-name:var(--font-syne)] text-base font-extrabold text-[#121212] md:inline">
                {SITE_INFO.cabinetName} {SITE_INFO.period}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 text-xs font-bold text-[#121212] hover:bg-white sm:px-4"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cari Cepat</span>
              <kbd className="hidden rounded border border-[#121212] bg-white px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] md:inline">
                Ctrl K
              </kbd>
            </button>

            <div className="hidden flex-col text-right lg:flex">
              <span className="text-xs font-bold text-[#121212]">{userName}</span>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#121212]/70">
                {userEmail}
              </span>
            </div>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="brutal-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#121212] px-3.5 text-xs font-bold text-white sm:px-4"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-[#121212]/40 backdrop-blur-sm"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Menu navigasi dashboard"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 flex h-dvh w-[85vw] max-w-[320px] flex-col border-r-2 border-[#141413] bg-white shadow-[6px_0px_0px_#141413]"
            >
              <div className="shrink-0 border-b-2 border-[#141413] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={SITE_INFO.logoAsset}
                      alt="Logo Aetheria"
                      className="h-9 w-9 object-contain"
                    />
                    <div>
                      <p className="font-[family-name:var(--font-syne)] text-sm font-extrabold text-[#141413]">
                        PANEL {role}
                      </p>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#141413]/70">
                        Kabinet Aetheria 26/27
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup menu dashboard"
                    onClick={() => setDrawerOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#141413] bg-[#FAF9F6] text-[#141413]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className={`mt-4 rounded-xl border-2 border-[#141413] p-3 text-xs ${accentSoft}`}>
                  <p className="font-bold">{userName}</p>
                  <p className="mt-0.5 opacity-85">{division ?? `Pengurus ${role}`}</p>
                </div>
              </div>

              <div className="relative flex-1 min-h-0 flex flex-col">
                <nav
                  aria-label="Modul dashboard"
                  className="flex-1 min-h-0 space-y-2 overflow-y-auto overscroll-contain scroll-smooth px-4 py-3 [scrollbar-width:thin] [scrollbar-color:#141413_transparent]"
                >
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          setDrawerOpen(false);
                        }}
                        className={`relative flex min-h-[54px] w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? "border-[#141413] text-white shadow-[3px_3px_0px_#141413]"
                            : "border-transparent text-[#141413] hover:border-[#141413] hover:bg-[#FAF9F6]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="activeSidebarPill"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className={`absolute inset-0 rounded-[10px] ${accentBg}`}
                          />
                        )}
                        <Icon className="relative z-10 h-5 w-5 shrink-0" aria-hidden="true" />
                        <div className="relative z-10 min-w-0">
                          <span className="block text-sm font-bold leading-tight">{item.label}</span>
                          <span
                            className={`mt-0.5 block text-[11px] ${
                              active ? "text-white/90" : "text-[#141413]/70"
                            }`}
                          >
                            {item.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </nav>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white to-transparent"
                />
              </div>

              <div className="flex shrink-0 flex-col gap-2 border-t-2 border-[#141413] bg-[#FAF9F6] p-4">
                <Link
                  href={isOsis ? "/struktur-osis" : "/struktur-mpk"}
                  className="flex min-h-[44px] items-center justify-between rounded-xl border-2 border-[#141413] bg-white px-4 text-xs font-bold text-[#141413] hover:bg-[#EFECE6]"
                >
                  <span>Lihat Halaman Publik {role}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-[#141413] bg-[#141413] px-4 text-xs font-bold text-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Keluar Akun</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#121212]/50 p-4 pt-20 backdrop-blur-sm">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Pencarian cepat dashboard"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="brutal-box w-full max-w-xl overflow-hidden rounded-2xl"
            >
              <div className="flex items-center gap-2 border-b-2 border-[#121212] px-4 py-3">
                <Search className="h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari modul, nama pengurus, atau isi aspirasi..."
                  className="w-full bg-transparent text-sm font-medium text-[#121212] placeholder:text-[#121212]/55 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Tutup pencarian cepat"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-lg border-2 border-[#121212] px-2 py-1 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase text-[#121212]/65">
                  Modul Cepat
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setSearchOpen(false);
                      }}
                      className="flex min-h-[44px] items-center gap-2.5 rounded-xl border-2 border-[#121212] bg-[#FAF9F6] px-3 text-left text-xs font-bold text-[#121212] hover:bg-white"
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>

                {q && (
                  <>
                    <p className="mt-5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase text-[#121212]/65">
                      Pengurus Cocok ({matchedMembers.length})
                    </p>
                    {matchedMembers.length === 0 ? (
                      <p className="mt-1 text-xs text-[#121212]/70">Tidak ada pengurus yang cocok.</p>
                    ) : (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {matchedMembers.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              onQuickSelectMember(m.fullName);
                              setSearchOpen(false);
                            }}
                            className="flex min-h-[42px] items-center justify-between rounded-xl border-2 border-[#121212] bg-white px-3 text-left text-xs hover:bg-[#FAF9F6]"
                          >
                            <span className="font-bold text-[#121212]">{m.fullName}</span>
                            <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#121212]/70">
                              {m.roleTitle}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="mt-5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase text-[#121212]/65">
                      Aspirasi Cocok ({matchedAspirations.length})
                    </p>
                    {matchedAspirations.length === 0 ? (
                      <p className="mt-1 text-xs text-[#121212]/70">Tidak ada aspirasi yang cocok.</p>
                    ) : (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {matchedAspirations.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              onQuickSelectAspiration(searchQuery);
                              setSearchOpen(false);
                            }}
                            className="rounded-xl border-2 border-[#121212] bg-white px-3 py-2 text-left text-xs hover:bg-[#FAF9F6]"
                          >
                            <span className="font-bold text-[#121212]">{a.kategori}</span>
                            <p className="mt-0.5 line-clamp-1 text-[#121212]/75">{a.deskripsi}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">{children}</main>
    </div>
  );
}
