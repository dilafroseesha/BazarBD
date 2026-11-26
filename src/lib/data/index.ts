import { isSupabaseConfigured } from "@/lib/supabase/server";
import { demoAdapter } from "./demo-adapter";
import { supabaseAdapter } from "./supabase-adapter";
import type { DataAdapter } from "./types";

/**
 * Single entry point for every server-side read/write.
 * Switches to Supabase automatically when all three env values are present.
 */
export const db: DataAdapter = isSupabaseConfigured() ? supabaseAdapter : demoAdapter;

export const dataMode = db.mode;

export * from "./types";
