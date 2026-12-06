import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrgStructure } from "@/lib/org-store";
import { StrukturFormPage } from "@/components/dashboard/StrukturFormPage";

export const dynamic = "force-dynamic";

export default async function EditStrukturOsisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=OSIS");
  if (session.user.role !== "OSIS") redirect("/dashboard/mpk");

  const { id } = await params;
  const { members } = await getOrgStructure("OSIS");
  const target = members.find((m) => m.id === id);
  if (!target) notFound();

  return <StrukturFormPage role="OSIS" mode="edit" initialMember={target} />;
}
