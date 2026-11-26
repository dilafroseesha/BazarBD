import Link from "next/link";
import type { Metadata } from "next";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Search" };

type SearchParams = {
  q?: string;
  sort?: string;
  deal?: string;
  min?: string;
  max?: string;
};

const SORTS = [
  { value: "popular", label: "Best match" },
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const filters = await searchParams;
  const q = filters.q?.trim() ?? "";
  const sort = filters.sort ?? "popular";
  const flash = filters.deal === "flash";

  const [products, categories] = await Promise.all([
    db.listProducts({
      q: q || undefined,
      sort: sort as "popular" | "new" | "price-asc" | "price-desc" | "rating",
      flash: flash || undefined,
      minPrice: filters.min ? Number(filters.min) : undefined,
      maxPrice: filters.max ? Number(filters.max) : undefined,
    }),
    db.listCategories(),
  ]);

  const buildHref = (next: Partial<SearchParams>) => {
    const merged = { q, sort, deal: filters.deal, min: filters.min, max: filters.max, ...next };
    const query = new URLSearchParams();
    if (merged.q) query.set("q", merged.q);
    if (merged.sort && merged.sort !== "popular") query.set("sort", merged.sort);
    if (merged.deal) query.set("deal", merged.deal);
    if (merged.min) query.set("min", merged.min);
    if (merged.max) query.set("max", merged.max);
    const suffix = query.toString();
    return `/search${suffix ? `?${suffix}` : ""}`;
  };

  const heading = flash ? "⚡ Flash Sale" : q ? `Results for “${q}”` : "All products";

  return (
    <div className="container-shell py-3 sm:py-4">
      <div className="grid items-start gap-3 lg:grid-cols-[220px_1fr]">
        <aside className="hidden space-y-3 lg:block">
          <div className="card p-3">
            <p className="mb-2 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              <SlidersHorizontal className="h-3 w-3" /> Category
            </p>
            <ul className="space-y-0.5">
              {categories
                .filter((category) => !category.parentSlug)
                .map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/c/${category.slug}`}
                    className="flex items-center gap-2 rounded px-2 py-1.5 text-[13px] text-gray-600 transition hover:bg-gray-50 hover:text-ink"
                  >
                    <span>{category.icon}</span>
                    <span className="truncate">{category.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">Deals</p>
            <Link
              href={buildHref({ deal: flash ? undefined : "flash" })}
              className={cn(
                "block rounded px-2 py-1.5 text-[13px] transition",
                flash ? "bg-brand-50 font-semibold text-brand" : "text-gray-600 hover:bg-gray-50",
              )}
            >
              ⚡ Flash sale only
            </Link>
            <Link href="/search" className="mt-1 block px-2 py-1.5 text-[12px] font-medium text-brand hover:underline">
              Reset all filters
            </Link>
          </div>
        </aside>

        <div>
          <div className="card mb-3 flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div>
              <h1 className="text-lg font-bold sm:text-xl">{heading}</h1>
              <p className="text-xs text-gray-500">
                {products.length} product{products.length === 1 ? "" : "s"}
                {flash ? " on sale today" : " found"}
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {SORTS.map((option) => (
                <Link
                  key={option.value}
                  href={buildHref({ sort: option.value })}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] transition",
                    sort === option.value
                      ? "border-brand bg-brand text-white"
                      : "border-gray-200 bg-white text-gray-600 hover:border-brand hover:text-brand",
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>
          </div>

          {products.length === 0 ? (
            <div className="card flex flex-col items-center p-12 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand">
                <SearchX className="h-6 w-6" />
              </span>
              <h2 className="text-base font-semibold">No products found</h2>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                Try a different keyword, or browse a category instead.
              </p>
              <Link href="/" className="btn-primary mt-4">Back to home</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
