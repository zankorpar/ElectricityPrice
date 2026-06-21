"use client";
import { useState } from "react";
import ProviderSelector from "./ProviderSelector";
import FileUpload from "./FileUpload";
import DataPreview from "./DataPreview";
import BatteryConfigComponent from "./BatteryConfig";
import LoadingSpinner from "./LoadingSpinner";
import SummaryCards from "./SummaryCards";
import CostChart from "./CostChart";
import SavingsChart from "./SavingsChart";
import ExportButton from "./ExportButton";
import type { ConsumptionRow } from "@/types/consumption";
import type { PriceSlot, CustomTariffEntry } from "@/types/prices";
import type { BatteryConfig } from "@/types/battery";
import type { CalculationResult } from "@/lib/calculator";
import { calculate } from "@/lib/calculator";
import { generateFixedTariffSlots } from "@/lib/tariff-generator";
import { getSessionId } from "@/lib/session";

type Step = "providers" | "upload" | "battery" | "loading" | "results";

const LOADING_MESSAGES = [
  "Reading your meter data…",
  "Fetching electricity prices…",
  "Calculating your costs…",
];

export default function CalculatorFlow() {
  const [step, setStep] = useState<Step>("providers");
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);

  const [selectedProviders, setSelectedProviders] = useState<string[]>([]);
  const [customTariffs, setCustomTariffs] = useState<CustomTariffEntry[]>([]);
  const [flatRate, setFlatRate] = useState("");
  const [rows, setRows] = useState<ConsumptionRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [batteryConfig, setBatteryConfig] = useState<BatteryConfig | null>(null);
  const [results, setResults] = useState<CalculationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFilesParsed = (parsed: ConsumptionRow[], name: string) => {
    setRows(parsed);
    setFileName(name);
  };

  const runCalculation = async () => {
    if (rows.length === 0 || selectedProviders.length === 0) return;

    setStep("loading");
    setError(null);

    try {
      const from = rows[0].timestamp.toISOString().split("T")[0];
      const to = rows[rows.length - 1].timestamp.toISOString().split("T")[0];

      setLoadingMsg(LOADING_MESSAGES[1]);

      const customTariffMap = new Map(customTariffs.map((t) => [t.id, t]));

      const priceData = await Promise.all(
        selectedProviders.map(async (id): Promise<[string, PriceSlot[]]> => {
          const custom = customTariffMap.get(id);
          if (custom) {
            // Generate slots in-memory for custom tariffs — no API call needed
            const slots = generateFixedTariffSlots(from, to, custom.config, 30);
            return [id, slots];
          }
          const res = await fetch(
            `/api/prices?provider_id=${encodeURIComponent(id)}&from=${from}&to=${to}`
          );
          if (!res.ok) throw new Error(`Failed to fetch prices for ${id}`);
          return [id, await res.json()];
        })
      );

      setLoadingMsg(LOADING_MESSAGES[2]);

      const calcResults = priceData.map(([id, slots]) =>
        calculate(rows, slots, id, batteryConfig ?? undefined)
      );

      setResults(calcResults);

      // Fire-and-forget analytics
      const flatRateNum = flatRate ? parseFloat(flatRate) : null;
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: getSessionId(),
          providers_selected: selectedProviders,
          date_range_from: from,
          date_range_to: to,
          file_type: fileName.endsWith(".csv") ? "csv" : "xlsx",
          row_count: rows.length,
          flat_rate_entered: flatRateNum,
          battery_used: batteryConfig !== null,
          battery_capacity_kwh: batteryConfig?.capacityKwh ?? null,
          discharge_strategy: batteryConfig?.dischargeStrategy ?? null,
          charge_strategy: batteryConfig?.chargeStrategy ?? null,
        }),
      }).catch(() => {});

      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Calculation failed.");
      setStep("battery");
    }
  };

  const flatRateNum = flatRate ? parseFloat(flatRate) : null;
  const totalKwh = rows.reduce((sum, r) => sum + r.kwh, 0);

  const stepLabel = (s: Step, label: string, active: Step) => (
    <span className={`text-sm font-medium ${s === active ? "text-emerald-700" : "text-gray-400"}`}>
      {label}
    </span>
  );

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      {step !== "loading" && step !== "results" && (
        <div className="flex gap-6 border-b pb-4">
          {stepLabel("providers", "1. Select providers", step)}
          {stepLabel("upload", "2. Upload data", step)}
          {stepLabel("battery", "3. Battery (optional)", step)}
        </div>
      )}

      {/* Step 1 — Providers */}
      {step === "providers" && (
        <div className="space-y-6">
          <ProviderSelector
            selected={selectedProviders}
            onChange={setSelectedProviders}
            flatRate={flatRate}
            onFlatRateChange={setFlatRate}
            customTariffs={customTariffs}
            onCustomTariffsChange={setCustomTariffs}
          />
          <button
            disabled={selectedProviders.length === 0}
            onClick={() => setStep("upload")}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Next: Upload your data →
          </button>
        </div>
      )}

      {/* Step 2 — Upload */}
      {step === "upload" && (
        <div className="space-y-5">
          <FileUpload onParsed={handleFilesParsed} />
          {rows.length > 0 && <DataPreview rows={rows} fileName={fileName} />}
          <div className="flex gap-3">
            <button onClick={() => setStep("providers")} className="text-gray-500 hover:text-gray-700 text-sm">
              ← Back
            </button>
            <button
              disabled={rows.length === 0}
              onClick={() => setStep("battery")}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
            >
              Next: Battery options →
            </button>
          </div>
        </div>
      )}

      {/* Step 2.5 — Battery */}
      {step === "battery" && (
        <div className="space-y-5">
          <BatteryConfigComponent value={batteryConfig} onChange={setBatteryConfig} />
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button onClick={() => setStep("upload")} className="text-gray-500 hover:text-gray-700 text-sm">
              ← Back
            </button>
            <button
              onClick={runCalculation}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
            >
              Calculate →
            </button>
          </div>
        </div>
      )}

      {/* Loading */}
      {step === "loading" && <LoadingSpinner message={loadingMsg} />}

      {/* Results */}
      {step === "results" && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800">Your Results</h2>
            <button
              onClick={() => { setStep("providers"); setResults([]); setRows([]); }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Start over
            </button>
          </div>

          <SummaryCards results={results} flatRate={flatRateNum} totalKwh={totalKwh} />

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Daily cost breakdown</h3>
            <CostChart results={results} flatRate={flatRateNum} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Savings analysis</h3>
            <SavingsChart results={results} flatRate={flatRateNum} totalKwh={totalKwh} />
          </div>

          <ExportButton results={results} flatRate={flatRateNum} totalKwh={totalKwh} />
        </div>
      )}
    </div>
  );
}
