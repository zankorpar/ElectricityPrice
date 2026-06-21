"use client";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";

const data = [
  { time: "Mon 00:00", dynamic: 8, flat: 28 },
  { time: "Mon 06:00", dynamic: 12, flat: 28 },
  { time: "Mon 12:00", dynamic: 22, flat: 28 },
  { time: "Mon 18:00", dynamic: 38, flat: 28 },
  { time: "Tue 00:00", dynamic: 6, flat: 28 },
  { time: "Tue 06:00", dynamic: 14, flat: 28 },
  { time: "Tue 12:00", dynamic: 19, flat: 28 },
  { time: "Tue 18:00", dynamic: 42, flat: 28 },
  { time: "Wed 00:00", dynamic: 5, flat: 28 },
  { time: "Wed 06:00", dynamic: 10, flat: 28 },
  { time: "Wed 12:00", dynamic: 25, flat: 28 },
  { time: "Wed 18:00", dynamic: 35, flat: 28 },
];

export default function DemoPriceLineChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="time" tick={{ fontSize: 11 }} interval={2} />
        <YAxis tick={{ fontSize: 12 }} unit="c" />
        <Tooltip formatter={(v, n) => [`${v}c/kWh`, n]} />
        <Legend />
        <Line type="monotone" dataKey="dynamic" stroke="#10b981" strokeWidth={2} dot={false} name="Dynamic price" />
        <Line type="monotone" dataKey="flat" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Your flat rate" />
      </LineChart>
    </ResponsiveContainer>
  );
}
