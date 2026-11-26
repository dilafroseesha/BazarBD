import Link from "next/link";
import {
  ArrowUpRight,
  DollarSign,
  Package,
  ShoppingCart,
  TriangleAlert,
  Users,
} from "lucide-react";
import { db } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/ui";

export default async function AdminDashboardPage() {
  const stats = await db.adminStats();
  const maxSale = Math.max(...stats.salesByDay.map((day) => day.total), 1);

  const cards = [
    { label: "Revenue", value: formatPrice(stats.revenue), icon: DollarSign, tint: "bg-emerald-50 text-emerald-600" },
    { label: "Orders", value: stats.orderCount, icon: ShoppingCart, tint: "bg-sky-50 text-sky-600" },
    { label: "Products", value: stats.productCount, icon: Package, tint: "bg-violet-50 text-violet-600" },
    { label: "Customers", value: stats.customerCount, icon: Users, tint: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <p className="text-xs text-gray-500">Store performance at a glance.</p>
        </div>
        {stats.pendingOrders > 0 ? (
          <Link
            href="/admin/orders?status=pending"
            className="flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700"
          >
            <TriangleAlert className="h-3.5 w-3.5" />
            {stats.pendingOrders} order{stats.pendingOrders === 1 ? "" : "s"} awaiting confirmation
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${card.tint}`}>
                <card.icon className="h-4 w-4" />
              </span>
              <ArrowUpRight className="hidden h-4 w-4 text-gray-300 sm:block" />
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-wide text-gray-400 sm:mt-3 sm:text-[11px]">
              {card.label}
            </p>
            <p className="mt-0.5 truncate text-lg font-bold sm:text-2xl">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Sales — last 7 days</h2>
            <span className="text-xs text-gray-400">{formatPrice(stats.revenue)} total</span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
            {stats.salesByDay.map((day) => (
              <div key={day.date} className="group flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-medium text-gray-400 opacity-0 transition group-hover:opacity-100">
                  {formatPrice(day.total)}
                </span>
                <div
                  className="w-full rounded-t bg-gradient-to-t from-brand-200 to-brand transition group-hover:from-brand-300"
                  style={{ height: `${Math.max(4, Math.round((day.total / maxSale) * 130))}px` }}
                  title={`${day.date}: ${formatPrice(day.total)}`}
                />
                <span className="text-[10px] text-gray-400">
                  {new Date(day.date).toLocaleDateString("en", { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
          {stats.salesByDay.every((day) => day.total === 0) ? (
            <p className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-[11px] text-gray-500">
              No sales yet in this demo store. Place an order from the storefront to see the chart fill in.
            </p>
          ) : null}
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Low stock</h2>
            <Link href="/admin/products" className="text-[11px] font-semibold text-brand hover:underline">
              Manage
            </Link>
          </div>
          <ul className="mt-2 divide-y divide-gray-100">
            {stats.lowStock.length === 0 ? (
              <li className="py-6 text-center text-xs text-gray-400">Everything is well stocked.</li>
            ) : (
              stats.lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-2 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{product.name}</p>
                    <p className="text-[10px] text-gray-400">{product.brand}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      product.stock === 0
                        ? "bg-rose-50 text-rose-600"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <h2 className="text-sm font-bold">Recent orders</h2>
          <Link href="/admin/orders" className="text-[11px] font-semibold text-brand hover:underline">
            View all
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-gray-400">
            No orders yet. Place one from the storefront to see it here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-4 py-2 font-semibold">Order</th>
                  <th className="px-4 py-2 font-semibold">Customer</th>
                  <th className="px-4 py-2 font-semibold">Date</th>
                  <th className="px-4 py-2 font-semibold">Status</th>
                  <th className="px-4 py-2 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-brand hover:underline">
                        {order.number}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-gray-700">{order.customer.name}</p>
                      <p className="text-[10px] text-gray-400">{order.customer.city}</p>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-2.5 text-right font-semibold">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
