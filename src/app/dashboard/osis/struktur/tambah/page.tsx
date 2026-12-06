import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { StrukturFormPage } from "@/components/dashboard/StrukturFormPage";

export default async function TambahStrukturOsisPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?role=OSIS");
  if (session.user.role !== "OSIS") redirect("/dashboard/mpk");

  return <StrukturFormPage role="OSIS" mode="create" />;
}
