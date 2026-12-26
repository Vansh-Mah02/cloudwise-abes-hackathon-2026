import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const rollNumber = process.env.ROLL_NUMBER || null;
  const commitHash = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || null;
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      rollNumber,
      problemNumber: 2,
      commitHash,
    });
  } catch {
    return NextResponse.json({
      status: "error",
      database: "unavailable",
      rollNumber,
      problemNumber: 2,
      commitHash,
    }, { status: 503 });
  }
}
