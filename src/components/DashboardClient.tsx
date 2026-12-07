"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle } from "lucide-react";
import {
  DEFAULT_VISION_MISSION,
  SITE_INFO,
  type MemberRecord,
  type OrgRole,
  type VisionMissionRecord,
} from "@/lib/data";
import type { AspirationRecord } from "@/lib/aspirasi-store";
import type { HeroSettingRecord, InformationPostRecord } from "@/lib/content-store";
import type { DivisionProfileRecord } from "@/lib/division-store";
import type { DocumentationItemRecord } from "@/lib/dokumentasi-store";
import {
  DEFAULT_PROFILE_AETHERIA,
  type ProfileAetheriaRecord,
} from "@/lib/profile-store";
import { DashboardShell, type DashboardTab } from "@/components/dashboard/DashboardShell";
import { ModuleRingkasan } from "@/components/dashboard/ModuleRingkasan";
import { ModuleAspirasi } from "@/components/dashboard/ModuleAspirasi";
import { ModuleStruktur } from "@/components/dashboard/ModuleStruktur";
import { ModuleVisiMisi } from "@/components/dashboard/ModuleVisiMisi";
import { ModuleInformasi } from "@/components/dashboard/ModuleInformasi";
import { ModuleHeroBeranda } from "@/components/dashboard/ModuleHeroBeranda";
import { ModuleProfileAetheria } from "@/components/dashboard/ModuleProfileAetheria";
import { ModuleDokumentasi } from "@/components/dashboard/ModuleDokumentasi";

interface DashboardClientProps {
  role: OrgRole;
  userName: string;
  userEmail: string;
  division?: string;
  initialTab?: DashboardTab;
}

export function DashboardClient({
  role,
  userName,
  userEmail,
  division,
  initialTab = "ringkasan",
}: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [aspirations, setAspirations] = useState<AspirationRecord[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [divisions, setDivisions] = useState<DivisionProfileRecord[]>([]);
  const [infoPosts, setInfoPosts] = useState<InformationPostRecord[]>([]);
  const [docItems, setDocItems] = useState<DocumentationItemRecord[]>([]);
  const [profileSetting, setProfileSetting] = useState<ProfileAetheriaRecord>(
    DEFAULT_PROFILE_AETHERIA
  );
  const [heroSetting, setHeroSetting] = useState<HeroSettingRecord>({
    heroImageUrl: "/images/hero-oska-2627.jpg",
    subtitle: `${SITE_INFO.cabinetName} ${SITE_INFO.period}`,
    tagline: SITE_INFO.tagline,
    updatedAt: "",
  });
  const [visionMission, setVisionMission] = useState<VisionMissionRecord>(
    DEFAULT_VISION_MISSION[role]
  );
  const [storageMode, setStorageMode] = useState<"postgres" | "memory" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quickMemberSearch, setQuickMemberSearch] = useState("");
  const [quickAspirationSearch, setQuickAspirationSearch] = useState("");

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [aspRes, orgRes, infoRes, heroRes, divRes, docRes, profileRes] = await Promise.all([
        fetch("/api/aspirasi", { cache: "no-store" }),
        fetch(`/api/org/structure?org=${role}`, { cache: "no-store" }),
        fetch(`/api/informasi?org=${role}`, { cache: "no-store" }),
        fetch("/api/hero", { cache: "no-store" }),
        fetch(`/api/org/divisions?org=${role}`, { cache: "no-store" }),
        role === "OSIS" ? fetch("/api/dokumentasi", { cache: "no-store" }) : Promise.resolve(null),
        role === "OSIS" ? fetch("/api/profile-aetheria", { cache: "no-store" }) : Promise.resolve(null),
      ]);

      if (!aspRes.ok || !orgRes.ok || !infoRes.ok) {
        setError("Gagal memuat data dashboard. Silakan muat ulang.");
        return;
      }

      const aspData = await aspRes.json();
      const orgData = await orgRes.json();
      const infoData = await infoRes.json();
      const heroData = heroRes.ok ? await heroRes.json() : null;
      const divData = divRes.ok ? await divRes.json() : null;
      const docData = docRes && docRes.ok ? await docRes.json() : null;
      const profileData = profileRes && profileRes.ok ? await profileRes.json() : null;

      setAspirations(aspData.items ?? []);
      setMembers(orgData.members ?? []);
      setDivisions(divData?.divisions ?? []);
      setInfoPosts(infoData.items ?? []);
      if (docData?.items) {
        setDocItems(docData.items);
      }
      if (profileData?.setting) {
        setProfileSetting(profileData.setting);
      }
      if (orgData.visionMission) {
        setVisionMission(orgData.visionMission);
      }
      if (heroData?.hero) {
        setHeroSetting(heroData.hero);
      }
      setStorageMode(aspData.storageMode ?? orgData.storageMode ?? null);
    } catch {
      setError("Koneksi terputus saat mengambil data dashboard.");
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <DashboardShell
      role={role}
      userName={userName}
      userEmail={userEmail}
      division={division}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      aspirations={aspirations}
      members={members}
      onQuickSelectMember={(name) => {
        setQuickMemberSearch(name);
        setActiveTab("struktur");
      }}
      onQuickSelectAspiration={(query) => {
        setQuickAspirationSearch(query);
        setActiveTab("aspirasi");
      }}
    >
      {storageMode === "memory" && (
        <div className="mb-5 rounded-xl border-2 border-[#121212] bg-[#FFFFFF] px-4 py-2.5 text-xs font-medium text-[#121212]">
          Mode pratinjau lokal aktif (PostgreSQL belum terhubung pada{" "}
          <code className="font-[family-name:var(--font-jetbrains-mono)]">DATABASE_URL</code>).
          Perubahan tersimpan di memori server hingga database PostgreSQL dihubungkan.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border-2 border-[#121212] bg-[#FFE8EB] p-4 text-sm font-semibold text-[#991B1B]"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <button
            type="button"
            onClick={loadDashboardData}
            className="rounded-lg border-2 border-[#121212] bg-white px-3 py-1.5 text-xs font-bold text-[#121212]"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {loading ? (
        <div className="brutal-box rounded-2xl p-10 text-center">
          <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#121212]">
            Memuat panel kerja {role}...
          </p>
          <p className="mt-1 text-xs text-[#121212]/70">
            Menyiapkan ringkasan, aspirasi, struktur pengurus, informasi, dan Visi &amp; Misi.
          </p>
        </div>
      ) : (
        <>
          {activeTab === "ringkasan" && (
            <ModuleRingkasan
              role={role}
              aspirations={aspirations}
              members={members}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === "aspirasi" && (
            <ModuleAspirasi
              role={role}
              items={aspirations}
              initialSearch={quickAspirationSearch}
              onUpdated={(updated) =>
                setAspirations((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
              }
              onDeleted={(id) =>
                setAspirations((prev) => prev.filter((a) => a.id !== id))
              }
            />
          )}

          {activeTab === "struktur" && (
            <ModuleStruktur
              role={role}
              members={members}
              divisions={divisions}
              initialSearch={quickMemberSearch}
              onRefresh={loadDashboardData}
            />
          )}

          {activeTab === "visi-misi" && (
            <ModuleVisiMisi
              role={role}
              initialData={visionMission}
              onSaved={(next) => setVisionMission(next)}
            />
          )}

          {activeTab === "informasi" && (
            <ModuleInformasi
              role={role}
              posts={infoPosts}
              onRefresh={loadDashboardData}
            />
          )}

          {activeTab === "hero-beranda" && role === "OSIS" && (
            <ModuleHeroBeranda
              initialHero={heroSetting}
              onSaved={(next) => setHeroSetting(next)}
            />
          )}

          {activeTab === "profile-aetheria" && role === "OSIS" && (
            <ModuleProfileAetheria
              initialProfile={profileSetting}
              onSaved={(next) => setProfileSetting(next)}
            />
          )}

          {activeTab === "dokumentasi" && role === "OSIS" && (
            <ModuleDokumentasi
              items={docItems}
              onRefresh={loadDashboardData}
            />
          )}
        </>
      )}
    </DashboardShell>
  );
}
