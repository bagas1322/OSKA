import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listDivisions } from "@/lib/division-store";
import type { OrgRole } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orgParam = searchParams.get("org");

  let targetOrg: OrgRole;
  if (orgParam === "OSIS" || orgParam === "MPK") {
    targetOrg = orgParam;
  } else {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Parameter org diperlukan." }, { status: 400 });
    }
    targetOrg = session.user.role;
  }

  const divisions = await listDivisions(targetOrg);
  return NextResponse.json({ divisions });
}
