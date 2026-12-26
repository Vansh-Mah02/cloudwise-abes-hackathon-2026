"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Copy, ExternalLink } from "lucide-react";
import { InstanceChartPlaceholder } from "@/components/chart-placeholders";
import { EmptyState, PageHeading, Panel } from "@/components/ui";
import type { SavedScenario } from "@/lib/client-types";
import { formatDate, formatRupees } from "@/lib/client-types";

export default function ScenarioDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [scenario, setScenario] = useState<SavedScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(`/api/scenarios/${encodeURIComponent(id)}`, { cache: "no-store" }).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not load scenario."); return data.scenario as SavedScenario; }).then((value) => { if (active) setScenario(value); }).catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Could not load scenario."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied(true); } catch { setError("Could not copy the share URL in this browser."); } };
  if (loading) return <Panel><div className="py-12 text-center text-[11px] text-[#8691a5]">Loading scenario from Neon…</div></Panel>;
  if (!scenario) return <><Link href="/scenarios" className="mb-5 inline-flex items-center gap-2 text-[10px] font-semibold text-[#7c879c] hover:text-[#6356d9]"><ArrowLeft size={13} /> Back to saved scenarios</Link><Panel><EmptyState title="Scenario unavailable" description={error || "This saved scenario could not be found."} cta="Browse saved scenarios" href="/scenarios" /></Panel></>;
  const result = scenario.results;
  const chartData = result.elasticity.hourly.map((item) => ({ hour: item.hour, requiredInstances: item.requiredInstances, fixedInstances: result.elasticity.fixedInstances }));
  return <>
    <Link href="/scenarios" className="mb-5 inline-flex items-center gap-2 text-[10px] font-semibold text-[#7c879c] hover:text-[#6356d9]"><ArrowLeft size={13} /> Back to saved scenarios</Link>
    <PageHeading eyebrow="Scenario details" title={scenario.name} description={`${scenario.applicationName} · updated ${formatDate(scenario.updatedAt)}`} actions={<><button onClick={() => void share()} className="inline-flex items-center gap-2 rounded-xl border border-[#e5e9f1] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#66728a]"><Copy size={13} />{copied ? "Link copied" : "Share link"}</button><Link href={`/reports?scenario=${scenario.id}`} className="inline-flex items-center gap-2 rounded-xl bg-[#6659e8] px-3.5 py-2.5 text-[10px] font-semibold text-white"><ExternalLink size={13} /> Report</Link></>} />
    {error && <p role="alert" className="mb-4 rounded-xl border border-[#f0dcdc] bg-[#fff7f7] px-4 py-3 text-[10px] text-[#a45a5a]">{error}</p>}
    <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Small label="Monthly minimum" value={formatRupees(result.summary.monthlyEstimatedCost)} /><Small label="Peak requests / second" value={String(result.summary.peakRequestsPerSecond)} /><Small label="Recommended models" value={`${result.recommendations.service.selected} · ${result.recommendations.deployment.selected}`} /><Small label="Monthly dynamic savings" value={formatRupees(result.elasticity.moneySavedMonthlyEstimate)} /></div>
    <div className="grid gap-4 xl:grid-cols-[1fr_1fr]"><Panel title="Workload profile" subtitle="Inputs stored with this saved scenario"><div className="grid grid-cols-2 gap-2"><Input label="Expected users" value={scenario.workload.users.toLocaleString("en-IN")} /><Input label="Peak requests / second" value={String(result.summary.peakRequestsPerSecond)} /><Input label="Storage" value={`${scenario.workload.storageGb} GB`} /><Input label="Data transfer" value={`${scenario.workload.transferGb} GB / month`} /><Input label="OS control" value={scenario.workload.osControlRequired ? "Required" : "Not required"} /><Input label="Campus-only data" value={scenario.workload.dataMustStayOnCampus ? "Yes" : "No"} /></div></Panel><Panel title="Elasticity profile" subtitle={`${result.elasticity.capacityModel} · ${result.elasticity.capacityPerInstance} req/s capacity`}><InstanceChartPlaceholder data={chartData} /><div className="mt-3 grid grid-cols-3 gap-2"><Input label="Over-provisioning" value={`${result.elasticity.overProvisioningPercent}%`} /><Input label="SLA breach hours" value={String(result.elasticity.slaBreachHours)} /><Input label="Minimum instances" value={String(result.elasticity.minimumInstances)} /></div></Panel></div>
    <div className="mt-4"><Panel title="Cost breakdown" subtitle="Monthly totals from the ABES rate card"><div className="overflow-x-auto"><table className="w-full min-w-[570px] text-left"><thead><tr className="border-b border-[#edf0f5] text-[9px] uppercase tracking-[.08em] text-[#98a1b2]"><th className="pb-2">Option</th><th className="pb-2">Compute</th><th className="pb-2">Storage</th><th className="pb-2">Transfer</th><th className="pb-2">Total</th></tr></thead><tbody>{result.costs.map((row) => <tr key={row.id} className="border-b border-[#f1f3f7] text-[9px] last:border-0"><td className="py-2.5 font-semibold text-[#4d5a75]">{row.model}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.compute)}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.storage)}</td><td className="py-2.5 text-[#71809a]">{formatRupees(row.transfer)}</td><td className="py-2.5 font-bold text-[#3d4964]">{formatRupees(row.total)}</td></tr>)}</tbody></table></div></Panel></div>
    <div className="mt-4 flex flex-wrap gap-2"><Link href="/recommendations" className="rounded-xl border border-[#e5e9f1] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#66728a]">Recommendations</Link><Link href="/costs" className="rounded-xl border border-[#e5e9f1] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#66728a]">Cost comparison</Link><Link href="/elasticity" className="rounded-xl border border-[#e5e9f1] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#66728a]">Elasticity simulator</Link></div>
  </>;
}

function Small({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl border border-[#e9edf4] bg-white p-4 soft-shadow"><div className="text-[9px] text-[#8792a6]">{label}</div><div className="mt-2 truncate text-[15px] font-bold tracking-tight text-[#36425e]">{value}</div></div>; }
function Input({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-[#fafbfe] p-3"><div className="text-[8px] text-[#909aad]">{label}</div><div className="mt-1 text-[10px] font-semibold text-[#4d5974]">{value}</div></div>; }
