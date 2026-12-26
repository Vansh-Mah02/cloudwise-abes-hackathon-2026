import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ArrowUpRightFromSquare, Database, Plus, Sparkles } from "lucide-react";

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
    <div>{eyebrow && <div className="mb-2 text-[10px] font-bold uppercase tracking-[.17em] text-[#8275e8]">{eyebrow}</div>}<h1 className="text-[27px] font-bold tracking-[-.045em] text-[#19233d] sm:text-[32px]">{title}</h1>{description && <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#75809a]">{description}</p>}</div>
    {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
  </div>;
}

export function Panel({ title, subtitle, action, children, className = "" }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-[#e9edf4] bg-white p-5 soft-shadow sm:p-6 ${className}`}>
    {(title || action) && <div className="mb-5 flex items-start justify-between gap-4"><div>{title && <h2 className="text-[14px] font-bold text-[#202b46]">{title}</h2>}{subtitle && <p className="mt-1 text-[11px] leading-5 text-[#8791a6]">{subtitle}</p>}</div>{action}</div>}{children}
  </section>;
}

export function MetricCard({ label, value = "—", helper, icon: Icon, tone = "purple" }: { label: string; value?: string; helper?: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>; tone?: "purple" | "blue" | "green" | "orange" }) {
  const tones = { purple: "bg-[#f1efff] text-[#7668e9]", blue: "bg-[#edf4ff] text-[#4e84ec]", green: "bg-[#eaf8f2] text-[#36a77a]", orange: "bg-[#fff4e9] text-[#de954b]" };
  return <div className="rounded-2xl border border-[#e9edf4] bg-white p-5 soft-shadow"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-semibold text-[#7d879d]">{label}</p><div className="mt-3 text-[26px] font-bold tracking-[-.045em] text-[#202b46]">{value}</div></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon size={18} /></span></div>{helper && <p className="mt-3 flex items-center gap-1.5 text-[10px] text-[#96a0b2]">{helper}</p>}</div>;
}

export function EmptyState({ title, description, cta, href }: { title: string; description: string; cta?: string; href?: string }) {
  return <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#dfe4ee] bg-[#fafbfe] px-5 py-8 text-center">
    <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-[#f0efff] text-[#7668e9]"><Database size={18} /></span><h3 className="text-[13px] font-bold text-[#28334f]">{title}</h3><p className="mt-1.5 max-w-sm text-[11px] leading-5 text-[#8490a5]">{description}</p>
    {cta && href && <Link href={href} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#6659e8] px-3.5 py-2.5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-[#5749dc]"><Plus size={14} />{cta}</Link>}
  </div>;
}

export function IntegrationNotice({ children = "Database and calculation wiring will be added in the backend phase." }: { children?: ReactNode }) {
  return <div className="flex items-start gap-3 rounded-xl border border-[#e4e2fb] bg-[#f8f7ff] px-4 py-3.5"><span className="mt-0.5 text-[#7569e6]"><Sparkles size={15} /></span><p className="text-[11px] leading-5 text-[#66618f]">{children}</p></div>;
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-2 rounded-xl bg-[#6659e8] px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-[#584bdd]">{children}<ArrowUpRight size={14} /></Link>;
}

export function QuietLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-2 rounded-xl border border-[#e5e9f1] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#596680] transition hover:bg-[#f8f9fd]">{children}</Link>;
}

export function Trend({ value, positive = true }: { value: string; positive?: boolean }) {
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return <span className={`inline-flex items-center gap-0.5 ${positive ? "text-[#43a47d]" : "text-[#d58858]"}`}><Icon size={12} />{value}</span>;
}

export function ExternalHint({ text }: { text: string }) {
  return <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#919bb0]">{text}<ArrowUpRightFromSquare size={10} /></span>;
}
