import type { ConsumptionRow } from "@/types/consumption";

interface Props {
  rows: ConsumptionRow[];
  fileName: string;
}

export default function DataPreview({ rows, fileName }: Props) {
  const preview = rows.slice(0, 5);
  const dateFrom = rows[0]?.timestamp.toISOString().split("T")[0];
  const dateTo = rows[rows.length - 1]?.timestamp.toISOString().split("T")[0];

  return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="font-medium text-emerald-800">📄 {fileName}</p>
        <span className="text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
          {rows.length.toLocaleString()} readings · {dateFrom} → {dateTo}
        </span>
      </div>
      <table className="w-full text-xs text-gray-600">
        <thead>
          <tr className="text-left text-gray-400 border-b border-emerald-200">
            <th className="pb-1 pr-4">Timestamp</th>
            <th className="pb-1">kWh</th>
          </tr>
        </thead>
        <tbody>
          {preview.map((row, i) => (
            <tr key={i}>
              <td className="py-0.5 pr-4">{row.timestamp.toISOString()}</td>
              <td>{row.kwh.toFixed(4)}</td>
            </tr>
          ))}
          {rows.length > 5 && (
            <tr>
              <td className="pt-1 text-gray-400 italic" colSpan={2}>
                … {rows.length - 5} more rows
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
