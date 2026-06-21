"use client";
import type { CalculationResult } from "@/lib/calculator";

interface Props {
  results: CalculationResult[];
  flatRate: number | null;
  totalKwh: number;
}

export default function ExportButton({ results, flatRate, totalKwh }: Props) {
  const handleExport = () => {
    const rows: string[][] = [
      ["Date", ...results.flatMap((r) => [r.providerId, `${r.providerId} + battery`]), "Flat rate (€)", "kWh"],
    ];

    const allDates = Array.from(
      new Set(results.flatMap((r) => r.dailyResults.map((d) => d.date)))
    ).sort();

    for (const date of allDates) {
      const kwh = results[0]?.dailyResults.find((d) => d.date === date)?.kwh ?? 0;
      const row: string[] = [date];
      for (const r of results) {
        const day = r.dailyResults.find((d) => d.date === date);
        row.push(day?.cost.toFixed(4) ?? "");
        row.push(day?.costWithBattery?.toFixed(4) ?? "");
      }
      row.push(flatRate != null ? (kwh * flatRate).toFixed(4) : "");
      row.push(kwh.toFixed(4));
      rows.push(row);
    }

    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "electricity-calculation.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 font-medium px-5 py-2 rounded-lg hover:bg-gray-50 transition-colors"
    >
      ↓ Download results as CSV
    </button>
  );
}
