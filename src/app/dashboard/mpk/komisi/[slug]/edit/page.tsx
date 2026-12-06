import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDivisionBySlug } from "@/lib/division-store";
import { DivisionFormPage } from "@/components/dashboard/DivisionFormPage";

export const dynamic = "force-dynamic";

export default async function EditKomisiMpkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=MPK");
  if (session.user.role !== "MPK") redirect("/dashboard/osis");

  const { slug } = await params;
  const division = await getDivisionBySlug("MPK", slug);
  if (!division) notFound();

  return <DivisionFormPage role="MPK" division={division} />;
}
