"use client";

import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const downtime = [
  { day: "Mon", hours: 1.2 }, { day: "Tue", hours: 0.6 }, { day: "Wed", hours: 2.4 },
  { day: "Thu", hours: 0.9 }, { day: "Fri", hours: 1.6 }, { day: "Sat", hours: 0.5 }, { day: "Sun", hours: 1.1 },
];

export function DowntimeChart() {
  return <ResponsiveContainer width="100%" height="100%"><AreaChart data={downtime} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
    <defs><linearGradient id="downtimeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} /><stop offset="95%" stopColor="var(--accent)" stopOpacity={0} /></linearGradient></defs>
    <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
    <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
    <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }} />
    <Area type="monotone" dataKey="hours" stroke="var(--accent)" strokeWidth={2.5} fill="url(#downtimeFill)" />
  </AreaChart></ResponsiveContainer>;
}

export function WorkStatusChart({ values }: { values: number[] }) {
  const data = [{ name: "Open", value: values[0] }, { name: "In progress", value: values[1] }, { name: "On hold", value: values[2] }, { name: "Completed", value: values[3] }];
  const colors = ["#f97316", "#3b82f6", "#eab308", "#14b8a6"];
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="91%" paddingAngle={4} stroke="none">{data.map((entry, i) => <Cell key={entry.name} fill={colors[i]} />)}</Pie><Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)" }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{total}</strong><span>work orders</span></div></div>;
}
