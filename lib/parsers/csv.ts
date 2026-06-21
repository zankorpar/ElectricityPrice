import Papa from "papaparse";
import type { ConsumptionRow } from "@/types/consumption";

export function parseCsv(file: File): Promise<ConsumptionRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      worker: true,
      complete(results) {
        try {
          const rows = normalizeRows(results.data);
          resolve(rows);
        } catch (err) {
          reject(err);
        }
      },
      error(err) {
        reject(new Error(err.message));
      },
    });
  });
}

function normalizeRows(raw: Record<string, string>[]): ConsumptionRow[] {
  if (raw.length === 0) throw new Error("File is empty.");

  const headers = Object.keys(raw[0]).map((h) => h.toLowerCase().trim());
  const timestampKey = findKey(headers, ["timestamp", "datetime", "date", "time", "read_at"]);
  const kwhKey = findKey(headers, ["kwh", "consumption", "usage", "value", "energy"]);

  if (!timestampKey) throw new Error("Could not find a timestamp column. Expected: timestamp, datetime, date, or time.");
  if (!kwhKey) throw new Error("Could not find a consumption column. Expected: kwh, consumption, usage, or value.");

  return raw.map((row, i) => {
    const rawKey = Object.keys(row).find((k) => k.toLowerCase().trim() === timestampKey)!;
    const rawKwh = Object.keys(row).find((k) => k.toLowerCase().trim() === kwhKey)!;

    const ts = new Date(row[rawKey]);
    if (isNaN(ts.getTime())) throw new Error(`Row ${i + 2}: invalid timestamp "${row[rawKey]}"`);

    const kwh = parseFloat(row[rawKwh]);
    if (isNaN(kwh)) throw new Error(`Row ${i + 2}: invalid kWh value "${row[rawKwh]}"`);

    return { timestamp: ts, kwh };
  });
}

function findKey(headers: string[], candidates: string[]): string | null {
  for (const c of candidates) {
    if (headers.includes(c)) return c;
  }
  return null;
}
