"use client";
import { useCallback, useState } from "react";
import type { ConsumptionRow } from "@/types/consumption";
import { parseCsv } from "@/lib/parsers/csv";
import { parseExcel } from "@/lib/parsers/excel";

interface Props {
  onParsed: (rows: ConsumptionRow[], fileName: string) => void;
}

export default function FileUpload({ onParsed }: Props) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setParsing(true);
      try {
        let rows: ConsumptionRow[];
        if (file.name.endsWith(".csv")) {
          rows = await parseCsv(file);
        } else if (file.name.match(/\.xlsx?$/i)) {
          rows = await parseExcel(file);
        } else {
          throw new Error("Unsupported file type. Please upload a .csv or .xlsx file.");
        }
        if (rows.length === 0) throw new Error("No data rows found in file.");
        onParsed(rows, file.name);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to parse file.");
      } finally {
        setParsing(false);
      }
    },
    [onParsed]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-12 cursor-pointer transition-colors ${
          dragging
            ? "border-emerald-500 bg-emerald-50"
            : "border-gray-300 bg-white hover:border-emerald-400 hover:bg-emerald-50"
        }`}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          disabled={parsing}
        />
        <svg className="w-12 h-12 text-emerald-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V4m0 0L8 8m4-4l4 4" />
        </svg>
        <p className="font-semibold text-gray-700">
          {parsing ? "Parsing…" : "Drop your file here or click to browse"}
        </p>
        <p className="text-sm text-gray-400 mt-1">Supports CSV and Excel (.xlsx / .xls)</p>
      </label>
      {error && (
        <p className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {error}
        </p>
      )}
    </div>
  );
}
