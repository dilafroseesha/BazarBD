import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "My cart" };

export default function CartPage() {
  return (
    <div className="container-shell py-4">
      <h1 className="mb-3 text-xl font-bold">My cart</h1>
      <CartView />
    </div>
  );
}
