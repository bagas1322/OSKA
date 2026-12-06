import "next-auth";
import type { OrgRole } from "@/lib/data";

declare module "next-auth" {
  interface User {
    role?: OrgRole;
    division?: string;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: OrgRole;
      division?: string;
    };
  }
}
