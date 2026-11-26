import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");

  return (
    <div className="container-shell py-4">
      <nav className="mb-3 flex items-center gap-1 text-[11px] text-gray-500">
        <Link href="/" className="hover:text-brand">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/cart" className="hover:text-brand">Cart</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-gray-700">Checkout</span>
      </nav>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Checkout</h1>
        <p className="flex items-center gap-1 text-[11px] text-gray-500">
          <Lock className="h-3.5 w-3.5 text-emerald-600" /> Signed in as {user.email}
        </p>
      </div>

      <CheckoutForm user={{ name: user.name, email: user.email, phone: user.phone }} />
    </div>
  );
}
