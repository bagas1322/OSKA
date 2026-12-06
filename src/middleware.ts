import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  if (pathname.startsWith("/dashboard/osis")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login?role=OSIS", req.url));
    }
    if (user.role !== "OSIS") {
      return NextResponse.redirect(new URL("/dashboard/mpk", req.url));
    }
  }

  if (pathname.startsWith("/dashboard/mpk")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login?role=MPK", req.url));
    }
    if (user.role !== "MPK") {
      return NextResponse.redirect(new URL("/dashboard/osis", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
