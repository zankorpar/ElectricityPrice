import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { session_id, consent_given } = body;

  if (!session_id) {
    return NextResponse.json({ error: "session_id required" }, { status: 400 });
  }

  await supabase
    .from("sessions")
    .upsert(
      {
        id: session_id,
        consent_given: consent_given,
        consent_at: consent_given ? new Date().toISOString() : null,
        first_seen: new Date().toISOString(),
        last_seen: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

  return NextResponse.json({ ok: true });
}
