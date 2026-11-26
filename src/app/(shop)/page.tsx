import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Truck,
  Zap,
} from "lucide-react";
import { db } from "@/lib/data";
import { HeroCarousel } from "@/components/hero-carousel";
import { FlashCountdown } from "@/components/flash-countdown";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/ui";

export default async function HomePage() {
  const [categories, flashDeals, newest, popular] = await Promise.all([
    db.listCategories(),
    db.listProducts({ flash: true, sort: "popular", limit: 6 }),
    db.listProducts({ sort: "new", limit: 10 }),
    db.listProducts({ sort: "popular", limit: 15 }),
  ]);

  const parents = categories.filter((category) => !category.parentSlug);

  return (
    <div className="container-shell space-y-6 py-3 sm:py-4">
      <div className="grid gap-3 lg:grid-cols-[1fr_270px]">
        <div className="flex gap-3">
          <aside className="hidden w-56 shrink-0 rounded-lg bg-white p-2 shadow-card lg:block">
            <p className="px-2 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Categories
            </p>
            <ul className="space-y-0.5">
              {parents.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/c/${category.slug}`}
                    className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-gray-700 transition hover:bg-brand-50 hover:text-brand"
                  >
                    <span className="w-5 text-center text-base">{category.icon}</span>
                    <span className="flex-1 truncate">{category.name}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-gray-300 transition group-hover:text-brand" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/search"
              className="mt-2 flex items-center justify-center gap-1 rounded-md border-t border-gray-100 px-2 py-2 text-xs font-semibold text-brand"
            >
              View all products <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </aside>

          <div className="min-w-0 flex-1">
            <HeroCarousel />
          </div>
        </div>

        <div className="hidden grid-rows-2 gap-3 lg:grid">
          <div className="flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#111827] to-[#374151] p-4 text-white shadow-card">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                <BadgeCheck className="h-3 w-3" /> Seller Centre
              </span>
              <h3 className="mt-2 text-lg font-bold leading-tight">Grow your business on BazarBD</h3>
              <p className="mt-1 text-xs text-white/70">
                List products, manage orders and track payouts from one dashboard.
              </p>
            </div>
            <Link
              href="/admin"
              className="mt-3 inline-flex w-fit items-center gap-1 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-ink"
            >
              Open dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-brand-50 to-amber-100 p-4 shadow-card">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
              <Smartphone className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Shop on the go</h3>
              <p className="text-xs text-gray-600">Faster checkout, live order tracking.</p>
              <div className="mt-2 flex gap-1.5">
                <span className="rounded bg-ink px-2 py-1 text-[10px] font-semibold text-white">App Store</span>
                <span className="rounded bg-ink px-2 py-1 text-[10px] font-semibold text-white">Google Play</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl bg-white shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 whitespace-nowrap text-sm font-extrabold uppercase tracking-tight text-brand sm:text-base">
              <Zap className="h-4 w-4 fill-brand sm:h-5 sm:w-5" /> Flash Sale
            </span>
            <FlashCountdown />
          </div>
          <Link
            href="/search?deal=flash"
            className="flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-semibold text-brand hover:underline"
          >
            See all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {flashDeals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeading
          title="Shop by category"
          subtitle="Ten departments, thousands of products"
          action={
            <Link href="/search" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          }
        />
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
          {parents.map((category) => (
            <Link
              key={category.id}
              href={`/c/${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-lg bg-white p-3 text-center shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-2xl transition group-hover:bg-brand-100">
                {category.icon}
              </span>
              <span className="text-xs font-medium leading-4 text-gray-700 group-hover:text-brand">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading
          title="New arrivals"
          subtitle="Just landed from your favourite brands"
          action={
            <Link href="/search?sort=new" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {newest.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2.5 rounded-xl bg-white p-4 shadow-card sm:grid-cols-4">
        {[
          { icon: Truck, title: "Fast delivery", text: "24–48h inside Dhaka" },
          { icon: ShieldCheck, title: "Genuine products", text: "Verified sellers only" },
          { icon: RotateCcw, title: "Easy returns", text: "7-day return window" },
          { icon: Banknote, title: "Cash on delivery", text: "Pay when it arrives" },
        ].map((item) => (
          <div key={item.title} className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
              <item.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold">{item.title}</p>
              <p className="text-[11px] text-gray-500">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <SectionHeading
          title="Just for you"
          subtitle="Picked from across the marketplace"
          action={
            <Link href="/search" className="text-xs font-semibold text-brand hover:underline">
              See everything
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {popular.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
