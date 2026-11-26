import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { site } from "@/lib/site";
import { dataMode } from "@/lib/data";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Flash Sale", href: "/search?deal=flash" },
      { label: "New Arrivals", href: "/search?sort=new" },
      { label: "Best Sellers", href: "/search?sort=popular" },
      { label: "All Categories", href: "/search" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "My Account", href: "/account" },
      { label: "Order Tracking", href: "/account" },
      { label: "Returns & Refunds", href: "/account" },
      { label: "Help Centre", href: "/login" },
    ],
  },
  {
    title: "Sell With Us",
    links: [
      { label: "Seller Centre", href: "/admin" },
      { label: "Admin Dashboard", href: "/admin" },
      { label: "Product Management", href: "/admin/products" },
      { label: "Order Management", href: "/admin/orders" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-gray-200 bg-white">
      <div className="container-shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            Bazar<span className="text-brand">BD</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">{site.description}</p>
          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" /> Level 4, Gulshan Avenue, Dhaka 1212
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-brand" /> {site.supportPhone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand" /> {site.supportEmail}
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            {[Facebook, Instagram, Youtube].map((Icon, index) => (
              <span
                key={index}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500"
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              {column.title}
            </h3>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 py-4">
        <div className="container-shell flex flex-col items-center justify-between gap-3 text-xs text-gray-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {site.name}. Demo marketplace built for learning.
          </p>
          <div className="flex items-center gap-2">
            {["bKash", "Nagad", "Visa", "Mastercard", "COD"].map((method) => (
              <span
                key={method}
                className="rounded border border-gray-200 bg-gray-50 px-2 py-1 font-medium text-gray-500"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-100 bg-gray-50 py-2">
        <p className="container-shell text-center text-[11px] text-gray-400">
          Not affiliated with Daraz or Alibaba Group. Product imagery is placeholder photography.
          Data source: <span className="font-semibold">{dataMode}</span>
          {dataMode === "demo" ? " (local JSON store — connect Supabase in .env)" : ""}
        </p>
      </div>
    </footer>
  );
}
