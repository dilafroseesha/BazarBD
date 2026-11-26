import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSessionUser } from "@/lib/auth/session";
import { db } from "@/lib/data";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, user] = await Promise.all([db.listCategories(), getSessionUser()]);

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader categories={categories} user={user} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
