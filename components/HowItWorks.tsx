export default function HowItWorks() {
  const steps = [
    {
      number: "1",
      title: "Upload your meter data",
      description:
        "Export a CSV or Excel file from your energy portal or smart meter app. It just needs a timestamp column and a kWh column.",
    },
    {
      number: "2",
      title: "We calculate your cost",
      description:
        "We match each 15-minute reading against real dynamic tariff prices and calculate exactly what you would have paid.",
    },
    {
      number: "3",
      title: "See your savings",
      description:
        "Compare your dynamic tariff cost against your current flat rate. Add a battery to see how much more you could save.",
    },
  ];

  return (
    <section className="bg-gray-50 py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                {step.number}
              </div>
              <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
