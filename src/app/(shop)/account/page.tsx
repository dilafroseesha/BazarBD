import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, LogOut, Package, ShoppingBag, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";
import { db } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { EmptyState, StatusBadge } from "@/components/ui";
import { ProductImage } from "@/components/product-image";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const orders = await db.listOrdersForUser(user.id);

  const delivered = orders.filter((order) => order.status === "delivered").length;
  const active = orders.filter((order) =>
    ["pending", "confirmed", "processing", "shipped"].includes(order.status),
  ).length;
  const spent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="container-shell py-4">
      <div className="grid items-start gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-3">
          <div className="card p-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xl font-bold text-white">
              {user.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <h1 className="mt-2 truncate text-base font-bold">{user.name}</h1>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
            <span className="mt-2 inline-flex rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
              {user.role === "admin" ? "Administrator" : "Customer"}
            </span>
            <p className="mt-2 text-[11px] text-gray-400">Member since {formatDate(user.createdAt)}</p>
          </div>

          <nav className="card p-1.5 text-sm">
            <Link href="/account" className="flex items-center gap-2 rounded bg-brand-50 px-3 py-2 font-semibold text-brand">
              <Package className="h-4 w-4" /> My orders
            </Link>
            <Link href="/cart" className="flex items-center gap-2 rounded px-3 py-2 text-gray-600 hover:bg-gray-50">
              <ShoppingBag className="h-4 w-4" /> My cart
            </Link>
            {user.role === "admin" ? (
              <Link href="/admin" className="flex items-center gap-2 rounded px-3 py-2 text-gray-600 hover:bg-gray-50">
                <Wallet className="h-4 w-4" /> Admin dashboard
              </Link>
            ) : null}
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </form>
          </nav>
        </aside>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Orders", value: orders.length },
              { label: "Active", value: active },
              { label: "Delivered", value: delivered },
              { label: "Total spent", value: formatPrice(spent) },
            ].map((stat) => (
              <div key={stat.label} className="card p-3">
                <p className="text-[11px] uppercase tracking-wide text-gray-400">{stat.label}</p>
                <p className="mt-1 truncate text-lg font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="text-sm font-bold">Order history</h2>
              <Link href="/" className="text-xs font-semibold text-brand hover:underline">
                Continue shopping
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={<Package className="h-6 w-6" />}
                  title="No orders yet"
                  description="Once you place an order it will appear here with live delivery updates."
                  action={{ href: "/", label: "Start shopping" }}
                />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <li key={order.id} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{order.number}</span>
                        <StatusBadge status={order.status} />
                      </div>
                      <span className="text-[11px] text-gray-400">{formatDate(order.createdAt)}</span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      {order.items.slice(0, 4).map((item) => (
                        <div
                          key={item.productId}
                          className="relative h-12 w-12 overflow-hidden rounded border border-gray-100 bg-gray-50"
                        >
                          <ProductImage src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                        </div>
                      ))}
                      {order.items.length > 4 ? (
                        <span className="text-xs text-gray-500">+{order.items.length - 4}</span>
                      ) : null}
                      <div className="ml-auto text-right">
                        <p className="text-sm font-bold text-brand">{formatPrice(order.total)}</p>
                        <p className="text-[11px] text-gray-400">
                          {order.items.reduce((sum, item) => sum + item.qty, 0)} item(s)
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <p className="line-clamp-1 text-[11px] text-gray-500">
                        {order.items.map((item) => item.name).join(", ")}
                      </p>
                      <Link
                        href={`/account/orders/${order.id}`}
                        className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-brand hover:underline"
                      >
                        Details <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
