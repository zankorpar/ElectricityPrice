export interface PriceSlot {
  interval_start: string;
  interval_end: string;
  price_per_kwh: number;
}

export type TariffType = "agile" | "day-night" | "day-night-peak";

export interface TariffBand {
  /** "day", "night", or "peak" */
  name: string;
  ratePerKwh: number;
  /** UTC hour 0–23 the band starts (inclusive) */
  startHour: number;
  /** UTC hour 0–23 the band ends (exclusive).
   *  When startHour > endHour the band wraps midnight (e.g. night: 23–08). */
  endHour: number;
}

export interface FixedTariffConfig {
  tariffType: Exclude<TariffType, "agile">;
  bands: TariffBand[];
}

export interface CustomTariffEntry {
  id: string;
  name: string;
  currency: string;
  config: FixedTariffConfig;
}
