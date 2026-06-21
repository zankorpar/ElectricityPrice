"use client";
import { useEffect, useState } from "react";
import TariffConfigurator from "./TariffConfigurator";
import type { CustomTariffEntry, TariffType } from "@/types/prices";

interface Provider {
  id: string;
  name: string;
  country: string;
  currency: string;
  tariff_type?: TariffType;
}

interface Props {
  selected: string[];
  onChange: (ids: string[]) => void;
  flatRate: string;
  onFlatRateChange: (v: string) => void;
  customTariffs: CustomTariffEntry[];
  onCustomTariffsChange: (tariffs: CustomTariffEntry[]) => void;
}

const TARIFF_BADGE: Record<string, { label: string; class: string }> = {
  agile: { label: "Agile", class: "bg-blue-100 text-blue-700" },
  "day-night": { label: "Day/Night", class: "bg-purple-100 text-purple-700" },
  "day-night-peak": { label: "Day/Night/Peak", class: "bg-orange-100 text-orange-700" },
  custom: { label: "Custom", class: "bg-gray-100 text-gray-600" },
};

export default function ProviderSelector({
  selected,
  onChange,
  flatRate,
  onFlatRateChange,
  customTariffs,
  onCustomTariffsChange,
}: Props) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConfigurator, setShowConfigurator] = useState(false);

  useEffect(() => {
    fetch("/api/providers")
      .then((r) => r.json())
      .then((data) => { setProviders(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const toggle = (id: string) => {
    onChange(
      selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]
    );
  };

  const handleAddCustom = (tariff: CustomTariffEntry) => {
    const updated = [...customTariffs, tariff];
    onCustomTariffsChange(updated);
    onChange([...selected, tariff.id]);
    setShowConfigurator(false);
  };

  const removeCustom = (id: string) => {
    onCustomTariffsChange(customTariffs.filter((t) => t.id !== id));
    onChange(selected.filter((s) => s !== id));
  };

  const renderBadge = (type: string) => {
    const badge = TARIFF_BADGE[type] ?? TARIFF_BADGE["custom"];
    return (
      <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${badge.class}`}>
        {badge.label}
      </span>
    );
  };

  if (loading) return <p className="text-gray-400">Loading providers…</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-semibold text-gray-700 mb-3">Select providers to compare</p>
        <div className="space-y-2">
          {providers.map((p) => (
            <label key={p.id} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(p.id)}
                onChange={() => toggle(p.id)}
                className="w-5 h-5 accent-emerald-600"
              />
              <span className="text-gray-800">
                {p.name}
                <span className="ml-2 text-xs text-gray-400">{p.country} · {p.currency}</span>
                {p.tariff_type && renderBadge(p.tariff_type)}
              </span>
            </label>
          ))}

          {/* Custom tariffs */}
          {customTariffs.map((t) => (
            <div key={t.id} className="flex items-center gap-3">
              <label className="flex items-center gap-3 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={selected.includes(t.id)}
                  onChange={() => toggle(t.id)}
                  className="w-5 h-5 accent-emerald-600"
                />
                <span className="text-gray-800">
                  {t.name}
                  <span className="ml-2 text-xs text-gray-400">{t.currency}</span>
                  {renderBadge(t.config.tariffType)}
                </span>
              </label>
              <button
                type="button"
                onClick={() => removeCustom(t.id)}
                className="text-gray-400 hover:text-red-500 text-xs px-1"
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Add custom tariff */}
        {!showConfigurator && (
          <button
            type="button"
            onClick={() => setShowConfigurator(true)}
            className="mt-4 text-sm text-emerald-700 hover:text-emerald-600 font-medium flex items-center gap-1"
          >
            <span className="text-lg leading-none">＋</span> Add custom tariff
          </button>
        )}
        {showConfigurator && (
          <div className="mt-4">
            <TariffConfigurator
              onAdd={handleAddCustom}
              onCancel={() => setShowConfigurator(false)}
            />
          </div>
        )}
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-2">
          Your current flat rate (optional)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.001"
            min="0"
            placeholder="e.g. 0.28"
            value={flatRate}
            onChange={(e) => onFlatRateChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 w-40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="text-gray-500 text-sm">€ / kWh</span>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          We will show you exactly how much you would save or pay extra.
        </p>
      </div>
    </div>
  );
}
