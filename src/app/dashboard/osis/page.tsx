import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardClient } from "@/components/DashboardClient";
import type { DashboardTab } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard OSIS | OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
};

const VALID_TABS: DashboardTab[] = [
  "ringkasan",
  "aspirasi",
  "struktur",
  "visi-misi",
  "informasi",
  "hero-beranda",
  "profile-aetheria",
  "dokumentasi",
];

export default async function DashboardOsisPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?role=OSIS");
  }
  if (session.user.role !== "OSIS") {
    redirect("/dashboard/mpk");
  }

  const params = await searchParams;
  const initialTab = VALID_TABS.includes(params.tab as DashboardTab)
    ? (params.tab as DashboardTab)
    : "ringkasan";

  return (
    <DashboardClient
      role="OSIS"
      userName={session.user.name}
      userEmail={session.user.email}
      division={session.user.division}
      initialTab={initialTab}
    />
  );
}
