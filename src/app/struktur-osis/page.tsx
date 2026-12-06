import type { Metadata } from "next";
import { getOrgStructure } from "@/lib/org-store";
import { listDivisions } from "@/lib/division-store";
import { StrukturOsisClient } from "@/components/StrukturOsisClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktur OSIS | OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
  description:
    "Visi, Misi, 7 BPH sejajar, dan 6 Departemen OSIS SMKN 1 Ciomas Kabinet Aetheria 2026/2027.",
};

export default async function StrukturOsisPage() {
  const [{ members, visionMission }, divisions] = await Promise.all([
    getOrgStructure("OSIS"),
    listDivisions("OSIS"),
  ]);
  return (
    <StrukturOsisClient
      members={members}
      visionMission={visionMission}
      divisions={divisions}
    />
  );
}
