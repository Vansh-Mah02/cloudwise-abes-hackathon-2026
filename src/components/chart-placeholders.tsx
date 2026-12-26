"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, Line, LineChart } from "recharts";

export function TrafficChartPlaceholder({ data = [] }: { data?: Array<{ hour: string; requestsPerSecond: number }> }) {
  return <div className="relative h-[220px] w-full">
    <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 8, right: 3, left: -22, bottom: 0 }}><defs><linearGradient id="trafficFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7464ed" stopOpacity={.22} /><stop offset="95%" stopColor="#7464ed" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#edf0f6" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="hour" tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} interval={3} /><YAxis tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="requestsPerSecond" name="Requests / second" stroke="#7464ed" strokeWidth={2} fill="url(#trafficFill)" /></AreaChart></ResponsiveContainer>
    {data.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="rounded-full border border-[#e9e8f8] bg-white/90 px-3 py-1.5 text-[10px] font-medium text-[#7e7a9e]">Traffic data appears after workload setup</span></div>}
  </div>;
}

export function CostChartPlaceholder({ data = [] }: { data?: Array<{ model: string; total: number }> }) {
  return <div className="relative h-[220px] w-full">
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 3, left: -20, bottom: 0 }}><CartesianGrid stroke="#edf0f6" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="model" tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={38} /><YAxis tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} /><Bar dataKey="total" name="Monthly cost" fill="#6e5af0" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer>
    {data.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="rounded-full border border-[#e9e8f8] bg-white/90 px-3 py-1.5 text-[10px] font-medium text-[#7e7a9e]">Run an estimate to compare costs</span></div>}
  </div>;
}

export function InstanceChartPlaceholder({ data = [], mode = "both" }: { data?: Array<{ hour: string; requiredInstances: number; fixedInstances?: number }>; mode?: "both" | "dynamic" | "fixed" }) {
  return <div className="relative h-[240px] w-full">
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 8, right: 3, left: -22, bottom: 0 }}><CartesianGrid stroke="#edf0f6" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="hour" tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} interval={3} /><YAxis allowDecimals={false} tick={{ fill: "#9ba5b7", fontSize: 9 }} axisLine={false} tickLine={false} /><Tooltip />{mode !== "fixed" && <Line type="stepAfter" dataKey="requiredInstances" name="Dynamic instances" stroke="#3e7ae9" strokeWidth={2} dot={false} />}{mode !== "dynamic" && <Line type="stepAfter" dataKey="fixedInstances" name="Fixed instances" stroke="#8e83dc" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />}</LineChart></ResponsiveContainer>
    {data.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="rounded-full border border-[#e5eaf4] bg-white/90 px-3 py-1.5 text-[10px] font-medium text-[#7e899d]">Configure traffic to simulate scaling</span></div>}
  </div>;
}
