import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrgStructure } from "@/lib/org-store";
import { StrukturFormPage } from "@/components/dashboard/StrukturFormPage";

export const dynamic = "force-dynamic";

export default async function EditStrukturMpkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=MPK");
  if (session.user.role !== "MPK") redirect("/dashboard/osis");

  const { id } = await params;
  const { members } = await getOrgStructure("MPK");
  const target = members.find((m) => m.id === id);
  if (!target) notFound();

  return <StrukturFormPage role="MPK" mode="edit" initialMember={target} />;
}
