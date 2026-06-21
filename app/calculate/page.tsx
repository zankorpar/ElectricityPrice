import CalculatorFlow from "@/components/CalculatorFlow";

export default function CalculatePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Calculate Your Electricity Cost
        </h1>
        <p className="text-gray-500 mb-8">
          Follow the steps below to see what you would pay on a dynamic tariff.
        </p>
        <CalculatorFlow />
      </div>
    </main>
  );
}
