import type { Metadata } from "next";
import "./globals.css";
import ConsentBanner from "@/components/ConsentBanner";

export const metadata: Metadata = {
  title: "Dynamic Electricity Pricing Calculator",
  description:
    "Find out how much you would save by switching to a dynamic electricity tariff.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-gray-900 font-sans">
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
