import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { estimateWorkload } from "@/lib/estimate";
import { updateScenarioSchema } from "@/lib/validation";
import { withDatabaseRetry } from "@/lib/db-operation";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!id.trim()) return NextResponse.json({ error: "Scenario id is required." }, { status: 400 });
  try {
    const scenario = await withDatabaseRetry(() => prisma.scenario.findUnique({ where: { id } }));
    if (!scenario) return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    return NextResponse.json({ scenario });
  } catch {
    return NextResponse.json({ error: "Unable to retrieve scenario." }, { status: 503 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;
  if (!id.trim()) return NextResponse.json({ error: "Scenario id is required." }, { status: 400 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = updateScenarioSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update.", details: parsed.error.flatten() }, { status: 400 });
  try {
    const data: Prisma.ScenarioUpdateInput = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.workload !== undefined) {
      data.applicationName = parsed.data.workload.applicationName;
      data.workload = parsed.data.workload as unknown as Prisma.InputJsonValue;
      data.results = estimateWorkload(parsed.data.workload) as unknown as Prisma.InputJsonValue;
    }
    const scenario = await withDatabaseRetry(() => prisma.scenario.update({ where: { id }, data }));
    return NextResponse.json({ scenario });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to update scenario." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!id.trim()) return NextResponse.json({ error: "Scenario id is required." }, { status: 400 });
  try {
    await withDatabaseRetry(() => prisma.scenario.delete({ where: { id } }));
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Unable to delete scenario." }, { status: 503 });
  }
}
