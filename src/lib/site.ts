export const site = {
  name: "BazarBD",
  tagline: "Everything you need, delivered across Bangladesh",
  description:
    "A full-stack marketplace demo: browse thousands of products, track flash deals, and check out with cash on delivery.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: "support@bazar.bd",
  supportPhone: "+880 1700 000000",
  currency: "BDT",
  freeShippingThreshold: 1000,
  shippingFee: 60,
  promoCode: "BAZAR10",
  promoDiscount: 0.1,
  divisions: [
    "Dhaka",
    "Chattogram",
    "Rajshahi",
    "Khulna",
    "Barishal",
    "Sylhet",
    "Rangpur",
    "Mymensingh",
  ],
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/search?deal=flash", label: "Flash Sale" },
  { href: "/search?sort=new", label: "New Arrivals" },
  { href: "/search?sort=popular", label: "Best Sellers" },
] as const;
