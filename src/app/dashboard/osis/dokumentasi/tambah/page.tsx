import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DokumentasiFormPage } from "@/components/dashboard/DokumentasiFormPage";

export const metadata: Metadata = {
  title: "Tambah Dokumentasi | Dashboard OSIS",
};

export default async function TambahDokumentasiOsisPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?role=OSIS");
  }
  if (session.user.role !== "OSIS") {
    redirect("/dashboard/mpk");
  }

  return <DokumentasiFormPage mode="create" />;
}
