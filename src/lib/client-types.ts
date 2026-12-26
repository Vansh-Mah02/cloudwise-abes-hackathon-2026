import type { estimateWorkload, WorkloadInput } from "@/lib/estimate";

export type EstimateResult = ReturnType<typeof estimateWorkload>;
export type SavedScenario = {
  id: string;
  name: string;
  applicationName: string;
  workload: WorkloadInput;
  results: EstimateResult;
  createdAt: string;
  updatedAt: string;
};

export function formatRupees(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "—" : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
