"use client";
import { useState } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import type { CalculationResult } from "@/lib/calculator";

interface Props {
  results: CalculationResult[];
  flatRate: number | null;
  totalKwh: number;
}

type Tab = "daily" | "cumulative" | "monthly" | "comparison";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

const TABS: { id: Tab; label: string }[] = [
  { id: "daily",       label: "Daily" },
  { id: "cumulative",  label: "Cumulative" },
  { id: "monthly",     label: "Monthly" },
  { id: "comparison",  label: "Comparison" },
];

export default function SavingsChart({ results, flatRate, totalKwh }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>(flatRate != null ? "daily" : "comparison");

  if (results.length === 0) return null;

  const allDates = Array.from(
    new Set(results.flatMap((r) => r.dailyResults.map((d) => d.date)))
  ).sort();

  // ── Daily savings (requires flatRate) ────────────────────────────────────
  const dailyData = allDates.map((date) => {
    const point: Record<string, string | number> = { date: date.slice(5) };
    for (const r of results) {
      const day = r.dailyResults.find((d) => d.date === date);
      if (day && flatRate != null) {
        const flatDay = day.kwh * flatRate;
        point[r.providerId] = parseFloat((flatDay - day.cost).toFixed(4));
      }
    }
    return point;
  });

  // ── Cumulative savings ───────────────────────────────────────────────────
  const runningTotals: Record<string, number> = {};
  for (const r of results) runningTotals[r.providerId] = 0;

  const cumulativeData = allDates.map((date) => {
    const point: Record<string, string | number> = { date: date.slice(5) };
    for (const r of results) {
      const day = r.dailyResults.find((d) => d.date === date);
      if (day && flatRate != null) {
        runningTotals[r.providerId] += day.kwh * flatRate - day.cost;
        point[r.providerId] = parseFloat(runningTotals[r.providerId].toFixed(4));
      }
    }
    return point;
  });

  // ── Monthly aggregates ───────────────────────────────────────────────────
  const monthMap = new Map<string, Record<string, number>>();
  for (const date of allDates) {
    const month = date.slice(0, 7); // YYYY-MM
    if (!monthMap.has(month)) monthMap.set(month, {});
    const bucket = monthMap.get(month)!;
    for (const r of results) {
      const day = r.dailyResults.find((d) => d.date === date);
      if (!day) continue;
      bucket[r.providerId] = (bucket[r.providerId] ?? 0) + day.cost;
      bucket["flat_rate"] = (bucket["flat_rate"] ?? 0) + (flatRate != null ? day.kwh * flatRate : 0);
    }
  }
  const monthlyData = Array.from(monthMap.entries()).map(([month, vals]) => ({
    month: month.slice(5), // MM
    ...vals,
  }));

  // ── Comparison: totals ───────────────────────────────────────────────────
  const comparisonData = [
    ...results.map((r, i) => ({
      name: r.providerId,
      cost: parseFloat(r.totalCost.toFixed(2)),
      fill: COLORS[i % COLORS.length],
    })),
    ...(flatRate != null
      ? [{ name: "Flat rate", cost: parseFloat((totalKwh * flatRate).toFixed(2)), fill: "#94a3b8" }]
      : []),
  ];

  const fmt = (v: number) => `€${v.toFixed(2)}`;
  const tickInterval = Math.max(1, Math.floor(allDates.length / 8));

  const noFlatRateNotice = (
    <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mt-2">
      Enter a flat rate above to see savings for this tab.
    </p>
  );

  return (
    <div className="space-y-4">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === t.id
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Daily */}
      {activeTab === "daily" && (
        <>
          {flatRate == null ? noFlatRateNotice : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={dailyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={tickInterval} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={fmt} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                {results.map((r, i) => (
                  <Line
                    key={r.providerId}
                    type="monotone"
                    dataKey={r.providerId}
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                    name={`${r.providerId} savings`}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </>
      )}

      {/* Cumulative */}
      {activeTab === "cumulative" && (
        <>
          {flatRate == null ? noFlatRateNotice : (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={cumulativeData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  {results.map((r, i) => (
                    <linearGradient key={r.providerId} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={tickInterval} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={fmt} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                {results.map((r, i) => (
                  <Area
                    key={r.providerId}
                    type="monotone"
                    dataKey={r.providerId}
                    stroke={COLORS[i % COLORS.length]}
                    fill={`url(#grad-${i})`}
                    strokeWidth={2}
                    dot={false}
                    name={`${r.providerId} cumulative`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </>
      )}

      {/* Monthly */}
      {activeTab === "monthly" && (
        <>
          {flatRate == null ? noFlatRateNotice : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={fmt} />
                <Tooltip formatter={(v: number) => fmt(v)} />
                <Legend />
                {results.map((r, i) => (
                  <Bar
                    key={r.providerId}
                    dataKey={r.providerId}
                    fill={COLORS[i % COLORS.length]}
                    radius={[3, 3, 0, 0]}
                    name={r.providerId}
                  />
                ))}
                <Bar dataKey="flat_rate" fill="#94a3b8" radius={[3, 3, 0, 0]} name="Flat rate" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </>
      )}

      {/* Comparison */}
      {activeTab === "comparison" && (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={comparisonData}
            layout="vertical"
            margin={{ top: 4, right: 32, left: 16, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={fmt} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={160} />
            <Tooltip formatter={(v: number) => fmt(v)} />
            <Bar dataKey="cost" radius={[0, 4, 4, 0]}>
              {comparisonData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
