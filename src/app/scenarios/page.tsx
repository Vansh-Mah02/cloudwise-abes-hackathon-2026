"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownWideNarrow, Boxes, Copy, ExternalLink, Pencil, Search, Trash2 } from "lucide-react";
import { EmptyState, PageHeading, Panel, PrimaryLink } from "@/components/ui";
import { useScenarios } from "@/lib/use-scenarios";
import { formatDate, formatRupees } from "@/lib/client-types";

export default function ScenariosPage() {
  const { scenarios, loading, error, refresh } = useScenarios();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const filtered = useMemo(() => scenarios.filter((item) => `${item.name} ${item.applicationName}`.toLowerCase().includes(query.toLowerCase())), [scenarios, query]);
  const rename = async (id: string, currentName: string) => {
    const name = window.prompt("Enter a new scenario name", currentName)?.trim();
    if (!name || name === currentName) return;
    setBusyId(id); setNotice("");
    try { const response = await fetch(`/api/scenarios/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Rename failed."); setNotice("Scenario renamed."); await refresh(); }
    catch (caught) { setNotice(caught instanceof Error ? caught.message : "Rename failed."); }
    finally { setBusyId(""); }
  };
  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete “${name}”? This removes the saved scenario from Neon.`)) return;
    setBusyId(id); setNotice("");
    try { const response = await fetch(`/api/scenarios/${id}`, { method: "DELETE" }); if (!response.ok) { const data = await response.json(); throw new Error(data.error || "Delete failed."); } setNotice("Scenario deleted."); await refresh(); }
    catch (caught) { setNotice(caught instanceof Error ? caught.message : "Delete failed."); }
    finally { setBusyId(""); }
  };
  const share = async (id: string) => { try { await navigator.clipboard.writeText(`${window.location.origin}/scenario/${id}`); setNotice("Share link copied."); } catch { setNotice("Could not copy the link. Open the scenario and copy its URL."); } };
  return <>
    <PageHeading eyebrow="Scenario library" title="Saved scenarios" description="Your workload assumptions and estimate results are stored in Neon." actions={<PrimaryLink href="/workload">New scenario</PrimaryLink>} />
    <Panel title="Your scenarios" subtitle="Rename, share, open, or remove saved workload plans." action={<button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-[#e7ebf2] px-3 py-2 text-[9px] font-semibold text-[#78849a]"><ArrowDownWideNarrow size={13} /> Refresh</button>}>
      <label className="relative mb-4 block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a9b9]" /><input className="field !pl-9 !text-[10px]" placeholder="Search scenarios" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      {notice && <p role="status" className="mb-3 rounded-xl bg-[#f5f7fc] px-3 py-2.5 text-[10px] text-[#68758e]">{notice}</p>}
      {loading ? <div className="py-10 text-center text-[10px] text-[#8b95a9]">Loading saved scenarios from Neon…</div> : error ? <p role="alert" className="rounded-xl border border-[#f0dcdc] bg-[#fff7f7] px-4 py-3 text-[10px] text-[#a45a5a]">{error}</p> : filtered.length ? <div className="space-y-2">{filtered.map((scenario) => <div key={scenario.id} className="flex flex-col gap-3 rounded-xl border border-[#edf0f5] px-3.5 py-3 sm:flex-row sm:items-center"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f1efff] text-[#7468df]"><Boxes size={16} /></span><div className="min-w-0 flex-1"><div className="truncate text-[11px] font-bold text-[#3f4b67]">{scenario.name}</div><div className="mt-1 text-[9px] text-[#929caf]">{scenario.applicationName} · updated {formatDate(scenario.updatedAt)}</div></div><div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] sm:block sm:text-right"><span className="block text-[#929caf]">Monthly minimum</span><span className="font-bold text-[#4b5873]">{formatRupees(scenario.results.summary.monthlyEstimatedCost)}</span></div><div className="flex items-center gap-1 border-t border-[#f0f2f6] pt-2 sm:border-0 sm:pt-0"><Link href={`/scenario/${scenario.id}`} title="Open scenario" className="rounded-lg p-2 text-[#728099] hover:bg-[#f4f5fa] hover:text-[#6255d8]"><ExternalLink size={14} /></Link><button onClick={() => void share(scenario.id)} title="Copy share link" className="rounded-lg p-2 text-[#728099] hover:bg-[#f4f5fa] hover:text-[#6255d8]"><Copy size={14} /></button><button disabled={busyId === scenario.id} onClick={() => void rename(scenario.id, scenario.name)} title="Rename scenario" className="rounded-lg p-2 text-[#728099] hover:bg-[#f4f5fa] hover:text-[#6255d8] disabled:opacity-50"><Pencil size={14} /></button><button disabled={busyId === scenario.id} onClick={() => void remove(scenario.id, scenario.name)} title="Delete scenario" className="rounded-lg p-2 text-[#a17b7b] hover:bg-[#fff4f4] hover:text-[#b54f4f] disabled:opacity-50"><Trash2 size={14} /></button></div></div>)}</div> : scenarios.length ? <p className="rounded-xl bg-[#f8f9fc] px-4 py-8 text-center text-[10px] text-[#8792a6]">No scenarios match “{query}”.</p> : <EmptyState title="No saved scenarios yet" description="Estimate a workload, then save it here to compare or share the plan." cta="Configure workload" href="/workload" />}
    </Panel>
  </>;
}
