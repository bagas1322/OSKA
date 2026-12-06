import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDivisionBySlug } from "@/lib/division-store";
import { DivisionFormPage } from "@/components/dashboard/DivisionFormPage";

export const dynamic = "force-dynamic";

export default async function EditDepartemenOsisPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?role=OSIS");
  if (session.user.role !== "OSIS") redirect("/dashboard/mpk");

  const { slug } = await params;
  const division = await getDivisionBySlug("OSIS", slug);
  if (!division) notFound();

  return <DivisionFormPage role="OSIS" division={division} />;
}
