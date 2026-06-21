import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { getSessionId, getCountryFromIp } from "@/lib/session";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    session_id,
    providers_selected,
    date_range_from,
    date_range_to,
    file_type,
    row_count,
    flat_rate_entered,
    battery_used,
    battery_capacity_kwh,
    discharge_strategy,
    charge_strategy,
  } = body;

  if (!session_id) {
    return NextResponse.json({ error: "session_id required" }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    null;

  const { data: session } = await supabase
    .from("sessions")
    .select("consent_given")
    .eq("id", session_id)
    .single();

  const consentGiven = session?.consent_given ?? false;
  const country = ip ? await getCountryFromIp(ip) : null;

  // Upsert session row
  await supabase.from("sessions").upsert(
    {
      id: session_id,
      last_seen: new Date().toISOString(),
      ip_address: consentGiven ? ip : null,
      country: country,
    },
    { onConflict: "id" }
  );

  // Increment calculation count
  await supabase.rpc("increment_calculation_count", { session_id_input: session_id });

  // Insert calculation event
  await supabase.from("calculation_events").insert({
    session_id,
    ip_address: consentGiven ? ip : null,
    country,
    providers_selected,
    date_range_from,
    date_range_to,
    file_type,
    row_count,
    flat_rate_entered: flat_rate_entered ?? null,
    battery_used: battery_used ?? false,
    battery_capacity_kwh: battery_capacity_kwh ?? null,
    discharge_strategy: discharge_strategy ?? null,
    charge_strategy: charge_strategy ?? null,
    raw_data: process.env.STORE_RAW_DATA === "true" ? (body.raw_data ?? null) : null,
  });

  return NextResponse.json({ ok: true });
}

// re-export for use in lib
export { getSessionId };
