import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

// Use the edge-safe config (no bcrypt, no Prisma) for middleware.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isAuthed = !!req.auth;

  const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isLogin = nextUrl.pathname === "/login";
  const isPublic = isAuthRoute || isLogin;

  if (!isAuthed && !isPublic) {
    const url = new URL("/login", nextUrl.origin);
    return NextResponse.redirect(url);
  }
  if (isAuthed && isLogin) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
