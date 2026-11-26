"use client";

import Link from "next/link";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "./cart-provider";
import { ProductImage } from "./product-image";
import { EmptyState } from "./ui";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export function CartView() {
  const { items, subtotal, setQty, remove, hydrated } = useCart();

  if (!hydrated) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="card h-64 animate-pulse bg-gray-100" />
        <div className="card h-64 animate-pulse bg-gray-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Your cart is empty"
        description="Browse flash deals, new arrivals and everyday essentials to fill it up."
        action={{ href: "/", label: "Start shopping" }}
      />
    );
  }

  const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;
  const total = subtotal + shipping;
  const remainingForFree = site.freeShippingThreshold - subtotal;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
      <div className="card divide-y divide-gray-100">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-bold">
            Cart items <span className="text-gray-400">({items.length})</span>
          </h2>
          <Link href="/" className="text-xs font-medium text-brand hover:underline">
            Continue shopping
          </Link>
        </div>

        {items.map((item) => (
          <div key={item.productId} className="flex gap-3 p-4">
            <Link
              href={`/p/${item.slug}`}
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100"
            >
              <ProductImage src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link
                href={`/p/${item.slug}`}
                className="line-clamp-2 text-sm font-medium hover:text-brand"
              >
                {item.name}
              </Link>
              <p className="text-xs text-gray-500">
                {formatPrice(item.price)} · {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center rounded border border-gray-300">
                  <button
                    type="button"
                    onClick={() => setQty(item.productId, item.qty - 1)}
                    disabled={item.qty <= 1}
                    className="flex h-7 w-7 items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(item.productId, item.qty + 1)}
                    disabled={item.qty >= item.stock}
                    className="flex h-7 w-7 items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-brand">
                    {formatPrice(item.price * item.qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    className="text-gray-400 transition hover:text-rose-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="card sticky top-32 p-4">
        <h2 className="text-sm font-bold">Order summary</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Subtotal</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Delivery</dt>
            <dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-bold text-brand">{formatPrice(total)}</dd>
          </div>
        </dl>

        {remainingForFree > 0 ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-md bg-amber-50 px-2.5 py-2 text-[11px] leading-4 text-amber-700">
            <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Add {formatPrice(remainingForFree)} more for free delivery.
          </p>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-2 text-[11px] text-emerald-700">
            <Truck className="h-3.5 w-3.5" /> Free delivery unlocked.
          </p>
        )}

        <Link href="/checkout" className="btn-primary mt-4 w-full">
          Proceed to checkout
        </Link>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Cash on delivery &amp; secure checkout
        </p>
        <p className="mt-1 text-center text-[11px] text-gray-400">
          Promo codes are applied at checkout.
        </p>
      </aside>
    </div>
  );
}
