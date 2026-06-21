import type { CalculationResult } from "@/lib/calculator";

interface Props {
  results: CalculationResult[];
  flatRate: number | null;
  totalKwh: number;
}

export default function SummaryCards({ results, flatRate, totalKwh }: Props) {
  const flatCost = flatRate != null ? totalKwh * flatRate : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {results.map((r) => {
        const saving = flatCost != null ? flatCost - r.totalCost : null;
        const batteryExtraSaving =
          r.totalCostWithBattery != null ? r.totalCost - r.totalCostWithBattery : null;

        return (
          <div key={r.providerId} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-sm text-gray-400 mb-1 uppercase tracking-wide">{r.providerId}</p>
            <p className="text-3xl font-bold text-gray-900">
              {formatCurrency(r.totalCost)}
            </p>

            {r.totalCostWithBattery != null && (
              <p className="text-sm text-emerald-700 mt-1">
                With battery: {formatCurrency(r.totalCostWithBattery)}
                {batteryExtraSaving != null && (
                  <span className="ml-1 font-semibold">
                    ({batteryExtraSaving >= 0 ? "−" : "+"}{formatCurrency(Math.abs(batteryExtraSaving))} extra)
                  </span>
                )}
              </p>
            )}

            {saving != null && (
              <p className={`text-sm mt-2 font-medium ${saving >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                {saving >= 0
                  ? `You would save ${formatCurrency(saving)} vs flat rate`
                  : `You would pay ${formatCurrency(Math.abs(saving))} more vs flat rate`}
              </p>
            )}

            <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400 flex justify-between">
              <span>Avg {(r.avgPricePerKwh * 100).toFixed(2)}c/kWh</span>
              <span>{r.totalKwh.toFixed(0)} kWh total</span>
            </div>

            {r.missingSlots > 0 && (
              <p className="mt-2 text-xs text-amber-600">
                ⚠ {r.missingSlots} reading(s) had no matching price data.
              </p>
            )}
          </div>
        );
      })}

      {flatCost != null && (
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-400 mb-1 uppercase tracking-wide">Flat rate baseline</p>
          <p className="text-3xl font-bold text-gray-500">{formatCurrency(flatCost)}</p>
          <p className="text-xs text-gray-400 mt-3">{totalKwh.toFixed(0)} kWh × your flat rate</p>
        </div>
      )}
    </div>
  );
}

function formatCurrency(value: number): string {
  return value.toLocaleString("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
}
