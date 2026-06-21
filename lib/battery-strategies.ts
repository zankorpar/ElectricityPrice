import type { PriceSlot } from "@/types/prices";
import type { BatteryConfig } from "@/types/battery";

/** Returns true if this slot should trigger battery discharge */
export function resolveDischargeSlots(
  slotStart: Date,
  todaySlots: PriceSlot[],
  config: BatteryConfig
): boolean {
  switch (config.dischargeStrategy) {
    case "peak":
    case "timeslot":
      return isInTimeWindow(slotStart, config.dischargeFrom!, config.dischargeTo!);
    case "dynamic": {
      const threshold = config.dischargeThresholdOverride
        ?? computePercentileThreshold(todaySlots, 0.75); // top 25%
      const slotPrice = todaySlots.find(
        (s) => new Date(s.interval_start).getTime() === slotStart.getTime()
      )?.price_per_kwh ?? 0;
      return slotPrice >= threshold;
    }
  }
}

/** Returns true if this slot should trigger battery charging from grid */
export function resolveChargeSlots(
  slotStart: Date,
  todaySlots: PriceSlot[],
  config: BatteryConfig
): boolean {
  switch (config.chargeStrategy) {
    case "timeslot":
      return isInTimeWindow(slotStart, config.chargeFrom!, config.chargeTo!);
    case "dynamic": {
      const threshold = config.chargeThresholdOverride
        ?? computePercentileThreshold(todaySlots, 0.25); // bottom 25%
      const slotPrice = todaySlots.find(
        (s) => new Date(s.interval_start).getTime() === slotStart.getTime()
      )?.price_per_kwh ?? Infinity;
      return slotPrice <= threshold;
    }
    case "solar":
      return false;
  }
}

/** Checks if a slot falls within a HH:MM–HH:MM window (same day) */
function isInTimeWindow(date: Date, from: string, to: string): boolean {
  const slotMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const [fh, fm] = from.split(":").map(Number);
  const [th, tm] = to.split(":").map(Number);
  const fromMinutes = fh * 60 + fm;
  const toMinutes = th * 60 + tm;
  return slotMinutes >= fromMinutes && slotMinutes < toMinutes;
}

/** Returns the price at a given percentile from today's sorted slots */
function computePercentileThreshold(slots: PriceSlot[], percentile: number): number {
  if (slots.length === 0) return 0;
  const sorted = [...slots].sort((a, b) => a.price_per_kwh - b.price_per_kwh);
  const idx = Math.floor(sorted.length * percentile);
  return sorted[Math.min(idx, sorted.length - 1)].price_per_kwh;
}
