import { NextRequest, NextResponse } from "next/server";
import { createDemoSessionToken, DEMO_SESSION_COOKIE, DEMO_SESSION_TTL_SECONDS, safeCredentialMatch } from "@/lib/demo-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const username = process.env.DEMO_LOGIN_USERNAME;
  const password = process.env.DEMO_LOGIN_PASSWORD;
  const sessionSecret = process.env.DEMO_SESSION_SECRET;
  if (!username || !password || !sessionSecret || sessionSecret.length < 32) {
    return NextResponse.json({ error: "Demo login is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || !("username" in body) || !("password" in body) || typeof body.username !== "string" || typeof body.password !== "string" || body.username.length > 160 || body.password.length > 512) {
    return NextResponse.json({ error: "Enter a valid username and password." }, { status: 400 });
  }

  const [usernameMatches, passwordMatches] = await Promise.all([
    safeCredentialMatch(body.username, username),
    safeCredentialMatch(body.password, password),
  ]);
  if (!usernameMatches || !passwordMatches) {
    return NextResponse.json({ error: "The username or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_SESSION_COOKIE, await createDemoSessionToken(), {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: DEMO_SESSION_TTL_SECONDS,
  });
  return response;
}
