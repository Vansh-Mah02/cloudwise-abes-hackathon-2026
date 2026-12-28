"use client";

import { type FormEvent, useState } from "react";
import { ArrowRight, Cloud, Eye, EyeOff, ShieldCheck } from "lucide-react";

const hourlyDemand = [22, 18, 15, 14, 16, 24, 38, 55, 68, 74, 78, 81, 84, 80, 77, 79, 83, 88, 72, 58, 46, 38, 30, 25];
const provisioned = hourlyDemand.map((_, hour) => {
  const blockStart = Math.floor(hour / 4) * 4;
  const peak = Math.max(...hourlyDemand.slice(blockStart, blockStart + 4));
  return Math.min(100, Math.ceil(peak / 10) * 10 + 6);
});

const inputClass =
  "h-12 w-full rounded-lg border border-[#dfe4ee] bg-[#ffffff] px-4 text-sm text-[#17213b] outline-none transition placeholder:text-[#9aa4b7] hover:border-[#c9d0de] focus:border-[#6e5af0] focus:ring-4 focus:ring-[#6e5af0]/12";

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

  return (
    <main className="flex min-h-screen flex-col bg-[#f6f8fc] text-[#17213b] lg:flex-row">
      <section className="flex flex-1 flex-col justify-between gap-12 px-6 py-8 sm:px-12 lg:max-w-[560px] lg:bg-[#ffffff] lg:px-16 lg:py-10">
        <a href="/login" className="flex w-fit items-center gap-3" aria-label="CloudWise evaluator sign in">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6e5af0] text-[#ffffff]">
            <Cloud size={20} aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-lg font-bold leading-tight tracking-tight">cloudwise</span>
            <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#75809a]">cloud intelligence</span>
          </span>
        </a>

        <div className="flex w-full max-w-sm flex-col self-center lg:self-start">
          <span className="flex w-fit items-center gap-2 rounded-full bg-[#6e5af0]/10 px-3 py-1 text-xs font-semibold text-[#5a46dc]">
            <ShieldCheck size={14} aria-hidden="true" />
            Evaluator access
          </span>
          <h1 className="mt-5 text-balance text-3xl font-bold tracking-[-.03em]">Evaluator sign in</h1>
          <p className="mt-2 text-pretty text-sm leading-6 text-[#75809a]">
            Use the demo credentials provided by the project team.
          </p>

          <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <label htmlFor="username" className="text-sm font-semibold">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                maxLength={160}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className={inputClass}
                placeholder="Enter demo username"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  maxLength={512}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${inputClass} pr-12`}
                  placeholder="Enter demo password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-[#75809a] transition hover:text-[#17213b] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6e5af0]"
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-[#f5c9c9] bg-[#fdf2f2] px-4 py-3 text-sm leading-6 text-[#b42323]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="group mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#17213b] px-4 text-sm font-semibold text-[#ffffff] transition hover:bg-[#6e5af0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e5af0] disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? "Signing in…" : "Sign in to CloudWise"}
              {!pending && <ArrowRight size={16} aria-hidden="true" className="transition group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="mt-6 text-xs leading-5 text-[#75809a]">
            Demo access only. Do not enter personal or production credentials.
          </p>
        </div>

        <p className="text-xs text-[#9aa4b7]">ABES Cloud Hackathon 2026 · Problem 2</p>
      </section>

      <section className="hidden flex-1 flex-col justify-center gap-10 border-l border-[#e9edf5] px-16 py-10 lg:flex">
        <div className="flex max-w-xl flex-col gap-4">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#6e5af0]">Cost and elasticity planning</p>
          <h2 className="text-balance text-4xl font-semibold leading-tight tracking-[-.04em] xl:text-5xl">
            Make cloud costs easier to understand.
          </h2>
          <p className="max-w-lg text-pretty text-base leading-7 text-[#75809a]">
            Compare service models, explore hourly capacity needs, and keep workload scenarios together.
          </p>
        </div>

        <figure className="flex max-w-xl flex-col gap-5 rounded-2xl border border-[#e9edf5] bg-[#ffffff] p-6 shadow-[0_10px_35px_rgba(31,45,89,.05)]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold">Hourly capacity</span>
              <span className="text-xs text-[#75809a]">Sample workload · 24 hours</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#75809a]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#6e5af0]" aria-hidden="true" />
                Demand
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#6e5af0]/15" aria-hidden="true" />
                Provisioned
              </span>
            </div>
          </div>

          <div className="flex h-44 items-end gap-1" aria-hidden="true">
            {hourlyDemand.map((demand, hour) => (
              <div
                key={hour}
                className="relative flex flex-1 items-end rounded-t-sm bg-[#6e5af0]/15"
                style={{ height: `${provisioned[hour]}%` }}
              >
                <div
                  className="login-bar w-full rounded-t-sm bg-[#6e5af0]"
                  style={{ height: `${(demand / provisioned[hour]) * 100}%`, animationDelay: `${hour * 28}ms` }}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-between font-mono text-[11px] text-[#9aa4b7]" aria-hidden="true">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>

          <figcaption className="border-t border-[#e9edf5] pt-4 text-sm leading-6 text-[#75809a]">
            Capacity scales in 4-hour steps to follow demand, instead of paying for the daily peak around the clock.
          </figcaption>
        </figure>
      </section>
    </main>
  );
}
