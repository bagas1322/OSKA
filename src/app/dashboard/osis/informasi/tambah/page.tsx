import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { InformasiFormPage } from "@/components/dashboard/InformasiFormPage";

export default async function TambahInformasiOsisPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?role=OSIS");
  if (session.user.role !== "OSIS") redirect("/dashboard/mpk");

  return <InformasiFormPage role="OSIS" mode="create" />;
}
