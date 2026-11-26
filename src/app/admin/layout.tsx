import Link from "next/link";
import { LogOut, Plus, Store } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";
import { db, dataMode } from "@/lib/data";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, stats] = await Promise.all([requireAdmin(), db.adminStats()]);

  return (
    <div className="flex min-h-screen bg-[#f6f7f9]">
      <AdminSidebar pendingOrders={stats.pendingOrders} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Seller Centre</span>
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              {dataMode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link href="/admin/products/new" className="btn-primary h-9 px-3 text-xs">
              <Plus className="h-3.5 w-3.5" /> New product
            </Link>
            <Link href="/" className="btn-ghost hidden h-9 text-xs sm:inline-flex">
              <Store className="h-3.5 w-3.5" /> Storefront
            </Link>
            <span className="mx-1 hidden h-6 w-px bg-gray-200 sm:block" />
            <span className="hidden text-xs text-gray-600 sm:block">{user.name}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-gray-500 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Log out</span>
              </button>
            </form>
          </div>
        </header>

        <AdminMobileNav />

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
