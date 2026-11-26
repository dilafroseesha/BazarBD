import Link from "next/link";
import { db } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { updateOrderStatusAction } from "@/lib/actions/admin";
import { StatusBadge } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/data/types";

const TABS: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const allOrders = await db.listAllOrders();
  const orders = params.status
    ? allOrders.filter((order) => order.status === params.status)
    : allOrders;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Orders</h1>
        <p className="text-xs text-gray-500">
          {allOrders.length} total · {allOrders.filter((order) => order.status === "pending").length} awaiting confirmation
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const count = tab.value
            ? allOrders.filter((order) => order.status === tab.value).length
            : allOrders.length;
          const active = (params.status ?? "") === tab.value;
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/admin/orders?status=${tab.value}` : "/admin/orders"}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                active
                  ? "border-brand bg-brand text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-brand hover:text-brand",
              )}
            >
              {tab.label} <span className={active ? "text-white/70" : "text-gray-400"}>({count})</span>
            </Link>
          );
        })}
      </div>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Order</th>
              <th className="px-4 py-2.5 font-semibold">Customer</th>
              <th className="px-4 py-2.5 font-semibold">Placed</th>
              <th className="px-4 py-2.5 font-semibold">Items</th>
              <th className="px-4 py-2.5 font-semibold">Total</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 text-right font-semibold">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5">
                  <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand hover:underline">
                    {order.number}
                  </Link>
                  <p className="text-[10px] uppercase text-gray-400">{order.paymentMethod}</p>
                </td>
                <td className="px-4 py-2.5">
                  <p className="font-medium text-gray-700">{order.customer.name}</p>
                  <p className="text-[10px] text-gray-400">{order.customer.phone} · {order.customer.city}</p>
                </td>
                <td className="px-4 py-2.5 text-gray-500">{formatDate(order.createdAt)}</td>
                <td className="px-4 py-2.5 text-gray-500">
                  {order.items.reduce((sum, item) => sum + item.qty, 0)}
                </td>
                <td className="px-4 py-2.5 font-semibold">{formatPrice(order.total)}</td>
                <td className="px-4 py-2.5"><StatusBadge status={order.status} /></td>
                <td className="px-4 py-2.5">
                  <form action={updateOrderStatusAction} className="flex items-center justify-end gap-1">
                    <input type="hidden" name="id" value={order.id} />
                    <select
                      name="status"
                      defaultValue={order.status}
                      className="h-7 rounded border border-gray-300 bg-white px-1.5 text-[11px]"
                      aria-label={`Status for ${order.number}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status} className="capitalize">
                          {status}
                        </option>
                      ))}
                    </select>
                    <button className="rounded bg-ink px-2 py-1 text-[10px] font-semibold text-white hover:bg-black">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 ? (
          <p className="px-4 py-12 text-center text-xs text-gray-400">
            No orders in this state yet.
          </p>
        ) : null}
      </div>

      <div className="space-y-2 md:hidden">
        {orders.map((order) => (
          <div key={order.id} className="card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="text-sm font-semibold text-brand hover:underline"
                >
                  {order.number}
                </Link>
                <p className="truncate text-[11px] text-gray-500">
                  {order.customer.name} · {order.customer.phone}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500">
              <span>{formatDate(order.createdAt)}</span>
              <span>
                {order.items.reduce((sum, item) => sum + item.qty, 0)} item
                {order.items.reduce((sum, item) => sum + item.qty, 0) === 1 ? "" : "s"} ·{" "}
                <span className="font-semibold text-ink">{formatPrice(order.total)}</span>
              </span>
            </div>
            <form action={updateOrderStatusAction} className="mt-2 flex items-center gap-2">
              <input type="hidden" name="id" value={order.id} />
              <select
                name="status"
                defaultValue={order.status}
                className="h-8 flex-1 rounded border border-gray-300 bg-white px-2 text-[11px]"
                aria-label={`Status for ${order.number}`}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status} className="capitalize">
                    {status}
                  </option>
                ))}
              </select>
              <button className="btn-dark h-8 px-3 text-[11px]">Update</button>
            </form>
          </div>
        ))}
        {orders.length === 0 ? (
          <p className="card px-4 py-10 text-center text-xs text-gray-400">
            No orders in this state yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
