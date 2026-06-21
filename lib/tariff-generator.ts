import type { PriceSlot, FixedTariffConfig, TariffBand } from "@/types/prices";

/**
 * Generate a full set of synthetic PriceSlots for a fixed-rate tariff
 * (day/night or day/night/peak) over the given date range.
 *
 * @param from  "YYYY-MM-DD" start date (inclusive)
 * @param to    "YYYY-MM-DD" end date (inclusive)
 * @param config  Tariff band configuration
 * @param slotMinutes  Slot length in minutes (e.g. 30)
 *
 * NOTE: Hour windows in TariffBand are treated as UTC hours. For most
 * European consumption files the timestamps are already local-time, so
 * results will be correct as long as the UI communicates this to the user.
 */
export function generateFixedTariffSlots(
  from: string,
  to: string,
  config: FixedTariffConfig,
  slotMinutes: number
): PriceSlot[] {
  const slots: PriceSlot[] = [];
  const slotMs = slotMinutes * 60 * 1000;

  const dayBand =
    config.bands.find((b) => b.name === "day") ??
    config.bands[config.bands.length - 1];

  const startMs = new Date(`${from}T00:00:00Z`).getTime();
  // Include the full last day (exclusive upper bound = start of day after `to`)
  const endMs =
    new Date(`${to}T00:00:00Z`).getTime() + 24 * 60 * 60 * 1000;

  for (let t = startMs; t < endMs; t += slotMs) {
    const slotStart = new Date(t);
    const slotEnd = new Date(t + slotMs);
    const hour = slotStart.getUTCHours();
    const band = findBandForHour(hour, config.bands, dayBand);
    slots.push({
      interval_start: slotStart.toISOString(),
      interval_end: slotEnd.toISOString(),
      price_per_kwh: band.ratePerKwh,
    });
  }

  return slots;
}

function findBandForHour(
  hour: number,
  bands: TariffBand[],
  dayBand: TariffBand
): TariffBand {
  // Check non-day bands sorted by ascending width so that narrower (higher
  // priority) bands like "peak" are checked before wider ones like "night".
  const nonDay = [...bands]
    .filter((b) => b.name !== "day")
    .sort((a, b) => bandHours(a) - bandHours(b));

  for (const band of nonDay) {
    if (hourInBand(hour, band)) return band;
  }
  return dayBand;
}

function hourInBand(hour: number, band: TariffBand): boolean {
  if (band.startHour === band.endHour) return false;
  if (band.startHour < band.endHour) {
    // Normal range e.g. 08–23
    return hour >= band.startHour && hour < band.endHour;
  }
  // Wrap-around range e.g. 23–08 (crosses midnight)
  return hour >= band.startHour || hour < band.endHour;
}

function bandHours(band: TariffBand): number {
  if (band.startHour < band.endHour) return band.endHour - band.startHour;
  return 24 - band.startHour + band.endHour;
}
