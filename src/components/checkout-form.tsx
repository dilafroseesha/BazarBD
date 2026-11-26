"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CreditCard, Loader2, Lock, Truck, Wallet } from "lucide-react";
import { useCart } from "./cart-provider";
import { ProductImage } from "./product-image";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { placeOrderAction } from "@/lib/actions/orders";
import type { PaymentMethod } from "@/lib/data/types";

type Props = {
  user: { name: string; email: string; phone?: string };
};

const initialForm = (user: Props["user"]) => ({
  name: user.name,
  phone: user.phone ?? "",
  email: user.email,
  division: "Dhaka",
  city: "",
  address: "",
  note: "",
});

export function CheckoutForm({ user }: Props) {
  const { items, subtotal, clear, hydrated } = useCart();
  const router = useRouter();
  const [form, setForm] = useState(() => initialForm(user));
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const discount =
    promo === site.promoCode ? Math.round(subtotal * site.promoDiscount) : 0;
  const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;
  const total = subtotal + shipping - discount;

  const update = (key: keyof ReturnType<typeof initialForm>) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === site.promoCode) {
      setPromo(code);
      setPromoMessage(`Promo applied — ${site.promoDiscount * 100}% off your subtotal.`);
    } else {
      setPromo(null);
      setPromoMessage("That promo code is not valid.");
    }
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await placeOrderAction({
        items: items.map((item) => ({ productId: item.productId, qty: item.qty })),
        customer: form,
        paymentMethod: payment,
        promoCode: promo ?? undefined,
      });
      if (!result.ok) {
        setError(result.error);
        setSubmitting(false);
        return;
      }
      clear();
      router.push(`/account/orders/${result.orderId}?placed=1`);
    } catch {
      setError("Something went wrong while placing the order. Please try again.");
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return <div className="card h-72 animate-pulse bg-gray-100" />;
  }

  if (items.length === 0) {
    return (
      <div className="card p-10 text-center">
        <h2 className="text-lg font-bold">Your cart is empty</h2>
        <p className="mt-1 text-sm text-gray-500">Add a few products before checking out.</p>
        <Link href="/" className="btn-primary mt-4">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Truck className="h-4 w-4 text-brand" /> Delivery address
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" required value={form.name} onChange={update("name")} />
            </div>
            <div>
              <label className="label" htmlFor="phone">Mobile number</label>
              <input
                id="phone"
                className="input"
                required
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                pattern="01[3-9][0-9]{8}"
                title="11-digit Bangladeshi mobile number"
                value={form.phone}
                onChange={update("phone")}
              />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" required value={form.email} onChange={update("email")} />
            </div>
            <div>
              <label className="label" htmlFor="division">Division</label>
              <select id="division" className="input" value={form.division} onChange={update("division")}>
                {site.divisions.map((division) => (
                  <option key={division} value={division}>{division}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="city">City / Area</label>
              <input id="city" className="input" required value={form.city} onChange={update("city")} placeholder="e.g. Dhanmondi" />
            </div>
            <div>
              <label className="label" htmlFor="note">Delivery note (optional)</label>
              <input id="note" className="input" value={form.note} onChange={update("note")} placeholder="Landmark, preferred time…" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">Full address</label>
              <textarea
                id="address"
                className="input min-h-20 resize-y"
                required
                minLength={6}
                value={form.address}
                onChange={update("address")}
                placeholder="House, road, block, postal code"
              />
            </div>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <CreditCard className="h-4 w-4 text-brand" /> Payment method
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                payment === "cod" ? "border-brand bg-brand-50" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
                className="mt-1 accent-brand"
              />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <Truck className="h-4 w-4" /> Cash on delivery
                </span>
                <span className="mt-0.5 block text-xs text-gray-500">
                  Pay the courier when your parcel arrives.
                </span>
              </span>
            </label>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                payment === "bkash" ? "border-brand bg-brand-50" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value="bkash"
                checked={payment === "bkash"}
                onChange={() => setPayment("bkash")}
                className="mt-1 accent-brand"
              />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <Wallet className="h-4 w-4" /> bKash (manual)
                </span>
                <span className="mt-0.5 block text-xs text-gray-500">
                  Demo flow: pay to 01700-000000 and we confirm by phone.
                </span>
              </span>
            </label>
          </div>
        </section>

        <section className="card p-4">
          <h2 className="mb-2 text-sm font-bold">Order items ({items.length})</h2>
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 py-2.5">
                <div className="relative h-12 w-12 overflow-hidden rounded bg-gray-100">
                  <ProductImage src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{item.name}</p>
                  <p className="text-[11px] text-gray-500">{formatPrice(item.price)} × {item.qty}</p>
                </div>
                <span className="text-xs font-semibold">{formatPrice(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="card sticky top-32 p-4">
        <h2 className="text-sm font-bold">Order total</h2>

        <div className="mt-3 flex gap-2">
          <input
            className="input h-9 text-xs"
            placeholder="Promo code (try BAZAR10)"
            value={promoInput}
            onChange={(event) => setPromoInput(event.target.value)}
            aria-label="Promo code"
          />
          <button type="button" onClick={applyPromo} className="btn-dark h-9 shrink-0 px-3 text-xs">
            Apply
          </button>
        </div>
        {promoMessage ? (
          <p className={`mt-1.5 text-[11px] ${promo ? "text-emerald-600" : "text-rose-600"}`}>
            {promoMessage}
          </p>
        ) : null}

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Subtotal</dt>
            <dd className="font-medium">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Delivery</dt>
            <dd className="font-medium">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
          </div>
          {discount > 0 ? (
            <div className="flex justify-between text-emerald-600">
              <dt>Promo ({promo})</dt>
              <dd className="font-medium">−{formatPrice(discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 text-base">
            <dt className="font-semibold">Payable</dt>
            <dd className="font-bold text-brand">{formatPrice(total)}</dd>
          </div>
        </dl>

        {error ? (
          <p className="mt-3 flex items-start gap-1.5 rounded-md bg-rose-50 px-2.5 py-2 text-[11px] leading-4 text-rose-700">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        ) : null}

        <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {submitting ? "Placing order…" : `Place order · ${formatPrice(total)}`}
        </button>
        <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-gray-400">
          <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Prices are re-checked on the server
        </p>
      </aside>
    </form>
  );
}
