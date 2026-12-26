"use client";

import { useEffect, useState } from "react";
import { Cloud, Layers3, LockKeyhole, Network, Server, Shield, Sparkles, Zap } from "lucide-react";
import { EmptyState, PageHeading, Panel } from "@/components/ui";
import { ScenarioPicker, LoadState } from "@/components/scenario-picker";
import { useScenarios } from "@/lib/use-scenarios";

const modelIcons: Record<string, typeof Server> = { IaaS: Server, PaaS: Layers3, SaaS: Zap };
const deploymentIcons: Record<string, typeof Cloud> = { Public: Cloud, Private: LockKeyhole, Hybrid: Network, Community: Shield };

export default function RecommendationsPage() {
  const { scenarios, loading, error } = useScenarios();
  const [selectedId, setSelectedId] = useState("");
  useEffect(() => { if (!selectedId && scenarios[0]) setSelectedId(scenarios[0].id); }, [selectedId, scenarios]);
  const selected = scenarios.find((item) => item.id === selectedId);
  const recommendations = selected?.results.recommendations;
  const service = recommendations?.service;
  const deployment = recommendations?.deployment;
  const ServiceIcon = service ? modelIcons[service.selected] ?? Server : Sparkles;
  const DeploymentIcon = deployment ? deploymentIcons[deployment.selected] ?? Cloud : Cloud;
  return <>
    <PageHeading eyebrow="Cloud fit" title="Cloud recommendations" description="Rule-based service and deployment guidance derived from a saved workload estimate." />
    <Panel title="Recommendation source" subtitle="Choose a Neon-saved scenario to load its calculated recommendation."><ScenarioPicker scenarios={scenarios} value={selectedId} onChange={setSelectedId} /><div className="mt-3"><LoadState loading={loading} error={error} empty={!loading && !error && scenarios.length === 0 ? "No saved scenarios yet. Estimate and save a workload first." : undefined} /></div></Panel>
    {selected && service && deployment ? <>
      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Panel title="Service model" subtitle="Recommended platform style for this workload.">
          <div className="rounded-2xl border border-[#e4e1fb] bg-gradient-to-br from-[#faf9ff] to-[#f5f4ff] p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#7265e5] shadow-sm"><ServiceIcon size={18} /></span><div><div className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#9188d3]">Recommended service</div><div className="mt-0.5 text-[18px] font-bold text-[#3d3a70]">{service.selected}</div></div></div><ul className="mt-3 space-y-1.5">{service.reasons.map((reason) => <li key={reason} className="text-[10px] leading-5 text-[#77769a]">• {reason}</li>)}</ul></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">{service.alternatives.map((alternative) => <div key={alternative.model} className={`rounded-xl border p-3 ${alternative.model === service.selected ? "border-[#d9d5fa] bg-[#fbfaff]" : "border-[#edf0f5]"}`}><div className="text-[10px] font-bold text-[#43506b]">{alternative.model}</div><div className="mt-2 text-[8px] font-semibold uppercase tracking-[.08em] text-[#43a07b]">Advantages</div><p className="mt-1 text-[9px] leading-4 text-[#7d899f]">{alternative.advantages.join(" · ")}</p><div className="mt-2 text-[8px] font-semibold uppercase tracking-[.08em] text-[#b77b62]">Trade-offs</div><p className="mt-1 text-[9px] leading-4 text-[#7d899f]">{alternative.disadvantages.join(" · ")}</p></div>)}</div>
        </Panel>
        <Panel title="Deployment model" subtitle="Recommended cloud deployment based on location constraints.">
          <div className="rounded-2xl border border-[#e4e1fb] bg-gradient-to-br from-[#faf9ff] to-[#f5f4ff] p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#7265e5] shadow-sm"><DeploymentIcon size={18} /></span><div><div className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#9188d3]">Recommended deployment</div><div className="mt-0.5 text-[18px] font-bold text-[#3d3a70]">{deployment.selected} cloud</div></div></div><ul className="mt-3 space-y-1.5">{deployment.reasons.map((reason) => <li key={reason} className="text-[10px] leading-5 text-[#77769a]">• {reason}</li>)}</ul></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{deployment.alternatives.map((alternative) => { const Icon = deploymentIcons[alternative.model] ?? Cloud; return <div key={alternative.model} className={`rounded-xl border p-3 ${alternative.model === deployment.selected ? "border-[#d9d5fa] bg-[#fbfaff]" : "border-[#edf0f5]"}`}><div className="flex items-center gap-2"><Icon size={14} className="text-[#7468df]" /><span className="text-[10px] font-bold text-[#43506b]">{alternative.model}</span></div><p className="mt-2 text-[9px] leading-4 text-[#7d899f]">{alternative.advantages.join(" · ")}</p><p className="mt-1.5 text-[9px] leading-4 text-[#9a7a6d]">{alternative.disadvantages.join(" · ")}</p></div>; })}</div>
        </Panel>
      </div>
      <p className="mt-3 text-[9px] text-[#99a2b1]">Based on “{selected.name}” · {selected.applicationName}</p>
    </> : !loading && scenarios.length === 0 ? <div className="mt-5"><EmptyState title="Save a workload to see recommendations" description="Create an estimate to populate this page with the selected service and deployment models." cta="Configure workload" href="/workload" /></div> : null}
  </>;
}
