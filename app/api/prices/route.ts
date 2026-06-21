import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { generateFixedTariffSlots } from "@/lib/tariff-generator";
import type { FixedTariffConfig } from "@/types/prices";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const providerId = searchParams.get("provider_id");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!providerId || !from || !to) {
    return NextResponse.json(
      { error: "provider_id, from, and to are required" },
      { status: 400 }
    );
  }

  const fromDate = new Date(from);
  const toDate = new Date(to);
  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    return NextResponse.json(
      { error: "from and to must be valid ISO date strings" },
      { status: 400 }
    );
  }

  // Fetch provider metadata to determine tariff type
  const { data: provider, error: providerError } = await supabase
    .from("providers")
    .select("tariff_type, tariff_config, slot_minutes")
    .eq("id", providerId)
    .single();

  if (providerError || !provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  // For fixed-rate tariffs, generate synthetic slots server-side
  if (provider.tariff_type !== "agile" && provider.tariff_config) {
    const config = provider.tariff_config as FixedTariffConfig;
    const slots = generateFixedTariffSlots(
      from,
      to,
      config,
      provider.slot_minutes ?? 30
    );
    return NextResponse.json(slots, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" },
    });
  }

  // Agile: fetch real price slots from Supabase
  const { data, error } = await supabase
    .from("price_slots")
    .select("interval_start, interval_end, price_per_kwh")
    .eq("provider_id", providerId)
    .gte("interval_start", fromDate.toISOString())
    .lt("interval_start", toDate.toISOString())
    .order("interval_start");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
