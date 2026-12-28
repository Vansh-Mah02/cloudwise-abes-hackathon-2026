"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity, BarChart3, Boxes, ChevronDown, Cloud, GitCompareArrows, Gauge,
  LayoutDashboard, Menu, PanelLeftClose, Settings2, ShieldCheck, Sparkles,
  X, FileText, SlidersHorizontal,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Workload setup", href: "/workload", icon: SlidersHorizontal },
  { label: "Recommendations", href: "/recommendations", icon: Sparkles },
  { label: "Cost comparison", href: "/costs", icon: BarChart3 },
  { label: "Elasticity lab", href: "/elasticity", icon: Activity },
  { label: "Saved scenarios", href: "/scenarios", icon: Boxes },
  { label: "Compare scenarios", href: "/compare", icon: GitCompareArrows },
  { label: "Reports", href: "/reports", icon: FileText },
];

function Brand() {
  return <Link href="/" className="flex items-center gap-3 px-1" aria-label="CloudWise dashboard">
    <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-[#8775ff] to-[#4b5fe5] shadow-lg shadow-indigo-950/25">
      <Cloud size={21} strokeWidth={2.3} className="text-white" />
    </span>
    <span><span className="block text-[17px] font-bold tracking-[-.04em] text-white">cloudwise</span><span className="block text-[9px] font-semibold uppercase tracking-[.18em] text-indigo-200/65">cloud intelligence</span></span>
  </Link>;
}

function SidebarContent({ close, onLogout }: { close?: () => void; onLogout?: () => void }) {
  const pathname = usePathname();
  return <div className="flex h-full flex-col px-4 py-6">
    <div className="mb-10 flex items-center justify-between"><Brand />{close && <button onClick={close} className="rounded-lg p-2 text-indigo-100/60 hover:bg-white/10" aria-label="Close menu"><X size={19} /></button>}</div>
    <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-indigo-200/40">Workspace</div>
    <nav className="space-y-1" aria-label="Main navigation">
      {navigation.map(({ label, href, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
        return <Link key={href} href={href} onClick={close} className={`group flex items-center gap-3 rounded-xl px-3 py-[11px] text-[13px] font-medium transition ${active ? "bg-white/[.12] text-white shadow-inner shadow-white/[.04]" : "text-indigo-100/65 hover:bg-white/[.07] hover:text-white"}`}>
          <Icon size={17} strokeWidth={active ? 2.2 : 1.8} className={active ? "text-[#a99dff]" : "text-indigo-200/55 group-hover:text-indigo-100"} />
          <span className="flex-1">{label}</span>{active && <span className="h-1.5 w-1.5 rounded-full bg-[#9e92ff]" />}
        </Link>;
      })}
    </nav>
    <div className="mt-8 rounded-2xl border border-white/[.09] bg-gradient-to-br from-white/[.08] to-white/[.025] p-4">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold text-indigo-100"><ShieldCheck size={14} className="text-emerald-300" /> ABES Cloud Hackathon</div>
      <p className="mb-3 text-[11px] leading-5 text-indigo-100/55">Problem 2 · Cloud intelligence & cost optimization</p>
      <div className="flex items-center justify-between border-t border-white/[.08] pt-3 text-[10px] text-indigo-100/45"><span>Environment</span><span className="flex items-center gap-1.5 text-emerald-200"><i className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Neon connected</span></div>
    </div>
    <div className="mt-auto pt-7">
      <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/[.06]" aria-label="Sign out of CloudWise">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#7568e8] text-xs font-bold text-white">CW</span>
        <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-white">CloudWise demo</span><span className="block text-[10px] text-indigo-200/60">Sign out</span></span><ChevronDown size={15} className="rotate-180 text-indigo-200/45" />
      </button>
    </div>
  </div>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  if (pathname === "/login") return children;

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.replace("/login");
    }
  }

  return <div className="min-h-screen lg:flex">
    <aside className="sidebar-pattern relative hidden w-[252px] shrink-0 overflow-hidden bg-[#111a36] lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block">
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
      <SidebarContent onLogout={logout} />
      <div className="absolute bottom-0 right-0 top-0 w-px bg-white/[.045]" />
    </aside>
    {mobileOpen && <div className="fixed inset-0 z-50 bg-[#0d1530]/50 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="sidebar-pattern h-full w-[285px] bg-[#111a36] shadow-2xl" onClick={(event) => event.stopPropagation()}><SidebarContent close={() => setMobileOpen(false)} onLogout={logout} /></aside></div>}
    <div className="min-w-0 flex-1 lg:ml-[252px]">
      <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-[#e9edf5] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
        <div className="flex items-center gap-3"><button className="rounded-xl border border-[#e7eaf1] p-2 text-[#4b5876] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19} /></button><div className="hidden items-center gap-2 text-xs text-[#8a94a9] sm:flex"><span>CloudWise</span><span>/</span><span className="font-semibold text-[#26314c]">ABES Workspace</span></div><div className="text-xs font-semibold text-[#26314c] sm:hidden">CloudWise</div></div>
        <div className="flex items-center gap-2 sm:gap-4"><div className="hidden items-center gap-2 rounded-full border border-[#e9edf2] bg-[#fbfcfe] px-3 py-1.5 sm:flex"><i className="h-1.5 w-1.5 rounded-full bg-emerald-400" /><span className="text-[10px] font-semibold text-[#66728a]">Neon database</span></div><span className="hidden h-5 w-px bg-[#e8ebf2] sm:block" /><button className="grid h-9 w-9 place-items-center rounded-full border border-[#e8ebf2] bg-white text-[11px] font-bold text-[#626f8b] shadow-sm">CW</button></div>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">{children}</main>
    </div>
  </div>;
}
