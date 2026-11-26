import { NextResponse } from "next/server";
import { dataMode } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "bazarbd",
    dataMode,
    supabaseConfigured: isSupabaseConfigured(),
    time: new Date().toISOString(),
  });
}
