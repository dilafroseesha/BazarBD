"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FolderTree,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
];

export function AdminSidebar({ pendingOrders }: { pendingOrders: number }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white lg:flex">
      <Link href="/admin" className="flex items-center gap-2 border-b border-gray-100 px-4 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-white">
          <Store className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-extrabold leading-tight">BazarBD</p>
          <p className="text-[10px] uppercase tracking-wider text-gray-400">Seller Centre</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-0.5 p-2">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition",
                active
                  ? "bg-brand-50 font-semibold text-brand"
                  : "text-gray-600 hover:bg-gray-50 hover:text-ink",
              )}
            >
              <link.icon className="h-4 w-4" />
              <span className="flex-1">{link.label}</span>
              {link.href === "/admin/orders" && pendingOrders > 0 ? (
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {pendingOrders}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 hover:text-brand"
        >
          <Store className="h-4 w-4" /> View storefront
        </Link>
        <div className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-[11px] leading-4 text-gray-500">
          <BarChart3 className="mb-1 h-3.5 w-3.5 text-brand" />
          Demo data store. Connect Supabase in <code className="font-mono">.env</code> to go live.
        </div>
      </div>
    </aside>
  );
}
