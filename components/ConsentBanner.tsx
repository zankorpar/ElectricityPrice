"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getSessionId } from "@/lib/session";

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("consent");
    if (consent === null) setVisible(true);
  }, []);

  const respond = async (given: boolean) => {
    localStorage.setItem("consent", given ? "true" : "false");
    setVisible(false);
    await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: getSessionId(), consent_given: given }),
    });
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-gray-900 text-white p-5 shadow-lg">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="text-sm flex-1 text-gray-200">
          We store anonymous usage data (session ID, country, which providers you selected) to improve this tool.
          Your meter data never leaves your browser.{" "}
          <Link href="/privacy" className="underline text-emerald-400">Privacy policy</Link>
        </p>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={() => respond(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Accept
          </button>
          <button
            onClick={() => respond(false)}
            className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
