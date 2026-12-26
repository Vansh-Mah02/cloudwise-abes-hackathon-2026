"use client";

import { useEffect, useState } from "react";
import { Activity, Clock3, Gauge, Layers3, Plus, ShieldAlert, TrendingUp, Zap } from "lucide-react";
import { ELASTICITY_DEFAULTS } from "@/lib/config";
import { InstanceChartPlaceholder } from "@/components/chart-placeholders";
import { PageHeading, Panel } from "@/components/ui";
import { ScenarioPicker, LoadState } from "@/components/scenario-picker";
import { useScenarios } from "@/lib/use-scenarios";
import { formatRupees } from "@/lib/client-types";

export default function ElasticityPage() {
  const { scenarios, loading, error } = useScenarios();
  const [selectedId, setSelectedId] = useState("");
  const [mode, setMode] = useState<"dynamic" | "fixed">("dynamic");
  useEffect(() => { if (!selectedId && scenarios[0]) setSelectedId(scenarios[0].id); }, [selectedId, scenarios]);
  const selected = scenarios.find((item) => item.id === selectedId);
  const simulation = selected?.results.elasticity;
  const chartData = simulation?.hourly.map((item) => ({ hour: item.hour, requiredInstances: item.requiredInstances, fixedInstances: simulation.fixedInstances })) ?? [];
  return <>
    <PageHeading eyebrow="Capacity planning" title="Elasticity simulator" description="Compare dynamic and fixed capacity from the hourly workload profile saved with a scenario." actions={<div className="flex rounded-xl border border-[#e8ebf2] bg-white p-1">{(["dynamic", "fixed"] as const).map((item) => <button key={item} onClick={() => setMode(item)} className={`rounded-lg px-3 py-2 text-[10px] font-semibold capitalize transition ${mode === item ? "bg-[#f0efff] text-[#6e61df]" : "text-[#8791a5] hover:text-[#4d5a74]"}`}>{item} provisioning</button>)}</div>} />
    <Panel title="Simulation source" subtitle="Select a saved workload to load its 24-hour elasticity calculation."><ScenarioPicker scenarios={scenarios} value={selectedId} onChange={setSelectedId} /><div className="mt-3"><LoadState loading={loading} error={error} empty={!loading && !error && scenarios.length === 0 ? "No saved scenarios yet. Estimate and save a workload first." : undefined} /></div></Panel>
    <div className="mb-5 mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Stat icon={Layers3} label="Peak instances" value={simulation ? String(simulation.fixedInstances) : "—"} helper={simulation?.capacityModel ?? "From saved hourly traffic"} /><Stat icon={TrendingUp} label="Over-provisioning" value={simulation ? `${simulation.overProvisioningPercent}%` : "—"} helper="Unused fixed instance-hours" /><Stat icon={Zap} label="Potential monthly savings" value={formatRupees(simulation?.moneySavedMonthlyEstimate)} helper="Dynamic vs fixed · 30-day profile" /><Stat icon={ShieldAlert} label="SLA breach hours" value={simulation ? String(simulation.slaBreachHours) : "—"} helper="Scale-up delay impact" /></div>
    <div className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
      <Panel title="Instance requirement" subtitle={selected ? `${selected.name} · ${selected.applicationName}` : "Hourly demand against capacity provisioned"} action={<span className={`rounded-lg px-2.5 py-1.5 text-[9px] font-semibold ${mode === "dynamic" ? "bg-[#f1efff] text-[#7366df]" : "bg-[#edf4ff] text-[#4d80e6]"}`}>{mode === "dynamic" ? "Dynamic" : "Fixed"} view</span>}><InstanceChartPlaceholder data={chartData} mode={mode} />{simulation && <div className="mt-2 flex flex-wrap gap-3 text-[9px] text-[#8792a6]"><span>Dynamic instances follow the hourly formula.</span><span>Fixed provisioning holds {simulation.fixedInstances} instance(s) all day.</span></div>}</Panel>
      <Panel title="Simulation parameters" subtitle="System defaults from the CloudWise configuration">
        <div className="space-y-2.5"><Param icon={Gauge} label="Target utilization" value={`${Math.round((simulation?.targetUtilization ?? ELASTICITY_DEFAULTS.targetUtilization) * 100)}%`} /><Param icon={Plus} label="Minimum instances" value={String(simulation?.minimumInstances ?? ELASTICITY_DEFAULTS.minimumInstances)} /><Param icon={Clock3} label="Scale-up delay" value={`${simulation?.scaleUpDelayHours ?? ELASTICITY_DEFAULTS.scaleUpDelayHours} hour`} /></div>
        <div className="mt-5 rounded-xl border border-[#e7e5fb] bg-[#faf9ff] p-3.5"><div className="mb-1.5 text-[9px] font-bold uppercase tracking-[.1em] text-[#8077cf]">Sizing formula</div><p className="font-mono text-[11px] font-semibold text-[#56527e]">ceil(requests/s ÷ (capacity × {ELASTICITY_DEFAULTS.targetUtilization.toFixed(2)}))</p><p className="mt-2 text-[9px] leading-4 text-[#8a88a9]">{simulation ? `Capacity baseline: ${simulation.capacityPerInstance} req/s per ${simulation.capacityModel} instance.` : "Choose a saved scenario to see the active capacity baseline."}</p></div>
      </Panel>
    </div>
    <div className="mt-4 grid gap-4 xl:grid-cols-2"><Panel title="Dynamic provisioning" subtitle="Required capacity changes with hourly demand"><ComparisonSummary labels={[["Daily dynamic compute", simulation ? formatRupees(simulation.hourly.reduce((sum, item) => sum + item.requiredInstances, 0) * simulation.hourlyComputeRate) : "—"], ["Scale-up delay", `${simulation?.scaleUpDelayHours ?? ELASTICITY_DEFAULTS.scaleUpDelayHours} hour`], ["SLA breach hours", simulation ? String(simulation.slaBreachHours) : "—"]]} /></Panel><Panel title="Fixed provisioning" subtitle="Peak capacity stays provisioned through all 24 hours"><ComparisonSummary labels={[["Instances held", simulation ? String(simulation.fixedInstances) : "—"], ["Unused capacity", simulation ? `${simulation.overProvisioningPercent}%` : "—"], ["Monthly savings with dynamic", formatRupees(simulation?.moneySavedMonthlyEstimate)]]} /></Panel></div>
  </>;
}

function Stat({ icon: Icon, label, value, helper }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string; helper: string }) { return <div className="rounded-2xl border border-[#e9edf4] bg-white p-4 soft-shadow"><div className="flex items-center justify-between"><span className="text-[10px] font-semibold text-[#7e899f]">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f2f0ff] text-[#7669e5]"><Icon size={15} /></span></div><div className="mt-2 text-[25px] font-bold tracking-tight text-[#293450]">{value}</div><div className="mt-1 text-[9px] text-[#9aa4b5]">{helper}</div></div>; }
function Param({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string }) { return <div className="flex items-center gap-3 rounded-xl border border-[#edf0f5] p-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f4f5fa] text-[#6f7a93]"><Icon size={14} /></span><span className="flex-1 text-[10px] font-semibold text-[#66728a]">{label}</span><span className="text-[11px] font-bold text-[#37435e]">{value}</span></div>; }
function ComparisonSummary({ labels }: { labels: [string, string][] }) { return <div className="space-y-2">{labels.map(([label, value]) => <div key={label} className="flex items-center justify-between rounded-lg bg-[#fafbfe] px-3 py-2.5"><span className="text-[9px] text-[#8490a4]">{label}</span><span className="text-[10px] font-semibold text-[#65718a]">{value}</span></div>)}</div>; }
