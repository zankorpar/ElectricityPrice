import Link from "next/link";
import HowItWorks from "@/components/HowItWorks";
import StatsStrip from "@/components/StatsStrip";
import DemoSavingsChart from "@/components/DemoSavingsChart";
import DemoPriceLineChart from "@/components/DemoPriceLineChart";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-600 to-emerald-800 text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            What would you pay on a{" "}
            <span className="text-yellow-300">dynamic electricity tariff?</span>
          </h1>
          <p className="text-lg md:text-xl text-green-100 mb-10 max-w-2xl mx-auto">
            Upload your smart meter data and we will calculate your exact cost
            under dynamic pricing — and show you how much you would save
            compared to a flat rate.
          </p>
          <Link
            href="/calculate"
            className="inline-block bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold text-lg px-10 py-4 rounded-full transition-colors shadow-lg"
          >
            Calculate My Savings →
          </Link>
        </div>
      </section>

      {/* Stats strip */}
      <StatsStrip />

      {/* Demo charts */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            See the difference dynamic pricing makes
          </h2>
          <p className="text-center text-gray-500 mb-12">
            These are example results for a typical household. Upload your data
            to see your actual numbers.
          </p>
          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">
                Potential monthly savings (€)
              </h3>
              <DemoSavingsChart />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">
                Dynamic price vs your flat rate this week (c/kWh)
              </h3>
              <DemoPriceLineChart />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <HowItWorks />

      {/* Bottom CTA */}
      <section className="bg-emerald-700 text-white py-20 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to find out your savings?</h2>
        <p className="text-green-200 mb-8 text-lg">
          It takes less than a minute. No account needed.
        </p>
        <Link
          href="/calculate"
          className="inline-block bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold text-lg px-10 py-4 rounded-full transition-colors shadow-lg"
        >
          Upload My Meter Data →
        </Link>
      </section>
    </main>
  );
}
