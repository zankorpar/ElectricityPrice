"use client";
import { useState } from "react";
import type { TariffType, TariffBand, FixedTariffConfig, CustomTariffEntry } from "@/types/prices";

interface Props {
  onAdd: (tariff: CustomTariffEntry) => void;
  onCancel: () => void;
}

const DEFAULT_BANDS: Record<Exclude<TariffType, "agile">, TariffBand[]> = {
  "day-night": [
    { name: "night", ratePerKwh: 0.16, startHour: 23, endHour: 8 },
    { name: "day",   ratePerKwh: 0.28, startHour: 8,  endHour: 23 },
  ],
  "day-night-peak": [
    { name: "night", ratePerKwh: 0.16, startHour: 23, endHour: 8 },
    { name: "peak",  ratePerKwh: 0.42, startHour: 17, endHour: 19 },
    { name: "day",   ratePerKwh: 0.28, startHour: 8,  endHour: 23 },
  ],
};

const TARIFF_LABELS: Record<Exclude<TariffType, "agile">, string> = {
  "day-night": "Day / Night",
  "day-night-peak": "Day / Night / Peak",
};

let customIdCounter = 0;

export default function TariffConfigurator({ onAdd, onCancel }: Props) {
  const [displayName, setDisplayName] = useState("My Custom Tariff");
  const [currency, setCurrency] = useState("EUR");
  const [tariffType, setTariffType] = useState<Exclude<TariffType, "agile">>("day-night");
  const [bands, setBands] = useState<TariffBand[]>(DEFAULT_BANDS["day-night"]);
  const [errors, setErrors] = useState<string[]>([]);

  const handleTypeChange = (t: Exclude<TariffType, "agile">) => {
    setTariffType(t);
    setBands(DEFAULT_BANDS[t].map((b) => ({ ...b })));
    setErrors([]);
  };

  const updateBand = (index: number, field: keyof TariffBand, raw: string) => {
    setBands((prev) =>
      prev.map((b, i) => {
        if (i !== index) return b;
        if (field === "name") return { ...b, name: raw };
        const num = parseFloat(raw);
        if (!isNaN(num)) return { ...b, [field]: field === "ratePerKwh" ? num : Math.max(0, Math.min(23, Math.round(num))) };
        return b;
      })
    );
  };

  const validate = (): string[] => {
    const errs: string[] = [];
    if (!displayName.trim()) errs.push("Tariff name is required.");
    const dayBand = bands.find((b) => b.name === "day");
    if (!dayBand) errs.push("A band named \"day\" is required as the default fallback.");
    for (const b of bands) {
      if (b.ratePerKwh <= 0) errs.push(`Rate for "${b.name}" must be greater than 0.`);
    }
    return errs;
  };

  const handleAdd = () => {
    const errs = validate();
    if (errs.length > 0) { setErrors(errs); return; }
    customIdCounter += 1;
    const config: FixedTariffConfig = { tariffType, bands };
    const entry: CustomTariffEntry = {
      id: `custom-${tariffType}-${customIdCounter}`,
      name: displayName.trim(),
      currency,
      config,
    };
    onAdd(entry);
  };

  return (
    <div className="border border-emerald-200 rounded-xl bg-emerald-50 p-5 space-y-5">
      <h4 className="font-semibold text-gray-800">Add custom tariff</h4>

      {/* Name + currency */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Tariff name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="EUR">EUR €</option>
            <option value="GBP">GBP £</option>
          </select>
        </div>
      </div>

      {/* Tariff type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tariff type</label>
        <div className="flex gap-3">
          {(Object.keys(TARIFF_LABELS) as Exclude<TariffType, "agile">[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTypeChange(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                tariffType === t
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-gray-700 border-gray-300 hover:border-emerald-400"
              }`}
            >
              {TARIFF_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Band table */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Rate bands</label>
        <p className="text-xs text-gray-400 mb-3">
          Hours are 0–23 (24h). Night bands that cross midnight should have
          Start &gt; End (e.g. Night: 23→08 means 23:00–08:00).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 text-xs uppercase tracking-wide">
                <th className="pb-2 pr-3">Band</th>
                <th className="pb-2 pr-3">Rate (per kWh)</th>
                <th className="pb-2 pr-3">Start hour</th>
                <th className="pb-2">End hour</th>
              </tr>
            </thead>
            <tbody className="space-y-2">
              {bands.map((band, i) => (
                <tr key={i}>
                  <td className="pr-3 py-1">
                    <input
                      value={band.name}
                      onChange={(e) => updateBand(i, "name", e.target.value)}
                      className="w-24 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 capitalize"
                      readOnly={band.name === "day"}
                    />
                  </td>
                  <td className="pr-3 py-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.0001"
                        min="0"
                        value={band.ratePerKwh}
                        onChange={(e) => updateBand(i, "ratePerKwh", e.target.value)}
                        className="w-28 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <span className="text-gray-400 text-xs">{currency}</span>
                    </div>
                  </td>
                  <td className="pr-3 py-1">
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={band.startHour}
                      onChange={(e) => updateBand(i, "startHour", e.target.value)}
                      className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="py-1">
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={band.endHour}
                      onChange={(e) => updateBand(i, "endHour", e.target.value)}
                      className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Validation errors */}
      {errors.length > 0 && (
        <ul className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 space-y-1">
          {errors.map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={handleAdd}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
        >
          Add tariff
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700 text-sm px-4 py-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
