import Link from "next/link";
import { Truck } from "lucide-react";
import type { Product } from "@/lib/data/types";
import { discountPercent, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";
import { Stars } from "./ui";

export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const off = discountPercent(product.price, product.originalPrice);
  return (
    <Link
      href={`/p/${product.slug}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {off > 0 ? (
          <span className="absolute left-0 top-0 rounded-br-md bg-brand px-2 py-1 text-[11px] font-bold text-white">
            -{off}%
          </span>
        ) : null}
        {product.flashDeal ? (
          <span className="absolute right-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Flash
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:p-3">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-gray-800 group-hover:text-brand">
          {product.name}
        </h3>
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-semibold text-brand">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price ? (
            <span className="text-[11px] text-gray-400 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center justify-between gap-1">
          <Stars rating={product.rating} compact showValue={false} />
          <span className="whitespace-nowrap text-[10px] text-gray-400 sm:text-[11px]">
            {product.sold.toLocaleString()} sold
          </span>
        </div>
        {product.price >= 999 ? (
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-medium text-emerald-600">
            <Truck className="h-3 w-3" /> Free delivery
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
