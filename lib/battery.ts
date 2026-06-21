import type { ConsumptionRow } from "@/types/consumption";
import type { PriceSlot } from "@/types/prices";
import type { BatteryConfig } from "@/types/battery";
import { resolveDischargeSlots, resolveChargeSlots } from "./battery-strategies";

const EFFICIENCY = 0.9;

export interface BatterySimulationResult {
  totalCost: number;
  dailyCosts: Map<string, number>;
}

export function runBatterySimulation(
  consumption: ConsumptionRow[],
  priceSlots: PriceSlot[],
  config: BatteryConfig
): BatterySimulationResult {
  const slotMap = new Map<number, number>();
  for (const slot of priceSlots) {
    slotMap.set(new Date(slot.interval_start).getTime(), slot.price_per_kwh);
  }

  // Group price slots by date for dynamic thresholds
  const slotsByDate = groupSlotsByDate(priceSlots);

  let chargeKwh = config.capacityKwh * (config.initialChargePercent / 100);
  let totalCost = 0;
  const dailyCosts = new Map<string, number>();

  // Group consumption by date for solar reset
  const daysSeen = new Set<string>();

  for (const row of consumption) {
    const dateKey = row.timestamp.toISOString().split("T")[0];
    const slotStart = floorToSlot(row.timestamp, 30);
    const price = slotMap.get(slotStart.getTime()) ?? 0;

    // Solar: reset charge at start of each new day
    if (config.chargeStrategy === "solar" && !daysSeen.has(dateKey)) {
      chargeKwh = config.capacityKwh * (config.initialChargePercent / 100);
    }
    daysSeen.add(dateKey);

    const todaySlots = slotsByDate.get(dateKey) ?? [];
    const isDischargeSlot = resolveDischargeSlots(
      slotStart,
      todaySlots,
      config
    );
    const isChargeSlot =
      config.chargeStrategy !== "solar" &&
      resolveChargeSlots(slotStart, todaySlots, config);

    let gridKwh = row.kwh;

    // Discharge: use battery to offset consumption
    if (isDischargeSlot && chargeKwh > 0) {
      const available = chargeKwh; // what's stored
      const canOffset = Math.min(available, row.kwh);
      gridKwh = row.kwh - canOffset;
      chargeKwh -= canOffset;
    }

    // Charge: draw from grid to charge battery
    if (isChargeSlot && !isDischargeSlot) {
      const headroom = config.capacityKwh - chargeKwh;
      if (headroom > 0) {
        const chargeRate = config.maxChargeRateKw ?? config.capacityKwh;
        const maxThisSlot = chargeRate * 0.5; // 30-min slot
        const gridCharge = Math.min(headroom / EFFICIENCY, maxThisSlot);
        chargeKwh += gridCharge * EFFICIENCY;
        gridKwh += gridCharge;
      }
    }

    const slotCost = gridKwh * price;
    totalCost += slotCost;
    dailyCosts.set(dateKey, (dailyCosts.get(dateKey) ?? 0) + slotCost);
  }

  return { totalCost, dailyCosts };
}

function floorToSlot(date: Date, slotMinutes: number): Date {
  const ms = date.getTime();
  const slotMs = slotMinutes * 60 * 1000;
  return new Date(Math.floor(ms / slotMs) * slotMs);
}

function groupSlotsByDate(slots: PriceSlot[]): Map<string, PriceSlot[]> {
  const map = new Map<string, PriceSlot[]>();
  for (const slot of slots) {
    const date = slot.interval_start.split("T")[0];
    if (!map.has(date)) map.set(date, []);
    map.get(date)!.push(slot);
  }
  return map;
}
