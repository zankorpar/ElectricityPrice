import type { ConsumptionRow } from "@/types/consumption";
import type { PriceSlot } from "@/types/prices";
import type { BatteryConfig } from "@/types/battery";
import { runBatterySimulation } from "./battery";

export interface DailyResult {
  date: string;
  cost: number;
  costWithBattery: number | null;
  kwh: number;
}

export interface CalculationResult {
  providerId: string;
  totalCost: number;
  totalCostWithBattery: number | null;
  totalKwh: number;
  avgPricePerKwh: number;
  dailyResults: DailyResult[];
  missingSlots: number;
}

export function calculate(
  consumption: ConsumptionRow[],
  priceSlots: PriceSlot[],
  providerId: string,
  batteryConfig?: BatteryConfig
): CalculationResult {
  // Build a lookup map: slot start (rounded to nearest 30 min) → price
  const slotMap = new Map<number, number>();
  for (const slot of priceSlots) {
    slotMap.set(new Date(slot.interval_start).getTime(), slot.price_per_kwh);
  }

  let totalCost = 0;
  let totalKwh = 0;
  let missingSlots = 0;
  const dailyMap = new Map<string, { cost: number; kwh: number }>();

  for (const row of consumption) {
    const slotStart = floorToSlot(row.timestamp, 30);
    const price = slotMap.get(slotStart.getTime());
    const dateKey = row.timestamp.toISOString().split("T")[0];

    if (!dailyMap.has(dateKey)) dailyMap.set(dateKey, { cost: 0, kwh: 0 });
    const day = dailyMap.get(dateKey)!;

    if (price === undefined) {
      missingSlots++;
    } else {
      const cost = row.kwh * price;
      totalCost += cost;
      day.cost += cost;
    }
    totalKwh += row.kwh;
    day.kwh += row.kwh;
  }

  const dailyResults: DailyResult[] = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { cost, kwh }]) => ({
      date,
      cost,
      costWithBattery: null,
      kwh,
    }));

  // Battery simulation
  let totalCostWithBattery: number | null = null;
  if (batteryConfig) {
    const batteryResult = runBatterySimulation(consumption, priceSlots, batteryConfig);
    totalCostWithBattery = batteryResult.totalCost;

    for (const day of dailyResults) {
      const batteryDay = batteryResult.dailyCosts.get(day.date);
      day.costWithBattery = batteryDay ?? day.cost;
    }
  }

  return {
    providerId,
    totalCost,
    totalCostWithBattery,
    totalKwh,
    avgPricePerKwh: totalKwh > 0 ? totalCost / totalKwh : 0,
    dailyResults,
    missingSlots,
  };
}

function floorToSlot(date: Date, slotMinutes: number): Date {
  const ms = date.getTime();
  const slotMs = slotMinutes * 60 * 1000;
  return new Date(Math.floor(ms / slotMs) * slotMs);
}
