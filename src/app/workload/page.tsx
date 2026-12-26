"use client";

import { useState } from "react";
import { ArrowRight, Check, Cloud, GraduationCap, ShoppingBag, Utensils, Video, Save, ExternalLink } from "lucide-react";
import { ELASTICITY_DEFAULTS, TRAFFIC_HOURS } from "@/lib/config";
import { PageHeading, Panel } from "@/components/ui";
import type { EstimateResult } from "@/lib/client-types";
import { formatRupees } from "@/lib/client-types";
import Link from "next/link";

const templateData = [
  { name: "College ERP", icon: GraduationCap, app: "College ERP", users: "1800", storage: "120", transfer: "80", traffic: [8,6,5,4,4,5,10,24,42,55,62,58,48,56,65,54,42,30,21,18,16,14,12,10] },
  { name: "Food delivery", icon: Utensils, app: "Campus food delivery", users: "4200", storage: "80", transfer: "450", traffic: [3,2,1,1,1,2,4,8,12,18,24,46,64,50,32,25,30,48,72,86,74,45,18,7] },
  { name: "E-commerce", icon: ShoppingBag, app: "Campus marketplace", users: "9000", storage: "350", transfer: "1200", traffic: [10,7,5,4,4,6,12,24,34,45,50,58,61,54,52,59,68,77,86,92,80,62,42,24] },
  { name: "Video streaming", icon: Video, app: "Campus video", users: "6500", storage: "1800", transfer: "9200", traffic: [9,6,4,3,3,5,8,14,18,20,24,28,30,33,38,45,56,70,88,100,94,76,52,28] },
];

export default function WorkloadPage() {
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [applicationName, setApplicationName] = useState("");
  const [users, setUsers] = useState("");
  const [storage, setStorage] = useState("");
  const [transfer, setTransfer] = useState("");
  const [traffic, setTraffic] = useState<string[]>(Array(24).fill(""));
  const [osControl, setOsControl] = useState(false);
  const [campusOnly, setCampusOnly] = useState(false);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedScenarioId, setSavedScenarioId] = useState("");
  const applyTemplate = (name: string) => {
    const chosen = templateData.find((item) => item.name === name);
    if (!chosen) return;
    setSelectedTemplate(name); setApplicationName(chosen.app); setUsers(chosen.users); setStorage(chosen.storage); setTransfer(chosen.transfer); setTraffic(chosen.traffic.map(String));
  };
  const runEstimate = async () => {
    setBusy(true); setError(""); setSavedScenarioId("");
    const payload = { applicationName: applicationName.trim(), users: Number(users), hourlyTraffic: traffic.map((item) => item === "" ? 0 : Number(item)), storageGb: Number(storage), transferGb: Number(transfer), osControlRequired: osControl, dataMustStayOnCampus: campusOnly };
    if (!payload.applicationName || !Number.isInteger(payload.users) || payload.users < 1 || payload.hourlyTraffic.length !== 24 || payload.hourlyTraffic.some((item) => !Number.isFinite(item) || item < 0) || !Number.isFinite(payload.storageGb) || payload.storageGb < 0 || !Number.isFinite(payload.transferGb) || payload.transferGb < 0) {
      setError("Add an application name, a positive user count, and valid non-negative storage, transfer, and traffic values."); setBusy(false); return;
    }
    try {
      const response = await fetch("/api/estimate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workload: payload }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Estimate failed.");
      setEstimate(data as EstimateResult);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Estimate failed."); }
    finally { setBusy(false); }
  };
  const saveScenario = async () => {
    if (!estimate) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/scenarios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: applicationName.trim(), workload: estimate.workload }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save scenario.");
      setSavedScenarioId(data.scenario.id);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save scenario."); }
    finally { setBusy(false); }
  };
  return <>
    <PageHeading eyebrow="Workload configuration" title="Tell us about your workload" description="Set the shape of your application so CloudWise can size capacity and compare deployment models." actions={<span className="rounded-full border border-[#e6e9f0] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#79849a]">Step 01 <span className="mx-1 text-[#c2c9d5]">/</span> 03</span>} />
    <Panel title="Start from a workload template" subtitle="Templates include illustrative, editable traffic values to help you get started.">
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{templateData.map(({ name, icon: Icon }) => <button key={name} type="button" onClick={() => applyTemplate(name)} className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${selectedTemplate === name ? "border-[#9489f4] bg-[#f8f7ff] ring-2 ring-[#7668e9]/10" : "border-[#e9edf4] bg-white hover:border-[#d5d9e8] hover:bg-[#fbfcff]"}`}><span className={`grid h-9 w-9 place-items-center rounded-xl ${selectedTemplate === name ? "bg-[#e9e6ff] text-[#6d5fe3]" : "bg-[#f3f5fa] text-[#75819a]"}`}><Icon size={17} /></span><span className="flex-1"><span className="block text-[11px] font-bold text-[#34405d]">{name}</span><span className="mt-1 block text-[9px] text-[#929caf]">Editable starter profile</span></span>{selectedTemplate === name && <Check size={15} className="text-[#6e5af0]" />}</button>)}</div>
    </Panel>
    <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_.8fr]">
      <Panel title="Application profile" subtitle="A few details help establish a comparable baseline.">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-[10px] font-semibold text-[#5d6983] sm:col-span-2">Application name<input className="field mt-1.5" placeholder="e.g. Student services portal" value={applicationName} onChange={(e) => setApplicationName(e.target.value)} /></label>
          <label className="text-[10px] font-semibold text-[#5d6983]">Number of users<input className="field mt-1.5" type="number" min="1" placeholder="Enter expected users" value={users} onChange={(e) => setUsers(e.target.value)} /></label>
          <label className="text-[10px] font-semibold text-[#5d6983]">Storage <span className="font-normal text-[#9ba4b4]">(GB)</span><input className="field mt-1.5" type="number" min="0" placeholder="0" value={storage} onChange={(e) => setStorage(e.target.value)} /></label>
          <label className="text-[10px] font-semibold text-[#5d6983]">Data transfer out <span className="font-normal text-[#9ba4b4]">(GB / month)</span><input className="field mt-1.5" type="number" min="0" placeholder="0" value={transfer} onChange={(e) => setTransfer(e.target.value)} /></label>
        </div>
      </Panel>
      <Panel title="Deployment constraints" subtitle="These shape the cloud model recommendation.">
        <div className="space-y-3">
          <Toggle label="OS-level control required" caption="You need access to the operating system and runtime environment." checked={osControl} onChange={setOsControl} />
          <Toggle label="Data must stay on campus" caption="Workload data cannot leave campus infrastructure." checked={campusOnly} onChange={setCampusOnly} />
        </div>
        <div className="mt-5 rounded-xl bg-[#f8f9fc] p-3"><div className="flex items-center gap-2 text-[10px] font-bold text-[#53617c]"><Cloud size={14} className="text-[#7467e6]" /> Estimate through the CloudWise API</div><p className="mt-1.5 text-[9px] leading-4 text-[#8994a8]">Saving a scenario stores workload inputs and calculated results in Neon.</p></div>
      </Panel>
    </div>
    <div className="mt-4"><Panel title="24-hour request profile" subtitle="Requests per second for each hour. Template values are illustrative; edit them to match your workload.">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">{traffic.map((value, index) => <label key={TRAFFIC_HOURS[index]} className="text-[9px] font-semibold text-[#8791a5]"><span className="mb-1.5 block">{TRAFFIC_HOURS[index]}</span><input aria-label={`Requests per second at ${TRAFFIC_HOURS[index]}`} className="field !rounded-lg !px-2 !py-2 text-[11px] font-semibold" type="number" min="0" value={value} onChange={(event) => setTraffic((current) => current.map((item, i) => i === index ? event.target.value : item))} /></label>)}</div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef0f5] pt-4"><span className="text-[9px] text-[#99a2b3]">Traffic profile contains {traffic.filter((item) => item !== "").length} of 24 hourly values.</span><span className="flex items-center gap-1.5 text-[9px] text-[#8791a5]"><span className="h-1.5 w-1.5 rounded-full bg-[#7468e8]" /> Target utilization {Math.round(ELASTICITY_DEFAULTS.targetUtilization * 100)}%</span></div>
    </Panel></div>
    <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><p className="max-w-xl text-[10px] leading-5 text-[#8691a5]">Blank hourly values are treated as zero. Template traffic is illustrative; replace it with your expected requests per second.</p><button onClick={runEstimate} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#6659e8] px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-[#584bdd] disabled:opacity-60">{busy ? "Calculating…" : "Estimate workload"} <ArrowRight size={14} /></button></div>
    {error && <p role="alert" className="mt-4 rounded-xl border border-[#f0dcdc] bg-[#fff7f7] px-4 py-3 text-[10px] text-[#a45a5a]">{error}</p>}
    {estimate && <div className="mt-5 grid gap-4 xl:grid-cols-[1.15fr_.85fr]"><Panel title="Estimate results" subtitle="Calculated from your workload and the ABES rate card." action={<span className="rounded-lg bg-[#f1efff] px-2.5 py-1.5 text-[9px] font-semibold text-[#7165dc]">{estimate.recommendations.service.selected} · {estimate.recommendations.deployment.selected}</span>}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><ResultStat label="Peak requests / sec" value={String(estimate.summary.peakRequestsPerSecond)} /><ResultStat label="Peak instances" value={String(estimate.summary.peakInstancesRequired)} /><ResultStat label="Lowest monthly option" value={formatRupees(estimate.summary.monthlyEstimatedCost)} /><ResultStat label="Elasticity savings / month" value={formatRupees(estimate.elasticity.moneySavedMonthlyEstimate)} /></div>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[520px] text-left"><thead><tr className="border-b border-[#edf0f5] text-[9px] uppercase tracking-[.08em] text-[#98a1b2]"><th className="pb-2">Option</th><th className="pb-2">Compute</th><th className="pb-2">Storage</th><th className="pb-2">Transfer</th><th className="pb-2">Total</th></tr></thead><tbody>{estimate.costs.map((row) => <tr key={row.id} className="border-b border-[#f1f3f7] text-[9px] last:border-0"><td className="py-2.5 font-semibold text-[#4d5a75]">{row.model}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.compute)}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.storage)}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.transfer)}</td><td className="py-2.5 font-bold text-[#3d4964]">{formatRupees(row.total)}</td></tr>)}</tbody></table></div>
    </Panel><Panel title="Recommendation & elasticity" subtitle="Rule-based recommendation with the configured scale settings."><div className="rounded-xl bg-[#f8f7ff] p-3.5"><div className="text-[9px] font-bold uppercase tracking-[.09em] text-[#8379d3]">Recommended service model</div><div className="mt-1 text-[16px] font-bold text-[#3f3b75]">{estimate.recommendations.service.selected}</div><p className="mt-2 text-[9px] leading-4 text-[#77759d]">{estimate.recommendations.service.reasons[0]}</p></div><ul className="mt-3 space-y-1.5">{estimate.recommendations.deployment.reasons.map((reason) => <li key={reason} className="text-[9px] leading-4 text-[#7f8ba1]">• {reason}</li>)}</ul><div className="mt-4 grid grid-cols-2 gap-2"><ResultStat label="Over-provisioning" value={`${estimate.elasticity.overProvisioningPercent}%`} /><ResultStat label="SLA breach hours" value={String(estimate.elasticity.slaBreachHours)} /></div><div className="mt-4 flex flex-wrap gap-2"><button disabled={busy || Boolean(savedScenarioId)} onClick={saveScenario} className="inline-flex items-center gap-2 rounded-xl bg-[#6659e8] px-3.5 py-2.5 text-[10px] font-semibold text-white disabled:opacity-60"><Save size={13} />{savedScenarioId ? "Saved to Neon" : "Save scenario"}</button>{savedScenarioId && <Link href={`/scenario/${savedScenarioId}`} className="inline-flex items-center gap-2 rounded-xl border border-[#e6e8f1] px-3.5 py-2.5 text-[10px] font-semibold text-[#66728c]">Open saved scenario <ExternalLink size={12} /></Link>}</div></Panel></div>}
  </>;
}

function Toggle({ label, caption, checked, onChange }: { label: string; caption: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-start gap-3 rounded-xl border border-[#edf0f5] p-3.5 text-left transition hover:border-[#dedcf6]"><span className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-[#7164e5]" : "bg-[#dfe4ec]"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition ${checked ? "left-[18px]" : "left-0.5"}`} /></span><span><span className="block text-[10px] font-bold text-[#46536f]">{label}</span><span className="mt-1 block text-[9px] leading-4 text-[#919bad]">{caption}</span></span></button>;
}

function ResultStat({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border border-[#edf0f5] bg-[#fbfcfe] p-2.5"><div className="text-[8px] leading-4 text-[#8c97aa]">{label}</div><div className="mt-0.5 truncate text-[11px] font-bold text-[#394561]">{value}</div></div>; }
