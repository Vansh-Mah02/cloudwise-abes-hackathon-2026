export const ABES_RATES = {
  iaasSmallPerHour: 4,
  iaasMediumPerHour: 8,
  iaasLargePerHour: 16,
  reservedIaasDiscount: 0.4,
  paasPerHour: 6,
  saasPerUserPerMonth: 150,
  onPremiseHardwarePer36Months: 240_000,
  onPremiseMonthlyOperations: 3_000,
  storagePerGbPerMonth: 2,
  transferPerGb: 5,
  monthHours: 720,
  monthDays: 30,
} as const;

export const INSTANCE_CAPACITY = {
  small: 100,
  medium: 200,
  large: 400,
  paas: 150,
} as const;

export const ELASTICITY_DEFAULTS = {
  targetUtilization: 0.7,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
} as const;

export const TRAFFIC_HOURS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);
