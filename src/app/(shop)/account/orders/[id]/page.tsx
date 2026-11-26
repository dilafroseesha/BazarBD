import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Circle, MapPin, Phone, Truck } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/data";
import { formatDateTime, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import { site } from "@/lib/site";
import type { OrderStatus } from "@/lib/data/types";

export const metadata: Metadata = { title: "Order details" };

const FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];
const LABELS: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Seller confirmed",
  processing: "Packed",
  shipped: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { id } = await params;
  const { placed } = await searchParams;
  const user = await requireUser(`/account/orders/${id}`);
  const order = await db.getOrder(id);

  if (!order || (order.userId !== user.id && user.role !== "admin")) notFound();

  const reached = new Set(order.timeline.map((event) => event.status));
  const cancelled = order.status === "cancelled";

  return (
    <div className="container-shell py-4">
      <nav className="mb-3 flex items-center gap-1 text-[11px] text-gray-500">
        <Link href="/account" className="hover:text-brand">My account</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-gray-700">{order.number}</span>
      </nav>

      {placed === "1" ? (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-800">Order placed successfully</p>
            <p className="text-xs text-emerald-700">
              We sent a confirmation to {order.customer.email}. Pay {formatPrice(order.total)} on delivery.
            </p>
          </div>
        </div>
      ) : null}

      <div className="card mb-3 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h1 className="text-lg font-bold">{order.number}</h1>
          <p className="text-xs text-gray-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <span className="text-sm font-bold text-brand">{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <section className="card p-4">
            <h2 className="mb-3 text-sm font-bold">Delivery progress</h2>
            {cancelled ? (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
                This order was cancelled. If you were charged, the refund reaches your wallet within
                3–5 business days.
              </p>
            ) : (
              <ol className="space-y-0">
                {FLOW.map((step, index) => {
                  const done = reached.has(step) || order.status === "delivered";
                  const current = order.status === step;
                  return (
                    <li key={step} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-300" />
                        )}
                        {index < FLOW.length - 1 ? (
                          <span className={`my-0.5 h-6 w-0.5 ${done ? "bg-emerald-200" : "bg-gray-200"}`} />
                        ) : null}
                      </div>
                      <div className="pb-3">
                        <p className={`text-sm ${current ? "font-bold text-ink" : done ? "font-medium text-gray-700" : "text-gray-400"}`}>
                          {LABELS[step]}
                        </p>
                        {current ? (
                          <p className="text-[11px] text-gray-500">
                            Updated {formatDateTime(order.updatedAt)}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="card">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="text-sm font-bold">Items ({order.items.length})</h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 p-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-100">
                    <ProductImage src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/p/${item.slug}`} className="line-clamp-2 text-sm font-medium hover:text-brand">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {formatPrice(item.price)} × {item.qty}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Order timeline</h2>
            <ul className="mt-2 space-y-2">
              {order.timeline.map((event, index) => (
                <li key={`${event.status}-${index}`} className="flex items-start gap-2 text-xs">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <div>
                    <p className="font-medium capitalize text-gray-700">{event.status}</p>
                    <p className="text-gray-400">
                      {formatDateTime(event.at)}
                      {event.note ? ` · ${event.note}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-3">
          <section className="card p-4">
            <h2 className="mb-2 text-sm font-bold">Delivery address</h2>
            <div className="space-y-1 text-xs text-gray-600">
              <p className="text-sm font-semibold text-ink">{order.customer.name}</p>
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-gray-400" /> {order.customer.phone}
              </p>
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                {order.customer.address}, {order.customer.city}, {order.customer.division}
              </p>
              {order.customer.note ? (
                <p className="rounded bg-gray-50 px-2 py-1 text-[11px] text-gray-500">
                  Note: {order.customer.note}
                </p>
              ) : null}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-2 text-sm font-bold">Payment summary</h2>
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-gray-500">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Delivery</dt>
                <dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between text-emerald-600">
                  <dt>Promo discount</dt>
                  <dd>−{formatPrice(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 text-sm font-bold">
                <dt>Total</dt>
                <dd className="text-brand">{formatPrice(order.total)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-gray-500">
                <dt>Method</dt>
                <dd className="font-medium capitalize">
                  {order.paymentMethod === "cod" ? "Cash on delivery" : "bKash (manual)"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-4 text-xs text-gray-600">
            <h2 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-ink">
              <Truck className="h-4 w-4 text-brand" /> Need help?
            </h2>
            <p>
              Call {site.supportPhone} or email {site.supportEmail} with order number{" "}
              <span className="font-semibold">{order.number}</span>.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
