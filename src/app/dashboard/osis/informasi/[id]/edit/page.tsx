import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listInformationPosts } from "@/lib/content-store";
import { InformasiFormPage } from "@/components/dashboard/InformasiFormPage";

export const dynamic = "force-dynamic";

export default async function EditInformasiOsisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=OSIS");
  if (session.user.role !== "OSIS") redirect("/dashboard/mpk");

  const { id } = await params;
  const { items } = await listInformationPosts("OSIS");
  const target = items.find((p) => p.id === id);
  if (!target) notFound();

  return <InformasiFormPage role="OSIS" mode="edit" initialPost={target} />;
}
