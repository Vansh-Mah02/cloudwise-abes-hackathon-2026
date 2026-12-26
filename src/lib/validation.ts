import { z } from "zod";

export const workloadSchema = z.object({
  applicationName: z.string().trim().min(1).max(120),
  users: z.number().int().min(1).max(1_000_000_000),
  hourlyTraffic: z.array(z.number().finite().min(0).max(1_000_000_000)).length(24),
  storageGb: z.number().finite().min(0).max(1_000_000_000),
  transferGb: z.number().finite().min(0).max(1_000_000_000),
  osControlRequired: z.boolean(),
  dataMustStayOnCampus: z.boolean(),
}).strict();

export const estimateRequestSchema = z.object({ workload: workloadSchema }).strict();
export const createScenarioSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  workload: workloadSchema,
}).strict();
export const updateScenarioSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  workload: workloadSchema.optional(),
}).strict().refine((value) => value.name !== undefined || value.workload !== undefined, {
  message: "Provide a name or workload to update.",
});
