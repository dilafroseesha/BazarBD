"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "./cart-provider";

export function CartBadge({ light = false }: { light?: boolean }) {
  const { count, hydrated } = useCart();
  return (
    <Link
      href="/cart"
      aria-label={`Cart with ${hydrated ? count : 0} items`}
      className={`relative inline-flex items-center gap-2 rounded-md px-2 py-2 transition ${
        light ? "text-white hover:bg-white/10" : "text-ink hover:bg-gray-100"
      }`}
    >
      <ShoppingCart className="h-6 w-6" strokeWidth={1.8} />
      <span className="hidden text-sm font-medium sm:inline">Cart</span>
      <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
        {hydrated ? count : 0}
      </span>
    </Link>
  );
}
