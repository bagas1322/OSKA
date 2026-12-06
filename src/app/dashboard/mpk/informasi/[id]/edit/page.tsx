import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listInformationPosts } from "@/lib/content-store";
import { InformasiFormPage } from "@/components/dashboard/InformasiFormPage";

export const dynamic = "force-dynamic";

export default async function EditInformasiMpkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=MPK");
  if (session.user.role !== "MPK") redirect("/dashboard/osis");

  const { id } = await params;
  const { items } = await listInformationPosts("MPK");
  const target = items.find((p) => p.id === id);
  if (!target) notFound();

  return <InformasiFormPage role="MPK" mode="edit" initialPost={target} />;
}
