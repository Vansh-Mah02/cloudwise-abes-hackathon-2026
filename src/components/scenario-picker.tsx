"use client";

import type { SavedScenario } from "@/lib/client-types";

export function ScenarioPicker({ scenarios, value, onChange, label = "Saved scenario" }: { scenarios: SavedScenario[]; value: string; onChange: (value: string) => void; label?: string }) {
  return <label className="block text-[9px] font-semibold text-[#8791a5]">{label}<select className="field mt-1.5 !text-[10px]" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Select a scenario</option>{scenarios.map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.name} · {scenario.applicationName}</option>)}</select></label>;
}

export function LoadState({ loading, error, empty }: { loading: boolean; error?: string; empty?: string }) {
  if (loading) return <p className="rounded-xl bg-[#f8f9fc] px-3 py-3 text-[10px] text-[#8290a5]">Loading saved scenarios…</p>;
  if (error) return <p role="alert" className="rounded-xl border border-[#f2dada] bg-[#fff7f7] px-3 py-3 text-[10px] text-[#a75b5b]">{error}</p>;
  if (empty) return <p className="rounded-xl bg-[#f8f9fc] px-3 py-3 text-[10px] text-[#8290a5]">{empty}</p>;
  return null;
}
