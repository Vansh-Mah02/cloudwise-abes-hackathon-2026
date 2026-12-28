"use client";

import { type FormEvent, useState } from "react";
import { Cloud, Eye, EyeOff, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Sign in failed. Please try again.");
        return;
      }

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const destination = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/";
      window.location.replace(destination);
    } catch {
      setError("Could not reach CloudWise. Check your connection and retry.");
    } finally {
      setPending(false);
    }
  }

  return <main className="relative grid min-h-screen overflow-hidden bg-[#101735] px-5 py-10 text-white lg:grid-cols-[1.1fr_.9fr] lg:px-16">
    <div className="pointer-events-none absolute -left-40 -top-48 h-[520px] w-[520px] rounded-full bg-indigo-500/15 blur-3xl" />
    <section className="relative z-10 flex flex-col justify-between py-2 lg:py-7">
      <a href="/login" className="flex w-fit items-center gap-3" aria-label="CloudWise evaluator sign in">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#8775ff] to-[#4b5fe5]"><Cloud size={23} /></span>
        <span><span className="block text-lg font-bold tracking-tight">cloudwise</span><span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-indigo-200/60">cloud intelligence</span></span>
      </a>
      <div className="my-16 max-w-xl lg:my-0">
        <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-emerald-200">ABES Cloud Hackathon · Problem 2</p>
        <h1 className="text-4xl font-semibold leading-tight tracking-[-.04em] sm:text-5xl">Make cloud costs easier to understand.</h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-indigo-100/65">Compare service models, explore hourly capacity needs, and keep workload scenarios together.</p>
        <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
          {["Cost estimates", "Elasticity", "Saved scenarios"].map((item) => <div key={item} className="rounded-xl border border-white/10 bg-white/[.04] px-3 py-3 text-center text-xs font-medium text-indigo-100/75">{item}</div>)}
        </div>
      </div>
      <p className="hidden text-xs text-indigo-200/40 lg:block">CloudWise · evaluator access</p>
    </section>

    <section className="relative z-10 flex items-center justify-center">
      <div className="w-full max-w-[440px] rounded-[28px] border border-white/10 bg-white p-7 text-[#202a44] shadow-2xl shadow-black/20 sm:p-10">
        <div className="mb-7 grid h-12 w-12 place-items-center rounded-2xl bg-[#f0edff] text-[#7157e8]"><LockKeyhole size={22} /></div>
        <h2 className="text-2xl font-bold tracking-tight">Evaluator sign in</h2>
        <p className="mt-2 text-sm leading-6 text-[#78829a]">Use the demo credentials provided by the project team.</p>

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-semibold">Username</label>
            <input id="username" name="username" type="text" autoComplete="username" required maxLength={160} value={username} onChange={(event) => setUsername(event.target.value)} className="h-12 w-full rounded-xl border border-[#dfe4ee] bg-[#fbfcff] px-4 text-sm outline-none transition placeholder:text-[#a5adbd] focus:border-[#7862e7] focus:ring-4 focus:ring-[#7862e7]/10" placeholder="Enter demo username" />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
            <div className="relative">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required maxLength={512} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-xl border border-[#dfe4ee] bg-[#fbfcff] px-4 pr-12 text-sm outline-none transition placeholder:text-[#a5adbd] focus:border-[#7862e7] focus:ring-4 focus:ring-[#7862e7]/10" placeholder="Enter demo password" />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[#7b8498] hover:text-[#39445e]">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-xl bg-[#7157e8] px-4 text-sm font-semibold text-white shadow-lg shadow-[#7157e8]/20 transition hover:bg-[#6046d7] disabled:cursor-wait disabled:opacity-70">{pending ? "Signing in…" : "Sign in to CloudWise"}</button>
        </form>
        <p className="mt-6 text-center text-xs leading-5 text-[#8992a5]">Demo access only. Do not enter personal or production credentials.</p>
      </div>
    </section>
  </main>;
}
