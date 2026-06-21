import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { fetchOctopusSlots } from "@/lib/providers/octopus";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split("T")[0];

  try {
    const slots = await fetchOctopusSlots(dateStr);

    const { error } = await supabase.from("price_slots").upsert(slots, {
      onConflict: "provider_id,interval_start",
      ignoreDuplicates: true,
    });

    if (error) throw error;

    await supabase.from("ingestion_log").insert({
      provider_id: "octopus-agile-london",
      slots_inserted: slots.length,
      slots_skipped: 0,
      status: "success",
    });

    return NextResponse.json({ inserted: slots.length, date: dateStr });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";

    await supabase.from("ingestion_log").insert({
      provider_id: "octopus-agile-london",
      slots_inserted: 0,
      slots_skipped: 0,
      status: "error",
      error_message: message,
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
