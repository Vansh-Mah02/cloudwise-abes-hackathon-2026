import test from "node:test";
import assert from "node:assert/strict";
import { estimateWorkload } from "@/lib/estimate";
import { workloadSchema } from "@/lib/validation";

function workload(overrides: Partial<Parameters<typeof estimateWorkload>[0]> = {}) {
  return {
    applicationName: "Test workload",
    users: 100,
    hourlyTraffic: Array(24).fill(0),
    storageGb: 25,
    transferGb: 12,
    osControlRequired: false,
    dataMustStayOnCampus: false,
    ...overrides,
  };
}

test("ABES rate card costs stay separate and apply the 40% reserved discount", () => {
  const result = estimateWorkload(workload());
  const onDemand = result.costs.find((item) => item.id === "iaas-on-demand")!;
  const reserved = result.costs.find((item) => item.id === "iaas-reserved")!;
  assert.equal(onDemand.compute, 2880);
  assert.equal(onDemand.storage, 50);
  assert.equal(onDemand.transfer, 60);
  assert.equal(onDemand.total, 2990);
  assert.equal(reserved.compute, 1728);
  assert.equal(reserved.total, 1838);
});

test("sizing uses the 70% utilization formula and keeps at least one instance", () => {
  const result = estimateWorkload(workload({ hourlyTraffic: [250, ...Array(23).fill(0)] }));
  assert.equal(result.summary.peakRequestsPerSecond, 250);
  assert.equal(result.summary.peakInstancesRequired, 1);
  assert.equal(result.elasticity.hourly[0].requiredInstances, Math.ceil(250 / (result.elasticity.capacityPerInstance * 0.7)));
});

test("IaaS is selected when operating system control is required", () => {
  const result = estimateWorkload(workload({ osControlRequired: true, dataMustStayOnCampus: true }));
  assert.equal(result.recommendations.service.selected, "IaaS");
  assert.equal(result.recommendations.deployment.selected, "Private");
});

test("scale-up delay reports the first hour that demand exceeds available capacity", () => {
  const traffic = Array(24).fill(0);
  traffic[18] = 2500;
  const result = estimateWorkload(workload({ hourlyTraffic: traffic }));
  assert.equal(result.elasticity.slaBreachHours, 1);
  assert.ok(result.elasticity.fixedInstances > 1);
  assert.ok(result.elasticity.moneySavedMonthlyEstimate > 0);
});

test("workload validation requires exactly 24 finite non-negative hourly values", () => {
  assert.equal(workloadSchema.safeParse(workload()).success, true);
  assert.equal(workloadSchema.safeParse(workload({ hourlyTraffic: Array(23).fill(0) })).success, false);
  assert.equal(workloadSchema.safeParse(workload({ hourlyTraffic: [NaN, ...Array(23).fill(0)] })).success, false);
});
