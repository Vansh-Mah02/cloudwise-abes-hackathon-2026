import { NextRequest, NextResponse } from "next/server";
import { DEMO_SESSION_COOKIE, isValidDemoSession } from "@/lib/demo-auth";

const publicPaths = new Set(["/login", "/api/auth/login", "/api/auth/logout", "/api/health"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (publicPaths.has(pathname)) {
    if (pathname === "/login" && await isValidDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  const authenticated = await isValidDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
  if (authenticated) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
