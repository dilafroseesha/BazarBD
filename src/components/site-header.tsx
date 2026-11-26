import Link from "next/link";
import { ChevronDown, Search, ShoppingBag, User, LayoutDashboard, Package, LogOut } from "lucide-react";
import type { Category, PublicUser } from "@/lib/data/types";
import { logoutAction } from "@/lib/auth/actions";
import { CartBadge } from "./cart-badge";
import { CategoryNav } from "./category-nav";

export function SiteHeader({
  categories,
  user,
}: {
  categories: Category[];
  user: PublicUser | null;
}) {
  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="hidden border-b border-gray-100 bg-[#fafafa] text-[11px] text-gray-500 sm:block">
        <div className="container-shell flex h-8 items-center justify-between">
          <p>Free delivery on orders over ৳1,000 · Cash on delivery available nationwide</p>
          <div className="flex items-center gap-4">
            <Link href="/account" className="hover:text-brand">
              Track my order
            </Link>
            <Link href="/admin" className="hover:text-brand">
              Seller Centre
            </Link>
            <Link href="/login" className="hover:text-brand">
              Help &amp; Support
            </Link>
          </div>
        </div>
      </div>

      <div className="container-shell flex items-center gap-2 py-3 sm:gap-5">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="BazarBD home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="hidden text-xl font-extrabold tracking-tight text-ink sm:block">
            Bazar<span className="text-brand">BD</span>
          </span>
        </Link>

        <form action="/search" className="flex min-w-0 flex-1">
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Search in BazarBD — phones, fashion, groceries…"
            className="h-10 w-full rounded-l-md border border-r-0 border-gray-300 bg-white px-3 text-sm outline-none placeholder:text-gray-400 focus:border-brand"
            autoComplete="off"
          />
          <button
            type="submit"
            className="flex h-10 items-center gap-2 rounded-r-md bg-brand px-3 text-sm font-semibold text-white transition hover:bg-brand-600 sm:px-5"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          <div className="group relative">
            <button className="flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium text-ink transition hover:bg-gray-100">
              <User className="h-5 w-5" strokeWidth={1.8} />
              <span className="hidden max-w-[7rem] truncate lg:inline">
                {user ? user.name.split(" ")[0] : "Login"}
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-gray-400 lg:block" />
            </button>
            <div className="invisible absolute right-0 top-full w-56 translate-y-1 rounded-lg border border-gray-100 bg-white p-1.5 opacity-0 shadow-lift transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {user ? (
                <>
                  <div className="border-b border-gray-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                  </div>
                  <Link href="/account" className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-gray-50">
                    <User className="h-4 w-4" /> My account
                  </Link>
                  <Link href="/account" className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-gray-50">
                    <Package className="h-4 w-4" /> My orders
                  </Link>
                  {user.role === "admin" ? (
                    <Link href="/admin" className="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-gray-50">
                      <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                    </Link>
                  ) : null}
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="block rounded px-3 py-2 text-sm font-medium hover:bg-gray-50">
                    Log in
                  </Link>
                  <Link href="/signup" className="block rounded px-3 py-2 text-sm hover:bg-gray-50">
                    Create an account
                  </Link>
                  <div className="mt-1 border-t border-gray-100 px-3 py-2 text-[11px] leading-relaxed text-gray-500">
                    Demo: <span className="font-medium">shopper@bazar.bd</span> / shopper123
                  </div>
                </>
              )}
            </div>
          </div>
          <CartBadge />
        </div>
      </div>

      <nav className="border-t border-gray-100">
        <CategoryNav categories={categories} />
      </nav>
    </header>
  );
}
