"use client";
import { useState } from "react";
import type { BatteryConfig, DischargeStrategy, ChargeStrategy } from "@/types/battery";

interface Props {
  value: BatteryConfig | null;
  onChange: (config: BatteryConfig | null) => void;
}

const defaultConfig: BatteryConfig = {
  capacityKwh: 9,
  initialChargePercent: 100,
  dischargeStrategy: "dynamic",
  dischargeFrom: "17:00",
  dischargeTo: "21:00",
  chargeStrategy: "dynamic",
  chargeFrom: "01:00",
  chargeTo: "06:00",
};

export default function BatteryConfig({ value, onChange }: Props) {
  const [enabled, setEnabled] = useState(false);
  const cfg = value ?? defaultConfig;

  const update = (patch: Partial<BatteryConfig>) => onChange({ ...cfg, ...patch });

  const toggle = () => {
    setEnabled(!enabled);
    onChange(!enabled ? defaultConfig : null);
  };

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white">
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={enabled} onChange={toggle} className="w-5 h-5 accent-emerald-600" />
        <span className="font-semibold text-gray-800">Add battery storage simulation</span>
      </label>

      {enabled && (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity (kWh)</label>
              <input
                type="number" min="0.1" step="0.1"
                value={cfg.capacityKwh}
                onChange={(e) => update({ capacityKwh: parseFloat(e.target.value) })}
                className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Initial charge ({cfg.initialChargePercent}%)
              </label>
              <input
                type="range" min="0" max="100"
                value={cfg.initialChargePercent}
                onChange={(e) => update({ initialChargePercent: parseInt(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          {/* Discharge strategy */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Discharge strategy</p>
            <div className="space-y-2">
              {(["peak", "timeslot", "dynamic"] as DischargeStrategy[]).map((s) => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="discharge" value={s} checked={cfg.dischargeStrategy === s}
                    onChange={() => update({ dischargeStrategy: s })} className="accent-emerald-600" />
                  <span className="text-sm text-gray-700">
                    {s === "peak" && "Peak hours (user-defined time window)"}
                    {s === "timeslot" && "Selected time slot"}
                    {s === "dynamic" && "Dynamic — discharge when price is high"}
                  </span>
                </label>
              ))}
            </div>
            {(cfg.dischargeStrategy === "peak" || cfg.dischargeStrategy === "timeslot") && (
              <div className="flex gap-3 mt-3 items-center">
                <input type="time" value={cfg.dischargeFrom ?? "17:00"}
                  onChange={(e) => update({ dischargeFrom: e.target.value })}
                  className="border border-gray-300 rounded px-2 py-1 text-sm" />
                <span className="text-gray-400">to</span>
                <input type="time" value={cfg.dischargeTo ?? "21:00"}
                  onChange={(e) => update({ dischargeTo: e.target.value })}
                  className="border border-gray-300 rounded px-2 py-1 text-sm" />
              </div>
            )}
            {cfg.dischargeStrategy === "dynamic" && (
              <div className="mt-3 flex items-center gap-2">
                <label className="text-sm text-gray-600">Override threshold (€/kWh):</label>
                <input type="number" step="0.001" min="0" placeholder="auto"
                  value={cfg.dischargeThresholdOverride ?? ""}
                  onChange={(e) => update({ dischargeThresholdOverride: e.target.value ? parseFloat(e.target.value) : undefined })}
                  className="border border-gray-300 rounded px-2 py-1 w-28 text-sm" />
              </div>
            )}
          </div>

          {/* Charge strategy */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Charge strategy</p>
            <div className="space-y-2">
              {(["timeslot", "dynamic", "solar"] as ChargeStrategy[]).map((s) => (
                <label key={s} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="charge" value={s} checked={cfg.chargeStrategy === s}
                    onChange={() => update({ chargeStrategy: s })} className="accent-emerald-600" />
                  <span className="text-sm text-gray-700">
                    {s === "timeslot" && "Selected time slot"}
                    {s === "dynamic" && "Dynamic — charge when price is low"}
                    {s === "solar" && "Ignore charging (solar panels) — battery resets to initial % each day"}
                  </span>
                </label>
              ))}
            </div>
            {cfg.chargeStrategy === "timeslot" && (
              <div className="flex gap-3 mt-3 items-center">
                <input type="time" value={cfg.chargeFrom ?? "01:00"}
                  onChange={(e) => update({ chargeFrom: e.target.value })}
                  className="border border-gray-300 rounded px-2 py-1 text-sm" />
                <span className="text-gray-400">to</span>
                <input type="time" value={cfg.chargeTo ?? "06:00"}
                  onChange={(e) => update({ chargeTo: e.target.value })}
                  className="border border-gray-300 rounded px-2 py-1 text-sm" />
              </div>
            )}
            {cfg.chargeStrategy === "dynamic" && (
              <div className="mt-3 flex items-center gap-2">
                <label className="text-sm text-gray-600">Override threshold (€/kWh):</label>
                <input type="number" step="0.001" min="0" placeholder="auto"
                  value={cfg.chargeThresholdOverride ?? ""}
                  onChange={(e) => update({ chargeThresholdOverride: e.target.value ? parseFloat(e.target.value) : undefined })}
                  className="border border-gray-300 rounded px-2 py-1 w-28 text-sm" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
