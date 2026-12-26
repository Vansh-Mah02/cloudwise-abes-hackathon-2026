"use client";

import { Activity, ArrowUpRight, Boxes, CircleDollarSign, Gauge, Zap } from "lucide-react";
import Link from "next/link";
import { CostChartPlaceholder, TrafficChartPlaceholder } from "@/components/chart-placeholders";
import { EmptyState, MetricCard, PageHeading, Panel, PrimaryLink, QuietLink } from "@/components/ui";
import { useScenarios } from "@/lib/use-scenarios";
import { formatDate, formatRupees } from "@/lib/client-types";
import { TRAFFIC_HOURS } from "@/lib/config";

export default function DashboardPage() {
  const { scenarios, loading, error } = useScenarios();
  const latest = scenarios[0];
  const trafficData = latest?.workload.hourlyTraffic.map((requestsPerSecond, index) => ({ hour: TRAFFIC_HOURS[index], requestsPerSecond })) ?? [];
  const costData = latest?.results.costs.map((row) => ({ model: row.model.replace(" IaaS", ""), total: row.total })) ?? [];
  const result = latest?.results;
  return <>
    <PageHeading eyebrow="Workspace overview" title="Good morning, CloudWise" description="Understand your workload, compare cloud options, and plan infrastructure that can keep up." actions={<><QuietLink href="/scenarios">View scenarios</QuietLink><PrimaryLink href="/workload">New workload</PrimaryLink></>} />
    {error && <p role="alert" className="mb-4 rounded-xl border border-[#f0dcdc] bg-[#fff7f7] px-4 py-3 text-[10px] text-[#a45a5a]">{error}</p>}
    <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Monthly estimated cost" value={formatRupees(result?.summary.monthlyEstimatedCost)} icon={CircleDollarSign} helper={latest ? `${latest.name} · lowest rate-card option` : loading ? "Loading saved scenarios…" : "Save an estimate to see monthly cost"} />
      <MetricCard label="Peak instances required" value={result ? String(result.summary.peakInstancesRequired) : "—"} icon={Boxes} tone="blue" helper={latest?.applicationName ?? "Based on a saved 24-hour workload"} />
      <MetricCard label="Potential cost savings" value={formatRupees(result?.elasticity.moneySavedMonthlyEstimate)} icon={Zap} tone="green" helper="Fixed vs dynamic provisioning · 30-day estimate" />
      <MetricCard label="Over-provisioning" value={result ? `${result.elasticity.overProvisioningPercent}%` : "—"} icon={Gauge} tone="orange" helper="Unused fixed capacity across 24 hours" />
    </div>
    <div className="mb-6 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
      <Panel title="Traffic & capacity" subtitle={latest ? `${latest.applicationName} · latest saved profile` : "24-hour request volume from your latest saved workload"} action={<span className="rounded-lg bg-[#f5f4ff] px-2.5 py-1.5 text-[9px] font-semibold text-[#776be1]">24 hours</span>}><TrafficChartPlaceholder data={trafficData} /></Panel>
      <Panel title="Monthly cost comparison" subtitle={latest ? latest.name : "Compare deployment models at a glance"}><CostChartPlaceholder data={costData} /></Panel>
    </div>
    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
      <Panel title="Recent scenarios" subtitle="Your latest saved workload plans" action={<Link href="/scenarios" className="text-[10px] font-semibold text-[#7266de] hover:text-[#5244cf]">All scenarios <ArrowUpRight size={12} className="ml-1 inline" /></Link>}>
        {loading ? <div className="py-8 text-center text-[10px] text-[#8b95a9]">Loading scenarios from Neon…</div> : scenarios.length ? <div className="space-y-2">{scenarios.slice(0, 4).map((scenario) => <Link key={scenario.id} href={`/scenario/${scenario.id}`} className="flex items-center gap-3 rounded-xl border border-[#edf0f5] px-3 py-3 transition hover:border-[#dcd9fb] hover:bg-[#fbfaff]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f1efff] text-[#7668e9]"><Activity size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-bold text-[#40506d]">{scenario.name}</span><span className="mt-1 block text-[9px] text-[#929caf]">{scenario.applicationName} · updated {formatDate(scenario.updatedAt)}</span></span><span className="text-[10px] font-bold text-[#4d5a75]">{formatRupees(scenario.results.summary.monthlyEstimatedCost)}</span><ArrowUpRight size={13} className="text-[#a5adbd]" /></Link>)}</div> : <EmptyState title="Your scenario list is ready" description="Estimate and save a workload to build a history of cloud plans here." cta="Configure workload" href="/workload" />}
      </Panel>
      <Panel title="Start with a goal" subtitle="A quick path into CloudWise">
        <div className="space-y-2.5">{[{ href: "/workload", icon: Activity, title: "Model your workload", body: "Describe traffic, storage, and constraints." }, { href: "/recommendations", icon: Zap, title: "Explore cloud fit", body: "Review recommendations from a saved estimate." }, { href: "/elasticity", icon: Gauge, title: "Plan for traffic spikes", body: "Review simulated instance needs." }].map(({ href, icon: Icon, title, body }) => <Link key={href} href={href} className="group flex items-center gap-3 rounded-xl border border-[#edf0f5] p-3 transition hover:border-[#dcd9fb] hover:bg-[#fbfaff]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f1efff] text-[#7668e9]"><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-bold text-[#34405d]">{title}</span><span className="mt-1 block text-[10px] text-[#8b95aa]">{body}</span></span><ArrowUpRight size={14} className="text-[#a7afbf] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#7668e9]" /></Link>)}</div>
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f8f9fc] px-3 py-2.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /><p className="text-[10px] text-[#8490a5]">Neon-backed scenarios · updated on demand</p></div>
      </Panel>
    </div>
  </>;
}
