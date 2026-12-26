"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Layers, ListChecks, PackageCheck, Settings2 } from "lucide-react";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { EmptyState, PageHeading, Panel } from "@/components/ui";
import { ScenarioPicker, LoadState } from "@/components/scenario-picker";
import { useScenarios } from "@/lib/use-scenarios";
import { formatRupees } from "@/lib/client-types";

const includedSections = [
  { icon: ListChecks, label: "Workload profile", text: "Application, users, traffic peak, storage, and transfer assumptions." },
  { icon: Layers, label: "Cloud recommendations", text: "Recommended service and deployment model with reasons." },
  { icon: PackageCheck, label: "Cost breakdown", text: "Compute, storage, transfer, and total by option." },
  { icon: Settings2, label: "Elasticity results", text: "Instance requirements, over-provisioning, savings, and SLA impact." },
];

export default function ReportsPage() {
  const { scenarios, loading, error } = useScenarios();
  const [selectedId, setSelectedId] = useState("");
  const [exportError, setExportError] = useState("");
  useEffect(() => {
    if (selectedId || scenarios.length === 0) return;
    const requested = new URLSearchParams(window.location.search).get("scenario");
    setSelectedId(scenarios.some((scenario) => scenario.id === requested) ? requested! : scenarios[0].id);
  }, [selectedId, scenarios]);
  const selected = scenarios.find((item) => item.id === selectedId);
  const exportPdf = () => {
    if (!selected) return;
    setExportError("");
    try {
      const { workload, results } = selected;
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const left = 42;
      doc.setFillColor(17, 26, 54); doc.rect(0, 0, 595, 112, "F");
      doc.setTextColor(255, 255, 255); doc.setFontSize(20); doc.setFont("helvetica", "bold"); doc.text("CloudWise scenario report", left, 48);
      doc.setFontSize(10); doc.setFont("helvetica", "normal"); doc.text(selected.name, left, 69); doc.text(`Application: ${selected.applicationName}`, left, 88);
      doc.setTextColor(38, 48, 73); doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("Workload profile", left, 140);
      autoTable(doc, { startY: 150, margin: { left, right: left }, head: [["Input", "Value"]], body: [["Expected users", workload.users.toLocaleString("en-IN")], ["Peak requests / second", String(results.summary.peakRequestsPerSecond)], ["Storage", `${workload.storageGb} GB`], ["Data transfer out", `${workload.transferGb} GB / month`], ["OS-level control", workload.osControlRequired ? "Required" : "Not required"], ["Campus-only data", workload.dataMustStayOnCampus ? "Yes" : "No"]], styles: { fontSize: 8, cellPadding: 5 }, headStyles: { fillColor: [103, 91, 224] } });
      let y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 260;
      doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("Recommendations", left, y + 24);
      autoTable(doc, { startY: y + 32, margin: { left, right: left }, head: [["Category", "Recommendation", "Reason"]], body: [["Service", results.recommendations.service.selected, results.recommendations.service.reasons.join(" ")], ["Deployment", `${results.recommendations.deployment.selected} cloud`, results.recommendations.deployment.reasons.join(" ")]], styles: { fontSize: 7.5, cellPadding: 5 }, headStyles: { fillColor: [103, 91, 224] } });
      y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 80;
      doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("Monthly cost comparison", left, y + 24);
      autoTable(doc, { startY: y + 32, margin: { left, right: left }, head: [["Option", "Compute", "Storage", "Transfer", "Total"]], body: results.costs.map((row) => [row.model, formatRupees(row.compute), formatRupees(row.storage), formatRupees(row.transfer), formatRupees(row.total)]), styles: { fontSize: 7, cellPadding: 4 }, headStyles: { fillColor: [103, 91, 224] } });
      y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 120;
      if (y > 690) { doc.addPage(); y = 50; }
      doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("Elasticity results", left, y + 24);
      autoTable(doc, { startY: y + 32, margin: { left, right: left }, head: [["Measure", "Result"]], body: [["Capacity baseline", `${results.elasticity.capacityModel} · ${results.elasticity.capacityPerInstance} req/s`], ["Target utilization", `${Math.round(results.elasticity.targetUtilization * 100)}%`], ["Peak instances", String(results.elasticity.fixedInstances)], ["Over-provisioning", `${results.elasticity.overProvisioningPercent}%`], ["Monthly savings estimate", formatRupees(results.elasticity.moneySavedMonthlyEstimate)], ["SLA breach hours", String(results.elasticity.slaBreachHours)]], styles: { fontSize: 8, cellPadding: 5 }, headStyles: { fillColor: [103, 91, 224] } });
      const assumptionsY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 620;
      if (assumptionsY > 685) { doc.addPage(); }
      const assumptionTop = assumptionsY > 685 ? 50 : assumptionsY + 22;
      doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text("Assumptions", left, assumptionTop);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
      const lines = doc.splitTextToSize(results.assumptions.map((item) => `• ${item}`).join("\n"), 510);
      doc.text(lines, left, assumptionTop + 14);
      const safeName = selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "scenario";
      doc.save(`cloudwise-${safeName}.pdf`);
    } catch { setExportError("PDF export failed in this browser. Try another browser or reload the page."); }
  };
  return <>
    <PageHeading eyebrow="Export center" title="Reports" description="Download a report of saved workload assumptions, recommendations, costs, and scaling behavior." />
    <Panel title="Report source" subtitle="Choose a scenario saved in Neon."><ScenarioPicker scenarios={scenarios} value={selectedId} onChange={setSelectedId} /><div className="mt-3"><LoadState loading={loading} error={error} empty={!loading && !error && scenarios.length === 0 ? "No saved scenarios yet. Estimate and save a workload first." : undefined} /></div></Panel>
    <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
      <Panel title="Report content" subtitle="The PDF includes data from the selected saved scenario."><div className="space-y-2.5">{includedSections.map(({ icon: Icon, label, text }) => <div key={label} className="flex items-center gap-3 rounded-xl border border-[#edf0f5] p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f1efff] text-[#7467e5]"><Icon size={16} /></span><span><span className="block text-[10px] font-bold text-[#46526d]">{label}</span><span className="mt-1 block text-[9px] leading-4 text-[#8994a8]">{text}</span></span></div>)}</div></Panel>
      <Panel title="Export PDF" subtitle={selected ? `Ready to export: ${selected.name}` : "Choose a saved scenario to prepare its report."}>
        <div className="rounded-2xl border border-[#eceef5] bg-gradient-to-br from-[#fafaff] to-[#f6f8fc] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#7568e7] shadow-sm"><FileText size={18} /></span><h3 className="mt-4 text-[13px] font-bold text-[#35415e]">CloudWise scenario report</h3><p className="mt-1.5 text-[10px] leading-5 text-[#7e8aa0]">Includes the workload, recommendation rationale, all rate-card totals, elasticity results, and billing assumptions.</p><button onClick={exportPdf} disabled={!selected || loading} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6659e8] px-4 py-2.5 text-[10px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#aaa5dc]"><Download size={14} /> Download PDF</button>{exportError && <p role="alert" className="mt-3 text-[9px] text-[#a45a5a]">{exportError}</p>}</div>
        {selected && <div className="mt-4 rounded-xl bg-[#f8f9fc] p-3 text-[9px] leading-4 text-[#7f8ba0]">Selected estimate: {formatRupees(selected.results.summary.monthlyEstimatedCost)} monthly minimum · {selected.results.summary.peakInstancesRequired} peak instances.</div>}
        {!selected && !loading && <div className="mt-4"><EmptyState title="No report source selected" description="Save a workload estimate first. PDF export uses the stored scenario data." cta="View scenarios" href="/scenarios" /></div>}
      </Panel>
    </div>
  </>;
}
