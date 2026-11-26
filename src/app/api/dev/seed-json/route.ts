import { NextResponse } from "next/server";
import { seedCategories, seedProducts, seedReviews, seedUsers } from "@/lib/data/seed";

export const dynamic = "force-dynamic";

/**
 * Dev-only catalogue dump. Used by `scripts/make-seed-sql.mjs` to keep the
 * Supabase seed SQL in sync with the demo catalogue. Disabled in production.
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 404 });
  }

  return NextResponse.json({
    categories: seedCategories,
    products: seedProducts,
    reviews: seedReviews,
    users: seedUsers,
  });
}
