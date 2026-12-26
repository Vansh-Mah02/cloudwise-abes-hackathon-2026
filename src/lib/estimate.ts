import { ABES_RATES, ELASTICITY_DEFAULTS, INSTANCE_CAPACITY, TRAFFIC_HOURS } from "@/lib/config";

export type WorkloadInput = {
  applicationName: string;
  users: number;
  hourlyTraffic: number[];
  storageGb: number;
  transferGb: number;
  osControlRequired: boolean;
  dataMustStayOnCampus: boolean;
};

const iaasTiers = [
  { key: "small", label: "Small", capacity: INSTANCE_CAPACITY.small, rate: ABES_RATES.iaasSmallPerHour },
  { key: "medium", label: "Medium", capacity: INSTANCE_CAPACITY.medium, rate: ABES_RATES.iaasMediumPerHour },
  { key: "large", label: "Large", capacity: INSTANCE_CAPACITY.large, rate: ABES_RATES.iaasLargePerHour },
] as const;

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const requiredInstances = (requests: number, capacity: number) => Math.max(ELASTICITY_DEFAULTS.minimumInstances, Math.ceil(requests / (capacity * ELASTICITY_DEFAULTS.targetUtilization)));

export function estimateWorkload(workload: WorkloadInput) {
  const peakRequestsPerSecond = Math.max(...workload.hourlyTraffic);
  const storageCost = roundMoney(workload.storageGb * ABES_RATES.storagePerGbPerMonth);
  const transferCost = roundMoney(workload.transferGb * ABES_RATES.transferPerGb);

  const sizedIaasTiers = iaasTiers.map((tier) => {
    const instances = requiredInstances(peakRequestsPerSecond, tier.capacity);
    return { ...tier, instances, compute: roundMoney(instances * tier.rate * ABES_RATES.monthHours) };
  });
  const chosenIaas = [...sizedIaasTiers].sort((a, b) => a.compute - b.compute || a.key.localeCompare(b.key))[0];
  const paasInstances = requiredInstances(peakRequestsPerSecond, INSTANCE_CAPACITY.paas);
  const paasCompute = roundMoney(paasInstances * ABES_RATES.paasPerHour * ABES_RATES.monthHours);
  const saasCompute = roundMoney(workload.users * ABES_RATES.saasPerUserPerMonth);
  const onPremiseCompute = roundMoney(ABES_RATES.onPremiseHardwarePer36Months / 36 + ABES_RATES.onPremiseMonthlyOperations);

  const costs = [
    { id: "iaas-on-demand", model: "On-demand IaaS", compute: chosenIaas.compute, storage: storageCost, transfer: transferCost, total: roundMoney(chosenIaas.compute + storageCost + transferCost), sizing: `${chosenIaas.instances} × ${chosenIaas.label} instance(s)` },
    { id: "iaas-reserved", model: "Reserved IaaS", compute: roundMoney(chosenIaas.compute * (1 - ABES_RATES.reservedIaasDiscount)), storage: storageCost, transfer: transferCost, total: roundMoney(chosenIaas.compute * (1 - ABES_RATES.reservedIaasDiscount) + storageCost + transferCost), sizing: `${chosenIaas.instances} × ${chosenIaas.label} · 40% compute discount` },
    { id: "paas", model: "PaaS", compute: paasCompute, storage: storageCost, transfer: transferCost, total: roundMoney(paasCompute + storageCost + transferCost), sizing: `${paasInstances} × PaaS instance(s)` },
    { id: "saas", model: "SaaS", compute: saasCompute, storage: storageCost, transfer: transferCost, total: roundMoney(saasCompute + storageCost + transferCost), sizing: `${workload.users} user(s) × ₹150 / month` },
    { id: "on-premise", model: "On-premise", compute: onPremiseCompute, storage: storageCost, transfer: transferCost, total: roundMoney(onPremiseCompute + storageCost + transferCost), sizing: "Hardware amortized over 36 months + monthly operations" },
  ];

  const iaasCost = costs.find((item) => item.id === "iaas-on-demand")!.total;
  const paasCost = costs.find((item) => item.id === "paas")!.total;
  const saasCost = costs.find((item) => item.id === "saas")!.total;
  const recommendedService = workload.osControlRequired
    ? "IaaS"
    : [
        { model: "IaaS", total: iaasCost },
        { model: "PaaS", total: paasCost },
        { model: "SaaS", total: saasCost },
      ].sort((a, b) => a.total - b.total || a.model.localeCompare(b.model))[0].model;
  const recommendedDeployment = workload.dataMustStayOnCampus ? "Private" : "Public";
  const serviceReasons = workload.osControlRequired
    ? ["OS-level control is required, so infrastructure-level access is needed.", "The cost comparison sizes IaaS using the peak request rate and 70% utilization target."]
    : ["OS-level control is not required.", `${recommendedService} has the lowest monthly rate-card estimate among IaaS, PaaS, and SaaS for the supplied workload.`];
  const deploymentReasons = workload.dataMustStayOnCampus
    ? ["The workload requires data to remain on campus.", "A private deployment is the direct fit for this stated constraint."]
    : ["No campus-only data requirement was selected.", "A public deployment is the default rule-based fit for the supplied constraints."];

  const elasticityCapacity = recommendedService === "PaaS" ? INSTANCE_CAPACITY.paas : chosenIaas.capacity;
  const elasticityCapacityName = recommendedService === "PaaS" ? "PaaS" : `IaaS ${chosenIaas.label}`;
  const hourly = workload.hourlyTraffic.map((requestsPerSecond, index) => ({
    hour: TRAFFIC_HOURS[index],
    requestsPerSecond,
    requiredInstances: requiredInstances(requestsPerSecond, elasticityCapacity),
  }));
  const fixedInstances = Math.max(ELASTICITY_DEFAULTS.minimumInstances, ...hourly.map((item) => item.requiredInstances));
  let activeInstances: number = ELASTICITY_DEFAULTS.minimumInstances;
  let slaBreachHours = 0;
  const dynamic = hourly.map((item) => {
    const activeBeforeScale = activeInstances;
    if (item.requiredInstances > activeInstances) {
      if (item.requestsPerSecond > activeInstances * elasticityCapacity * ELASTICITY_DEFAULTS.targetUtilization) {
        slaBreachHours += ELASTICITY_DEFAULTS.scaleUpDelayHours;
      }
      activeInstances = item.requiredInstances;
    } else {
      activeInstances = item.requiredInstances;
    }
    return { ...item, activeBeforeScale, activeAfterScale: activeInstances };
  });
  const instanceHourlyRate = recommendedService === "PaaS" ? ABES_RATES.paasPerHour : chosenIaas.rate;
  const dailyDynamicCompute = dynamic.reduce((sum, item) => sum + item.requiredInstances * instanceHourlyRate, 0);
  const dailyFixedCompute = fixedInstances * instanceHourlyRate * dynamic.length;
  const wastedInstanceHours = dynamic.reduce((sum, item) => sum + Math.max(0, fixedInstances - item.requiredInstances), 0);
  const fixedInstanceHours = fixedInstances * dynamic.length;
  const overProvisioningPercent = fixedInstanceHours === 0 ? 0 : roundMoney((wastedInstanceHours / fixedInstanceHours) * 100);
  const dailySavings = roundMoney(Math.max(0, dailyFixedCompute - dailyDynamicCompute));

  return {
    workload: {
      applicationName: workload.applicationName,
      users: workload.users,
      hourlyTraffic: workload.hourlyTraffic,
      storageGb: workload.storageGb,
      transferGb: workload.transferGb,
      osControlRequired: workload.osControlRequired,
      dataMustStayOnCampus: workload.dataMustStayOnCampus,
    },
    summary: {
      peakRequestsPerSecond,
      peakInstancesRequired: fixedInstances,
      monthlyEstimatedCost: Math.min(...costs.map((item) => item.total)),
      lowestCostModel: costs.reduce((best, item) => item.total < best.total ? item : best).model,
    },
    recommendations: {
      service: {
        selected: recommendedService,
        reasons: serviceReasons,
        alternatives: [
          { model: "IaaS", advantages: ["OS-level control", "Flexible infrastructure configuration"], disadvantages: ["More infrastructure management", "Capacity needs explicit sizing"] },
          { model: "PaaS", advantages: ["Managed application platform", "Capacity can be sized from request demand"], disadvantages: ["Less OS-level control", "Platform constraints may apply"] },
          { model: "SaaS", advantages: ["Complete application service", "Per-user rate is explicit"], disadvantages: ["Less application and runtime control", "Per-user cost grows with user count"] },
        ],
      },
      deployment: {
        selected: recommendedDeployment,
        reasons: deploymentReasons,
        alternatives: [
          { model: "Public", advantages: ["Shared provider infrastructure", "Public cloud option in the rate card"], disadvantages: ["Data resides outside campus"] },
          { model: "Private", advantages: ["Dedicated organizational infrastructure", "Fits campus-only data constraints"], disadvantages: ["Infrastructure is dedicated to one organization"] },
          { model: "Hybrid", advantages: ["Can combine private and public infrastructure", "Can separate workloads by constraint"], disadvantages: ["Requires coordination across environments"] },
          { model: "Community", advantages: ["Can be shared by organizations with common needs"], disadvantages: ["Requires a defined shared community"] },
        ],
      },
    },
    costs,
    elasticity: {
      targetUtilization: ELASTICITY_DEFAULTS.targetUtilization,
      minimumInstances: ELASTICITY_DEFAULTS.minimumInstances,
      scaleUpDelayHours: ELASTICITY_DEFAULTS.scaleUpDelayHours,
      capacityModel: elasticityCapacityName,
      capacityPerInstance: elasticityCapacity,
      hourlyComputeRate: instanceHourlyRate,
      hourly: dynamic,
      fixedInstances,
      overProvisioningPercent,
      moneySavedDaily: dailySavings,
      moneySavedMonthlyEstimate: roundMoney(dailySavings * ABES_RATES.monthDays),
      slaBreachHours,
    },
    assumptions: [
      `A 30-day month contains ${ABES_RATES.monthHours} compute hours.`,
      "Required instances are ceil(requests per second / (capacity × 0.70)), with a minimum of one instance.",
      "Each IaaS tier is sized independently; the lowest on-demand compute cost is used for the on-demand and reserved IaaS comparisons.",
      "Storage and transfer rates are applied to every comparison option as separate line items.",
      "The on-premise hardware cost is amortized evenly across 36 months, then monthly operations cost is added.",
      "Elasticity uses recommended PaaS instance capacity for a PaaS recommendation; otherwise it uses the selected least-cost IaaS tier as the instance baseline.",
      "Elasticity savings annualize the supplied 24-hour traffic profile to 30 identical days; scale-up delay breach is counted when an hourly increase exceeds available capacity before the one-hour delay.",
    ],
  };
}
