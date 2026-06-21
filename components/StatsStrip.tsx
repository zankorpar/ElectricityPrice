const stats = [
  { value: "€340", label: "average annual saving" },
  { value: "50k+", label: "calculations run" },
  { value: "2 min", label: "average time to results" },
  { value: "100%", label: "your data stays in your browser" },
];

export default function StatsStrip() {
  return (
    <div className="bg-emerald-50 border-y border-emerald-100 py-8 px-6">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-3xl font-bold text-emerald-700">{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
