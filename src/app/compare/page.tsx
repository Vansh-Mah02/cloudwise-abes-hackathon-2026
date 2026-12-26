"use client";

import { useEffect, useState } from "react";
import { GitCompareArrows, Scale, Workflow } from "lucide-react";
import { EmptyState, PageHeading, Panel } from "@/components/ui";
import { ScenarioPicker, LoadState } from "@/components/scenario-picker";
import { useScenarios } from "@/lib/use-scenarios";
import { formatRupees } from "@/lib/client-types";

export default function ComparePage() {
  const { scenarios, loading, error } = useScenarios();
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  useEffect(() => { if (!firstId && scenarios[0]) setFirstId(scenarios[0].id); if (!secondId && scenarios[1]) setSecondId(scenarios[1].id); }, [firstId, secondId, scenarios]);
  const first = scenarios.find((item) => item.id === firstId);
  const second = scenarios.find((item) => item.id === secondId);
  const rows = first && second ? [
    ["Application", first.applicationName, second.applicationName],
    ["Expected users", first.workload.users.toLocaleString("en-IN"), second.workload.users.toLocaleString("en-IN")],
    ["Peak requests / second", String(first.results.summary.peakRequestsPerSecond), String(second.results.summary.peakRequestsPerSecond)],
    ["Service model", first.results.recommendations.service.selected, second.results.recommendations.service.selected],
    ["Deployment model", first.results.recommendations.deployment.selected, second.results.recommendations.deployment.selected],
    ["Lowest monthly estimate", formatRupees(first.results.summary.monthlyEstimatedCost), formatRupees(second.results.summary.monthlyEstimatedCost)],
    ["Lowest cost option", first.results.summary.lowestCostModel, second.results.summary.lowestCostModel],
    ["Peak instances", String(first.results.summary.peakInstancesRequired), String(second.results.summary.peakInstancesRequired)],
    ["Over-provisioning", `${first.results.elasticity.overProvisioningPercent}%`, `${second.results.elasticity.overProvisioningPercent}%`],
    ["Monthly dynamic savings", formatRupees(first.results.elasticity.moneySavedMonthlyEstimate), formatRupees(second.results.elasticity.moneySavedMonthlyEstimate)],
    ["SLA breach hours", String(first.results.elasticity.slaBreachHours), String(second.results.elasticity.slaBreachHours)],
  ] : [];
  return <>
    <PageHeading eyebrow="Decision workspace" title="Compare scenarios" description="Review workload, cloud model, cost, instance demand, and scaling efficiency side by side." />
    <div className="grid gap-4 xl:grid-cols-2"><Panel title="Scenario A" subtitle="Choose the first saved plan"><ScenarioPicker scenarios={scenarios} value={firstId} onChange={setFirstId} /></Panel><Panel title="Scenario B" subtitle="Choose the plan to compare"><ScenarioPicker scenarios={scenarios} value={secondId} onChange={setSecondId} /></Panel></div>
    <div className="mt-4"><LoadState loading={loading} error={error} empty={!loading && !error && scenarios.length < 2 ? "Save at least two scenarios to compare them." : undefined} /></div>
    {first && second && firstId !== secondId ? <div className="mt-4"><Panel title="Comparison matrix" subtitle={`${first.name} against ${second.name}`}><div className="overflow-x-auto"><table className="w-full min-w-[600px] border-collapse text-left"><thead><tr className="border-b border-[#edf0f5]"><th className="w-[32%] pb-3 text-[9px] font-bold uppercase tracking-[.1em] text-[#9aa3b4]">Attribute</th><th className="pb-3 text-[10px] font-bold text-[#5b6680]">{first.name}</th><th className="pb-3 text-[10px] font-bold text-[#5b6680]">{second.name}</th></tr></thead><tbody>{rows.map(([field, a, b]) => <tr key={field} className="border-b border-[#f0f2f6] last:border-0"><td className="py-3 text-[10px] font-semibold text-[#69758d]">{field}</td><td className="py-3 text-[10px] text-[#53617c]">{a}</td><td className="py-3 text-[10px] text-[#53617c]">{b}</td></tr>)}</tbody></table></div></Panel></div> : !loading && scenarios.length >= 2 && firstId === secondId ? <p className="mt-4 rounded-xl bg-[#faf7ec] px-4 py-3 text-[10px] text-[#8a7650]">Choose two different scenarios to compare.</p> : null}
    <div className="mt-4 grid gap-3 sm:grid-cols-3"><Quick icon={GitCompareArrows} label="Workload inputs" value="Side by side" /><Quick icon={Scale} label="Cost breakdown" value="Monthly totals" /><Quick icon={Workflow} label="Scaling efficiency" value="Instances & waste" /></div>
  </>;
}
function Quick({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string }) { return <div className="flex items-center gap-3 rounded-2xl border border-[#e9edf4] bg-white p-4"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1efff] text-[#7467e5]"><Icon size={16} /></span><span><span className="block text-[9px] text-[#8c97aa]">{label}</span><span className="mt-1 block text-[10px] font-bold text-[#495672]">{value}</span></span></div>; }
