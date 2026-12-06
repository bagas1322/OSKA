import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import type { OrgRole } from "@/lib/data";

export const metadata: Metadata = {
  title: "Login Pengurus | OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
  description: "Halaman masuk khusus pengurus OSIS dan MPK SMK Negeri 1 Ciomas Kabinet Aetheria.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const session = await auth();
  if (session?.user?.role === "OSIS") {
    redirect("/dashboard/osis");
  }
  if (session?.user?.role === "MPK") {
    redirect("/dashboard/mpk");
  }

  const params = await searchParams;
  const initialRole: OrgRole = params.role === "MPK" ? "MPK" : "OSIS";

  return <LoginForm initialRole={initialRole} />;
}
