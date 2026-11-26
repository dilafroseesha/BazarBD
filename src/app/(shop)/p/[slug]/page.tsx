import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Package,
  RotateCcw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { db } from "@/lib/data";
import { discountPercent, formatDate, formatPrice } from "@/lib/format";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { Stars } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images.slice(0, 1),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);
  if (!product) notFound();

  const [category, subcategory, reviews, related] = await Promise.all([
    db.getCategory(product.categorySlug),
    product.subcategorySlug ? db.getCategory(product.subcategorySlug) : Promise.resolve(null),
    db.listReviews(product.id),
    db.listProducts({ category: product.categorySlug, sort: "popular", limit: 7 }),
  ]);

  const off = discountPercent(product.price, product.originalPrice);
  const relatedProducts = related.filter((item) => item.id !== product.id).slice(0, 5);
  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: product.brand },
    offers: {
      "@type": "Offer",
      priceCurrency: "BDT",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          }
        : undefined,
  };

  return (
    <div className="container-shell py-3 sm:py-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-3 flex flex-wrap items-center gap-1 text-[11px] text-gray-500">
        <Link href="/" className="hover:text-brand">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/c/${product.categorySlug}`} className="hover:text-brand">
          {category?.name ?? "Category"}
        </Link>
        <ChevronRight className="h-3 w-3" />
        {subcategory ? (
          <>
            <Link href={`/c/${subcategory.slug}`} className="hover:text-brand">
              {subcategory.name}
            </Link>
            <ChevronRight className="h-3 w-3" />
          </>
        ) : null}
        <span className="line-clamp-1 text-gray-700">{product.name}</span>
      </nav>

      <div className="card grid gap-5 p-4 lg:grid-cols-[440px_1fr] lg:p-5">
        <ProductGallery images={product.images} name={product.name} />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/search?q=${encodeURIComponent(product.brand)}`}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {product.brand}
            </Link>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-600">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified seller
            </span>
            {product.flashDeal ? <span className="chip">⚡ Flash deal</span> : null}
          </div>

          <h1 className="mt-1.5 text-xl font-semibold leading-snug sm:text-2xl">{product.name}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Stars rating={product.rating} count={product.reviewCount} />
            <span className="text-xs text-gray-400">|</span>
            <span className="text-xs text-gray-500">{product.sold.toLocaleString()} sold</span>
            <span className="text-xs text-gray-400">|</span>
            <a href="#reviews" className="text-xs text-brand hover:underline">
              {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </a>
          </div>

          <div className="mt-4 rounded-lg bg-brand-50/60 px-3 py-3">
            <div className="flex flex-wrap items-end gap-2">
              <span className="text-3xl font-bold text-brand">{formatPrice(product.price)}</span>
              {off > 0 ? (
                <>
                  <span className="pb-1 text-sm text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="mb-1 rounded bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white">
                    -{off}%
                  </span>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              Inclusive of all taxes · EMI from {formatPrice(Math.round(product.price / 12))}/month
            </p>
          </div>

          <div className="mt-4">
            <AddToCart product={product} />
          </div>

          <div className="mt-4 space-y-2 rounded-lg border border-gray-100 p-3 text-xs">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <div>
                <p className="font-semibold text-gray-700">Delivery options</p>
                <p className="text-gray-500">
                  Dhaka &amp; Chattogram: 1–2 days · Nationwide: 2–4 business days
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 border-t border-dashed border-gray-100 pt-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <p className="text-gray-500">
                {product.price >= 999 ? (
                  <span className="font-medium text-emerald-600">Free delivery on this item.</span>
                ) : (
                  "Delivery from ৳60 · Free over ৳1,000"
                )}{" "}
                Cash on delivery available.
              </p>
            </div>
            <div className="flex items-start gap-2 border-t border-dashed border-gray-100 pt-2">
              <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <p className="text-gray-500">
                7-day easy return · 14-day replacement on manufacturing defects
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-lg border border-gray-100 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
              <Store className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{product.seller}</p>
              <p className="text-[11px] text-gray-500">98% positive ratings · Ships in 24 hours</p>
            </div>
            <button type="button" className="btn-outline px-3 py-1.5 text-xs">
              Visit store
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="text-sm font-bold">Product description</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{product.description}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: "100% authentic" },
                { icon: Package, label: "Secure packaging" },
                { icon: Clock, label: "On-time delivery" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 rounded-md bg-gray-50 px-2.5 py-2 text-xs text-gray-600">
                  <item.icon className="h-4 w-4 text-brand" /> {item.label}
                </div>
              ))}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Specifications</h2>
            <dl className="mt-2 divide-y divide-gray-100 text-sm">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className="grid grid-cols-[140px_1fr] gap-3 py-2">
                  <dt className="text-gray-500">{key}</dt>
                  <dd className="font-medium text-gray-800">{value}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[140px_1fr] gap-3 py-2">
                <dt className="text-gray-500">Brand</dt>
                <dd className="font-medium text-gray-800">{product.brand}</dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-3 py-2">
                <dt className="text-gray-500">Seller</dt>
                <dd className="font-medium text-gray-800">{product.seller}</dd>
              </div>
            </dl>
          </section>

          <section id="reviews" className="card p-4">
            <h2 className="text-sm font-bold">Ratings &amp; reviews</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-[160px_1fr]">
              <div className="rounded-lg bg-gray-50 p-3 text-center">
                <p className="text-3xl font-bold">{product.rating.toFixed(1)}</p>
                <div className="mt-1 flex justify-center">
                  <Stars rating={product.rating} />
                </div>
                <p className="mt-1 text-[11px] text-gray-500">
                  {product.reviewCount.toLocaleString()} verified ratings
                </p>
              </div>
              <div className="space-y-1.5">
                {ratingBuckets.map((bucket) => {
                  const pct = reviews.length ? Math.round((bucket.count / reviews.length) * 100) : 0;
                  return (
                    <div key={bucket.star} className="flex items-center gap-2 text-[11px]">
                      <span className="w-8 text-gray-500">{bucket.star} ★</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-6 text-right text-gray-400">{bucket.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
              {reviews.length === 0 ? (
                <p className="flex items-center gap-2 py-4 text-sm text-gray-500">
                  <MessageSquare className="h-4 w-4" /> No written reviews yet — be the first.
                </p>
              ) : (
                reviews.map((review) => (
                  <article key={review.id} className="rounded-lg border border-gray-100 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand">
                          {review.userName.slice(0, 1)}
                        </span>
                        <span className="text-xs font-semibold">{review.userName}</span>
                        <Stars rating={review.rating} compact />
                      </div>
                      <time className="text-[11px] text-gray-400">{formatDate(review.createdAt)}</time>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-gray-600">{review.comment}</p>
                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-emerald-600">
                      Verified purchase
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="card sticky top-32 p-4">
          <h2 className="text-sm font-bold">Why shop with BazarBD</h2>
          <ul className="mt-3 space-y-3 text-xs text-gray-600">
            <li className="flex gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span><strong className="text-gray-800">Buyer protection.</strong> Full refund if the item is not as described.</span>
            </li>
            <li className="flex gap-2">
              <Truck className="h-4 w-4 shrink-0 text-brand" />
              <span><strong className="text-gray-800">Tracked delivery.</strong> Live updates from warehouse to doorstep.</span>
            </li>
            <li className="flex gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-sky-600" />
              <span><strong className="text-gray-800">Free returns.</strong> Drop off at any collection point within 7 days.</span>
            </li>
          </ul>
          <div className="mt-4 rounded-md bg-gray-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Sold by</p>
            <p className="mt-1 text-sm font-semibold">{product.seller}</p>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Chattogram, Bangladesh · Joined 2023
            </p>
          </div>
        </aside>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">You may also like</h2>
            <Link href={`/c/${product.categorySlug}`} className="text-xs font-semibold text-brand hover:underline">
              More in {category?.name}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
