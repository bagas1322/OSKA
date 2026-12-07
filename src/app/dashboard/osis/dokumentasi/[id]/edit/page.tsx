import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDocumentationItemById } from "@/lib/dokumentasi-store";
import { DokumentasiFormPage } from "@/components/dashboard/DokumentasiFormPage";

export const metadata: Metadata = {
  title: "Edit Dokumentasi | Dashboard OSIS",
};

export default async function EditDokumentasiOsisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?role=OSIS");
  }
  if (session.user.role !== "OSIS") {
    redirect("/dashboard/mpk");
  }

  const { id } = await params;
  const item = await getDocumentationItemById(id);
  if (!item) {
    notFound();
  }

  return <DokumentasiFormPage mode="edit" initialItem={item} />;
}
