export type DischargeStrategy = "peak" | "timeslot" | "dynamic";
export type ChargeStrategy = "timeslot" | "dynamic" | "solar";

export interface BatteryConfig {
  capacityKwh: number;
  initialChargePercent: number; // 0–100
  maxChargeRateKw?: number;

  dischargeStrategy: DischargeStrategy;
  dischargeFrom?: string; // "HH:MM" UTC
  dischargeTo?: string;   // "HH:MM" UTC
  dischargeThresholdOverride?: number; // price/kWh — overrides auto percentile

  chargeStrategy: ChargeStrategy;
  chargeFrom?: string;   // "HH:MM" UTC
  chargeTo?: string;     // "HH:MM" UTC
  chargeThresholdOverride?: number; // price/kWh
}

export interface SlotResult {
  timestamp: Date;
  consumptionKwh: number;
  gridKwh: number;
  batteryChargeAfter: number;
  price: number;
  cost: number;
}
