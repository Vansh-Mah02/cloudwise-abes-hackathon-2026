import { NextResponse } from "next/server";
import { estimateWorkload } from "@/lib/estimate";
import { estimateRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = estimateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload.", details: parsed.error.flatten() }, { status: 400 });
  }
  return NextResponse.json(estimateWorkload(parsed.data.workload));
}
