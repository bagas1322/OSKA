import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { StrukturFormPage } from "@/components/dashboard/StrukturFormPage";

export default async function TambahStrukturMpkPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?role=MPK");
  if (session.user.role !== "MPK") redirect("/dashboard/osis");

  return <StrukturFormPage role="MPK" mode="create" />;
}
