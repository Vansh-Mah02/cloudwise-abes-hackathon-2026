"use client";

import { useEffect, useState } from "react";
import { BadgeIndianRupee, CircleHelp, Database, HardDrive, Network, Server } from "lucide-react";
import { ABES_RATES, INSTANCE_CAPACITY } from "@/lib/config";
import { CostChartPlaceholder } from "@/components/chart-placeholders";
import { EmptyState, PageHeading, Panel } from "@/components/ui";
import { ScenarioPicker, LoadState } from "@/components/scenario-picker";
import { useScenarios } from "@/lib/use-scenarios";
import { formatRupees } from "@/lib/client-types";

const rateRows = [
  ["IaaS Small", `₹${ABES_RATES.iaasSmallPerHour} / hour`, `${INSTANCE_CAPACITY.small} req/s capacity`], ["IaaS Medium", `₹${ABES_RATES.iaasMediumPerHour} / hour`, `${INSTANCE_CAPACITY.medium} req/s capacity`], ["IaaS Large", `₹${ABES_RATES.iaasLargePerHour} / hour`, `${INSTANCE_CAPACITY.large} req/s capacity`], ["Reserved IaaS", `${ABES_RATES.reservedIaasDiscount * 100}% discount`, "Applied to IaaS compute"], ["PaaS instance", `₹${ABES_RATES.paasPerHour} / hour`, `${INSTANCE_CAPACITY.paas} req/s capacity`], ["SaaS", `₹${ABES_RATES.saasPerUserPerMonth} / user / month`, "Per active user"], ["On-premise", `₹${ABES_RATES.onPremiseHardwarePer36Months.toLocaleString("en-IN")} / 36 months + ₹${ABES_RATES.onPremiseMonthlyOperations.toLocaleString("en-IN")} / month`, "Hardware + monthly operations"], ["Storage", `₹${ABES_RATES.storagePerGbPerMonth} / GB / month`, "Monthly capacity"], ["Data transfer", `₹${ABES_RATES.transferPerGb} / GB`, "Outbound transfer"],
];

export default function CostsPage() {
  const { scenarios, loading, error } = useScenarios();
  const [selectedId, setSelectedId] = useState("");
  useEffect(() => { if (!selectedId && scenarios[0]) setSelectedId(scenarios[0].id); }, [selectedId, scenarios]);
  const selected = scenarios.find((item) => item.id === selectedId);
  const costs = selected?.results.costs ?? [];
  return <>
    <PageHeading eyebrow="Pricing & sizing" title="Cost comparison" description="Compare infrastructure options using the ABES fictional rate card." actions={<span className="rounded-full border border-[#ece9ff] bg-[#f8f7ff] px-3 py-1.5 text-[9px] font-semibold text-[#7167d7]">30-day month · 720 hours</span>} />
    <Panel title="Estimate source" subtitle="Results are loaded from a scenario stored in Neon."><ScenarioPicker scenarios={scenarios} value={selectedId} onChange={setSelectedId} /><div className="mt-3"><LoadState loading={loading} error={error} empty={!loading && !error && scenarios.length === 0 ? "No saved scenarios yet. Estimate and save a workload first." : undefined} /></div></Panel>
    <div className="mb-5 mt-4 grid gap-3 sm:grid-cols-3"><MiniStat icon={Server} label="Compute" detail="Sized from peak requests" /><MiniStat icon={HardDrive} label="Storage" detail={`₹${ABES_RATES.storagePerGbPerMonth} / GB / month`} /><MiniStat icon={Network} label="Data transfer" detail={`₹${ABES_RATES.transferPerGb} / GB outbound`} /></div>
    <div className="grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <Panel title="Cost by deployment option" subtitle={selected ? `${selected.name} · ${selected.applicationName}` : "Compute, storage, transfer, and total by option"}>
        {costs.length ? <div className="overflow-x-auto"><table className="w-full min-w-[580px] border-collapse text-left"><thead><tr className="border-b border-[#edf0f5] text-[9px] font-bold uppercase tracking-[.1em] text-[#9aa3b4]"><th className="pb-3 pr-3">Option</th><th className="pb-3 pr-3">Compute</th><th className="pb-3 pr-3">Storage</th><th className="pb-3 pr-3">Transfer</th><th className="pb-3">Total</th></tr></thead><tbody>{costs.map((row) => <tr key={row.id} className="border-b border-[#f0f2f6] last:border-0"><td className="py-3 pr-3"><div className="text-[10px] font-bold text-[#46526c]">{row.model}</div><div className="mt-1 text-[8px] text-[#9aa3b4]">{row.sizing}</div></td><td className="py-3 pr-3 text-[9px] text-[#71809a]">{formatRupees(row.compute)}</td><td className="py-3 pr-3 text-[9px] text-[#71809a]">{formatRupees(row.storage)}</td><td className="py-3 pr-3 text-[9px] text-[#71809a]">{formatRupees(row.transfer)}</td><td className="py-3 text-[10px] font-bold text-[#313d5a]">{formatRupees(row.total)}</td></tr>)}</tbody></table></div> : <EmptyState title="No workload estimate yet" description="Configure a workload and save it to see costs calculated from the ABES rate card." cta="Configure workload" href="/workload" />}
      </Panel>
      <Panel title="Comparison chart" subtitle="Monthly totals across each service option"><CostChartPlaceholder data={costs.map((row) => ({ model: row.model.replace(" IaaS", ""), total: row.total }))} /></Panel>
    </div>
    <div className="mt-4"><Panel title="ABES rate card" subtitle="Prices and capacities are sourced from the project brief. No additional prices are included." action={<span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f5fa] px-2.5 py-1.5 text-[9px] font-semibold text-[#69758d]"><BadgeIndianRupee size={12} /> Fixed reference rates</span>}>
      <div className="overflow-x-auto"><table className="w-full min-w-[600px] border-collapse text-left"><thead><tr className="border-b border-[#edf0f5] text-[9px] font-bold uppercase tracking-[.1em] text-[#9aa3b4]"><th className="pb-3 pr-4">Service</th><th className="pb-3 pr-4">Rate</th><th className="pb-3">Sizing / billing note</th></tr></thead><tbody>{rateRows.map(([service, rate, note]) => <tr key={service} className="border-b border-[#f0f2f6] last:border-0"><td className="py-3 pr-4 text-[10px] font-semibold text-[#46526c]">{service}</td><td className="py-3 pr-4 text-[10px] font-bold text-[#313d5a]">{rate}</td><td className="py-3 text-[9px] text-[#8791a5]">{note}</td></tr>)}</tbody></table></div>
      <div className="mt-4 grid gap-3 rounded-xl border border-[#edf0f5] bg-[#fafbfe] p-3.5 text-[9px] leading-4 text-[#7d899f] sm:grid-cols-2"><p className="flex gap-2"><CircleHelp size={13} className="mt-0.5 shrink-0 text-[#8175e6]" /> Monthly compute uses {ABES_RATES.monthDays} days ({ABES_RATES.monthHours} hours). Partial capacity rounds up to whole instances.</p><p className="flex gap-2"><Database size={13} className="mt-0.5 shrink-0 text-[#8175e6]" /> Storage and transfer are separate line items. On-premise hardware is amortized over 36 months.</p></div>
    </Panel></div>
  </>;
}

function MiniStat({ icon: Icon, label, detail }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; detail: string }) { return <div className="flex items-center gap-3 rounded-2xl border border-[#e9edf4] bg-white p-4 soft-shadow"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2f0ff] text-[#7467e5]"><Icon size={16} /></span><span><span className="block text-[10px] font-bold text-[#47536e]">{label}</span><span className="mt-1 block text-[9px] text-[#8d97aa]">{detail}</span></span></div>; }
