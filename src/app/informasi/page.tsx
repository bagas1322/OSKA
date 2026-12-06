import type { Metadata } from "next";
import { listInformationPosts } from "@/lib/content-store";
import { InformasiClient } from "@/components/InformasiClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pusat Informasi & Agenda OSKA | SMKN 1 Ciomas 26/27",
  description:
    "Pengumuman resmi, agenda event sekolah, lomba, dan hasil evaluasi dari OSIS dan MPK SMK Negeri 1 Ciomas.",
};

export default async function InformasiPage() {
  const { items } = await listInformationPosts();
  return <InformasiClient posts={items} />;
}
