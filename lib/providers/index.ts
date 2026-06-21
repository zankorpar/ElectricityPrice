import type { TariffType, FixedTariffConfig } from "@/types/prices";

export interface ProviderConfig {
  id: string;
  name: string;
  country: string;
  currency: string;
  slotMinutes: number;
  tariffType: TariffType;
  defaultTariffConfig?: FixedTariffConfig;
}

export const PROVIDERS: ProviderConfig[] = [
  {
    id: "octopus-agile-london",
    name: "Octopus Agile (London)",
    country: "GB",
    currency: "GBP",
    slotMinutes: 30,
    tariffType: "agile",
  },
  {
    id: "esb-nightsaver-ie",
    name: "ESB NightSaver (Ireland)",
    country: "IE",
    currency: "EUR",
    slotMinutes: 30,
    tariffType: "day-night",
    defaultTariffConfig: {
      tariffType: "day-night",
      bands: [
        { name: "night", ratePerKwh: 0.1339, startHour: 23, endHour: 8 },
        { name: "day",   ratePerKwh: 0.3557, startHour: 8,  endHour: 23 },
      ],
    },
  },
  {
    id: "energia-night-boost-ie",
    name: "Energia Night Boost (Ireland)",
    country: "IE",
    currency: "EUR",
    slotMinutes: 30,
    tariffType: "day-night",
    defaultTariffConfig: {
      tariffType: "day-night",
      bands: [
        { name: "night", ratePerKwh: 0.0997, startHour: 0,  endHour: 9 },
        { name: "day",   ratePerKwh: 0.3441, startHour: 9,  endHour: 0 },
      ],
    },
  },
  {
    id: "sse-airtricity-night-ie",
    name: "SSE Airtricity Night Boost (Ireland)",
    country: "IE",
    currency: "EUR",
    slotMinutes: 30,
    tariffType: "day-night",
    defaultTariffConfig: {
      tariffType: "day-night",
      bands: [
        { name: "night", ratePerKwh: 0.1289, startHour: 23, endHour: 8 },
        { name: "day",   ratePerKwh: 0.3580, startHour: 8,  endHour: 23 },
      ],
    },
  },
  {
    id: "octopus-go-uk",
    name: "Octopus Go (UK)",
    country: "GB",
    currency: "GBP",
    slotMinutes: 30,
    tariffType: "day-night",
    defaultTariffConfig: {
      tariffType: "day-night",
      bands: [
        { name: "night", ratePerKwh: 0.0750, startHour: 0, endHour: 6 },
        { name: "day",   ratePerKwh: 0.2450, startHour: 6, endHour: 0 },
      ],
    },
  },
];
