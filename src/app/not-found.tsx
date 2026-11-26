import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-4 text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-1 max-w-md text-sm text-gray-500">
        The product may have sold out or the link may be outdated. Try searching the marketplace
        instead.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">
          <Home className="h-4 w-4" /> Back home
        </Link>
        <Link href="/search" className="btn-outline">
          <Search className="h-4 w-4" /> Browse products
        </Link>
      </div>
    </div>
  );
}
