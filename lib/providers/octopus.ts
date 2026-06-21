export interface OctopusSlot {
  provider_id: string;
  interval_start: string;
  interval_end: string;
  price_per_kwh: number;
}

const OCTOPUS_BASE =
  "https://api.octopus.energy/v1/products/AGILE-FLEX-22-11-25/electricity-tariffs/E-1R-AGILE-FLEX-22-11-25-A/standard-unit-rates/";

export async function fetchOctopusSlots(dateStr: string): Promise<OctopusSlot[]> {
  const from = `${dateStr}T00:00:00Z`;
  const to = `${dateStr}T23:59:59Z`;
  const url = `${OCTOPUS_BASE}?period_from=${from}&period_to=${to}&page_size=100`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Octopus API error: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  const results = json.results as Array<{
    value_inc_vat: number;
    valid_from: string;
    valid_to: string;
  }>;

  return results.map((r) => ({
    provider_id: "octopus-agile-london",
    interval_start: r.valid_from,
    interval_end: r.valid_to,
    // Octopus returns pence inc. VAT — convert to £/kWh
    price_per_kwh: r.value_inc_vat / 100,
  }));
}
