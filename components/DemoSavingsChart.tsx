"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const data = [
  { month: "Jan", savings: 18 },
  { month: "Feb", savings: 24 },
  { month: "Mar", savings: 31 },
  { month: "Apr", savings: 41 },
  { month: "May", savings: 38 },
  { month: "Jun", savings: 22 },
  { month: "Jul", savings: 19 },
  { month: "Aug", savings: 21 },
  { month: "Sep", savings: 27 },
  { month: "Oct", savings: 35 },
  { month: "Nov", savings: 44 },
  { month: "Dec", savings: 29 },
];

export default function DemoSavingsChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} unit="€" />
        <Tooltip formatter={(v) => [`€${v}`, "Savings"]} />
        <Bar dataKey="savings" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
