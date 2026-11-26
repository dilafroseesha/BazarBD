"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { useCart } from "./cart-provider";
import type { Product } from "@/lib/data/types";

export function AddToCart({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const router = useRouter();

  const soldOut = product.stock <= 0;
  const max = Math.max(1, Math.min(product.stock, 20));

  const item = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.images[0],
    price: product.price,
    stock: product.stock,
  };

  const handleAdd = () => {
    add(item, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  const handleBuyNow = () => {
    add(item, qty);
    router.push("/cart");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-gray-500">Quantity</span>
        <div className="flex items-center rounded-md border border-gray-300">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            disabled={soldOut || qty <= 1}
            className="flex h-9 w-9 items-center justify-center text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((value) => Math.min(max, value + 1))}
            disabled={soldOut || qty >= max}
            className="flex h-9 w-9 items-center justify-center text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="text-xs text-gray-400">
          {soldOut ? "Out of stock" : `${product.stock} available`}
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="btn-outline flex-1"
        >
          {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          {added ? "Added to cart" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={soldOut}
          className="btn-primary flex-1"
        >
          <Zap className="h-4 w-4" /> Buy Now
        </button>
      </div>
      {added ? (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          Added {qty} × {product.name}.{" "}
          <a href="/cart" className="font-semibold underline">
            View cart
          </a>
        </p>
      ) : null}
    </div>
  );
}
