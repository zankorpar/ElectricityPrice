"use client";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import type { CalculationResult } from "@/lib/calculator";

interface Props {
  results: CalculationResult[];
  flatRate: number | null;
}

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"];

export default function CostChart({ results, flatRate }: Props) {
  if (results.length === 0) return null;

  // Merge all dates
  const allDates = Array.from(
    new Set(results.flatMap((r) => r.dailyResults.map((d) => d.date)))
  ).sort();

  const data = allDates.map((date) => {
    const point: Record<string, string | number> = { date: date.slice(5) }; // MM-DD
    for (const r of results) {
      const day = r.dailyResults.find((d) => d.date === date);
      point[r.providerId] = day?.cost ?? 0;
      if (day?.costWithBattery != null) {
        point[`${r.providerId}_battery`] = day.costWithBattery;
      }
    }
    if (flatRate != null) {
      const kwh = results[0]?.dailyResults.find((d) => d.date === date)?.kwh ?? 0;
      point["flat_rate"] = kwh * flatRate;
    }
    return point;
  });

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={Math.floor(allDates.length / 8)} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `€${v.toFixed(2)}`} />
        <Tooltip formatter={(v: number) => `€${v.toFixed(4)}`} />
        <Legend />
        {results.map((r, i) => (
          <Line
            key={r.providerId}
            type="monotone"
            dataKey={r.providerId}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            dot={false}
            name={r.providerId}
          />
        ))}
        {results.map((r, i) =>
          r.totalCostWithBattery != null ? (
            <Line
              key={`${r.providerId}_battery`}
              type="monotone"
              dataKey={`${r.providerId}_battery`}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={1.5}
              strokeDasharray="4 2"
              dot={false}
              name={`${r.providerId} + battery`}
            />
          ) : null
        )}
        {flatRate != null && (
          <Line
            type="monotone"
            dataKey="flat_rate"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={false}
            name="Flat rate"
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
