"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type Point = { date: string; visitCount: number; avgDwellMinutes: number | null };

export default function VisitTrendChart({ data }: { data: Point[] }) {
  if (data.length === 0) {
    return <p className="py-12 text-center text-sm text-slate-400">Ma&apos;lumot yo&apos;q</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: "#64748b" }}
          tickFormatter={(v: string) => v.slice(5)}
        />
        <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip
          contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
          labelFormatter={(v) => `Sana: ${v}`}
          formatter={(value, name) => [value, name === "visitCount" ? "Tashriflar" : "O'rtacha vaqt (daq)"]}
        />
        <Line type="monotone" dataKey="visitCount" stroke="#0284c7" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
