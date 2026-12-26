import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { estimateWorkload } from "@/lib/estimate";
import { createScenarioSchema } from "@/lib/validation";
import { withDatabaseRetry } from "@/lib/db-operation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") ?? 50);
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100) {
    return NextResponse.json({ error: "limit must be an integer from 1 to 100." }, { status: 400 });
  }
  try {
    const scenarios = await withDatabaseRetry(() => prisma.scenario.findMany({ orderBy: { updatedAt: "desc" }, take: requestedLimit }));
    return NextResponse.json({ scenarios });
  } catch {
    return NextResponse.json({ error: "Unable to retrieve scenarios." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = createScenarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid scenario.", details: parsed.error.flatten() }, { status: 400 });
  }
  const workload = parsed.data.workload;
  try {
    const scenario = await withDatabaseRetry(() => prisma.scenario.create({ data: {
      name: parsed.data.name ?? workload.applicationName,
      applicationName: workload.applicationName,
      workload: workload as unknown as Prisma.InputJsonValue,
      results: estimateWorkload(workload) as unknown as Prisma.InputJsonValue,
    } }));
    return NextResponse.json({ scenario }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save scenario." }, { status: 503 });
  }
}
