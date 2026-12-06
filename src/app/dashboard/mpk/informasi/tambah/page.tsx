import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { InformasiFormPage } from "@/components/dashboard/InformasiFormPage";

export default async function TambahInformasiMpkPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?role=MPK");
  if (session.user.role !== "MPK") redirect("/dashboard/osis");

  return <InformasiFormPage role="MPK" mode="create" />;
}
