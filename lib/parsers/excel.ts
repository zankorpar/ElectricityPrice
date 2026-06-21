import ExcelJS from "exceljs";
import type { ConsumptionRow } from "@/types/consumption";

export async function parseExcel(file: File): Promise<ConsumptionRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("No worksheets found in file.");

  const rows: Record<string, unknown>[] = [];
  let headers: string[] = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      headers = (row.values as unknown[]).slice(1).map((h) =>
        String(h ?? "").toLowerCase().trim()
      );
    } else {
      const values = (row.values as unknown[]).slice(1);
      const obj: Record<string, unknown> = {};
      headers.forEach((h, i) => { obj[h] = values[i]; });
      rows.push(obj);
    }
  });

  if (rows.length === 0) throw new Error("File is empty.");

  const timestampKey = findKey(headers, ["timestamp", "datetime", "date", "time", "read_at"]);
  const kwhKey = findKey(headers, ["kwh", "consumption", "usage", "value", "energy"]);

  if (!timestampKey) throw new Error("Could not find a timestamp column.");
  if (!kwhKey) throw new Error("Could not find a consumption column.");

  return rows.map((row, i) => {
    const rawTs = row[timestampKey];
    const ts = rawTs instanceof Date ? rawTs : new Date(String(rawTs));
    if (isNaN(ts.getTime())) throw new Error(`Row ${i + 2}: invalid timestamp "${rawTs}"`);

    const kwh = parseFloat(String(row[kwhKey] ?? ""));
    if (isNaN(kwh)) throw new Error(`Row ${i + 2}: invalid kWh value "${row[kwhKey]}"`);

    return { timestamp: ts, kwh };
  });
}

function findKey(headers: string[], candidates: string[]): string | null {
  for (const c of candidates) {
    if (headers.includes(c)) return c;
  }
  return null;
}
