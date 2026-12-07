import type { Metadata } from "next";
import { listDocumentationItems } from "@/lib/dokumentasi-store";
import { DokumentasiClient } from "@/components/DokumentasiClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dokumentasi Kegiatan | OSKA SMKN 1 Ciomas 26/27",
  description:
    "Galeri dokumentasi visual kegiatan OSIS, MPK, Event Sekolah, dan Program Kerja Departemen Kabinet Aetheria 2026/2027.",
};

export default async function DokumentasiPage() {
  const { items } = await listDocumentationItems();
  return <DokumentasiClient initialItems={items} />;
}
