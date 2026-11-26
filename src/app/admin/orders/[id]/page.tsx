import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin, Phone } from "lucide-react";
import { db } from "@/lib/data";
import { formatDateTime, formatPrice } from "@/lib/format";
import { updateOrderStatusAction } from "@/lib/actions/admin";
import { StatusBadge } from "@/components/ui";
import type { OrderStatus } from "@/lib/data/types";

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  const { id } = await params;
  const { updated } = await searchParams;
  const order = await db.getOrder(id);
  if (!order) notFound();

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/orders" className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-brand">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to orders
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold">{order.number}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-xs text-gray-500">Placed {formatDateTime(order.createdAt)}</p>
      </div>

      {updated ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          Order status updated to {order.status}.
        </p>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="card">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="text-sm font-bold">Items</h2>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-4 py-2 font-semibold">Product</th>
                  <th className="px-4 py-2 font-semibold">Unit price</th>
                  <th className="px-4 py-2 font-semibold">Qty</th>
                  <th className="px-4 py-2 text-right font-semibold">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="px-4 py-2.5">
                      <Link href={`/p/${item.slug}`} className="font-medium hover:text-brand">
                        {item.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">{formatPrice(item.price)}</td>
                    <td className="px-4 py-2.5 text-gray-500">{item.qty}</td>
                    <td className="px-4 py-2.5 text-right font-semibold">
                      {formatPrice(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="space-y-1.5 border-t border-gray-100 px-4 py-3 text-xs">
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
            </dl>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Status timeline</h2>
            <ul className="mt-2 space-y-2">
              {order.timeline.map((event, index) => (
                <li key={`${event.status}-${index}`} className="flex items-start gap-2 text-xs">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <div>
                    <p className="font-medium capitalize text-gray-700">{event.status}</p>
                    <p className="text-gray-400">{formatDateTime(event.at)}{event.note ? ` · ${event.note}` : ""}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-4">
            <h2 className="text-sm font-bold">Update status</h2>
            <form action={updateOrderStatusAction} className="mt-2 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <select name="status" defaultValue={order.status} className="input h-9 text-xs capitalize">
                {STATUSES.map((status) => (
                  <option key={status} value={status} className="capitalize">{status}</option>
                ))}
              </select>
              <button className="btn-primary h-9 w-full text-xs">Save status</button>
            </form>
            <p className="mt-2 text-[10px] leading-4 text-gray-400">
              Moving to “shipped” or “delivered” updates the customer timeline instantly.
            </p>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Customer</h2>
            <div className="mt-2 space-y-1.5 text-xs text-gray-600">
              <p className="text-sm font-semibold text-ink">{order.customer.name}</p>
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-gray-400" /> {order.customer.phone}
              </p>
              <p>{order.customer.email}</p>
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
                {order.customer.address}, {order.customer.city}, {order.customer.division}
              </p>
              {order.customer.note ? (
                <p className="rounded bg-gray-50 px-2 py-1 text-[11px]">Note: {order.customer.note}</p>
              ) : null}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Payment</h2>
            <p className="mt-1 text-xs capitalize text-gray-600">
              {order.paymentMethod === "cod" ? "Cash on delivery" : "bKash (manual verification)"}
            </p>
            <p className="mt-1 text-[10px] text-gray-400">
              Mark as delivered only after the courier confirms collection.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
