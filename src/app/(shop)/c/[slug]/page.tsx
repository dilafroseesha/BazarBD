import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { cn } from "@/lib/utils";

type SearchParams = { sort?: string; max?: string; min?: string };

const SORTS = [
  { value: "popular", label: "Best match" },
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const PRICE_BANDS = [
  { label: "Under ৳1,000", min: undefined, max: 1000 },
  { label: "৳1,000 – ৳5,000", min: 1000, max: 5000 },
  { label: "৳5,000 – ৳20,000", min: 5000, max: 20000 },
  { label: "Above ৳20,000", min: 20000, max: undefined },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await db.getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const filters = await searchParams;
  const [category, categories] = await Promise.all([db.getCategory(slug), db.listCategories()]);
  if (!category) notFound();

  const parent = category.parentSlug
    ? categories.find((item) => item.slug === category.parentSlug) ?? null
    : null;
  const root = parent ?? category;
  const subcategories = categories.filter((item) => item.parentSlug === root.slug);

  const sort = (filters.sort as SearchParams["sort"]) ?? "popular";
  const products = await db.listProducts({
    category: root.slug,
    subcategory: parent ? category.slug : undefined,
    sort: sort as "popular" | "new" | "price-asc" | "price-desc" | "rating",
    minPrice: filters.min ? Number(filters.min) : undefined,
    maxPrice: filters.max ? Number(filters.max) : undefined,
  });

  const buildHref = (next: Partial<SearchParams>) => {
    const query = new URLSearchParams();
    const merged = { sort, min: filters.min, max: filters.max, ...next };
    if (merged.sort && merged.sort !== "popular") query.set("sort", merged.sort);
    if (merged.min) query.set("min", merged.min);
    if (merged.max) query.set("max", merged.max);
    const suffix = query.toString();
    return `/c/${category.slug}${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="container-shell py-3 sm:py-4">
      <nav className="mb-3 flex flex-wrap items-center gap-1 text-[11px] text-gray-500">
        <Link href="/" className="hover:text-brand">Home</Link>
        <ChevronRight className="h-3 w-3" />
        {parent ? (
          <>
            <Link href={`/c/${parent.slug}`} className="hover:text-brand">
              {parent.name}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-gray-700">{category.name}</span>
          </>
        ) : (
          <span className="text-gray-700">{category.name}</span>
        )}
      </nav>

      <div className="grid items-start gap-3 lg:grid-cols-[220px_1fr]">
        <aside className="hidden space-y-3 lg:block">
          <div className="card p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Categories
            </p>
            <ul className="space-y-0.5">
              {categories
                .filter((item) => !item.parentSlug)
                .map((item) => {
                  const children = categories.filter((child) => child.parentSlug === item.slug);
                  const rootActive = item.slug === root.slug;
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/c/${item.slug}`}
                        className={cn(
                          "flex items-center gap-2 rounded px-2 py-1.5 text-[13px] transition",
                          rootActive && !parent
                            ? "bg-brand-50 font-semibold text-brand"
                            : rootActive
                              ? "font-semibold text-ink"
                              : "text-gray-600 hover:bg-gray-50 hover:text-ink",
                        )}
                      >
                        <span>{item.icon}</span>
                        <span className="truncate">{item.name}</span>
                      </Link>
                      {rootActive && children.length > 0 ? (
                        <ul className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-100 pl-1.5">
                          {children.map((child) => (
                            <li key={child.id}>
                              <Link
                                href={`/c/${child.slug}`}
                                className={cn(
                                  "block truncate rounded px-2 py-1 text-[12px] transition",
                                  child.slug === category.slug
                                    ? "bg-brand-50 font-medium text-brand"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-ink",
                                )}
                              >
                                {child.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
            </ul>
          </div>

          <div className="card p-3">
            <p className="mb-2 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              <SlidersHorizontal className="h-3 w-3" /> Price
            </p>
            <ul className="space-y-1">
              {PRICE_BANDS.map((band) => {
                const active = filters.min === String(band.min ?? "") && filters.max === String(band.max ?? "");
                return (
                  <li key={band.label}>
                    <Link
                      href={buildHref({ min: band.min?.toString(), max: band.max?.toString() })}
                      className={cn(
                        "block rounded px-2 py-1.5 text-[13px] transition",
                        active ? "bg-brand-50 font-semibold text-brand" : "text-gray-600 hover:bg-gray-50",
                      )}
                    >
                      {band.label}
                    </Link>
                  </li>
                );
              })}
              {filters.min || filters.max ? (
                <li>
                  <Link href={buildHref({ min: undefined, max: undefined })} className="block px-2 py-1.5 text-[12px] font-medium text-brand hover:underline">
                    Clear price filter
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        </aside>

        <div>
          <div className="card mb-3 flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                {category.icon} {category.name}
              </h1>
              <p className="text-xs text-gray-500">
                {products.length} product{products.length === 1 ? "" : "s"} · {category.description}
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

          {subcategories.length > 0 ? (
            <div className="card mb-3 flex flex-wrap items-center gap-1.5 px-3 py-2">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {root.name}
              </span>
              <Link
                href={`/c/${root.slug}`}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] transition",
                  !parent
                    ? "border-brand bg-brand text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-brand hover:text-brand",
                )}
              >
                All
              </Link>
              {subcategories.map((child) => (
                <Link
                  key={child.id}
                  href={`/c/${child.slug}`}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] transition",
                    child.slug === category.slug
                      ? "border-brand bg-brand text-white"
                      : "border-gray-200 bg-white text-gray-600 hover:border-brand hover:text-brand",
                  )}
                >
                  {child.name}
                </Link>
              ))}
            </div>
          ) : null}

          {products.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-semibold">No products match these filters.</p>
              <Link href={`/c/${category.slug}`} className="btn-outline mt-3">Reset filters</Link>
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
