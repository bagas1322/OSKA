import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrgStructure } from "@/lib/org-store";
import type { OrgRole } from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedOrg = searchParams.get("org");

  let targetOrg: OrgRole;
  if (requestedOrg === "OSIS" || requestedOrg === "MPK") {
    targetOrg = requestedOrg;
  } else {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Parameter org diperlukan." }, { status: 400 });
    }
    targetOrg = session.user.role;
  }

  const data = await getOrgStructure(targetOrg);
  return NextResponse.json(data);
}
