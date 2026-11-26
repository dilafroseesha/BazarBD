import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { db } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { deleteProductAction } from "@/lib/actions/admin";
import { ConfirmButton } from "@/components/confirm-button";
import { ProductImage } from "@/components/product-image";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; created?: string; updated?: string; deleted?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    db.listProducts({ q: params.q, sort: "new" }),
    db.listCategories(),
  ]);
  const categoryName = new Map(categories.map((category) => [category.slug, category.name]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">Products</h1>
          <p className="text-xs text-gray-500">{products.length} products in the catalogue</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary h-9 px-3 text-xs">
          <Plus className="h-3.5 w-3.5" /> Add product
        </Link>
      </div>

      {params.created || params.updated || params.deleted ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          {params.created ? "Product created." : params.updated ? "Product updated." : "Product deleted."}
        </p>
      ) : null}

      <form className="card flex items-center gap-2 p-2">
        <Search className="ml-1 h-4 w-4 text-gray-400" />
        <input
          name="q"
          defaultValue={params.q}
          placeholder="Search products by name, brand or seller…"
          className="h-8 flex-1 bg-transparent text-sm outline-none"
        />
        <button className="btn-dark h-8 px-3 text-xs">Search</button>
        {params.q ? (
          <Link href="/admin/products" className="text-xs text-gray-500 hover:text-brand">Clear</Link>
        ) : null}
      </form>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="bg-gray-50 text-[10px] uppercase tracking-wide text-gray-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Product</th>
              <th className="px-4 py-2.5 font-semibold">Category</th>
              <th className="px-4 py-2.5 font-semibold">Price</th>
              <th className="px-4 py-2.5 font-semibold">Stock</th>
              <th className="px-4 py-2.5 font-semibold">Sold</th>
              <th className="px-4 py-2.5 font-semibold">Flags</th>
              <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-gray-100 bg-gray-50">
                      <ProductImage src={product.images[0]} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/p/${product.slug}`} className="line-clamp-1 max-w-[240px] font-medium hover:text-brand">
                        {product.name}
                      </Link>
                      <p className="text-[10px] text-gray-400">{product.brand} · {product.seller}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-gray-500">
                  {categoryName.get(product.categorySlug) ?? product.categorySlug}
                  {product.subcategorySlug ? (
                    <p className="text-[10px] text-gray-400">
                      {categoryName.get(product.subcategorySlug) ?? product.subcategorySlug}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-2.5">
                  <p className="font-semibold">{formatPrice(product.price)}</p>
                  {product.originalPrice > product.price ? (
                    <p className="text-[10px] text-gray-400 line-through">{formatPrice(product.originalPrice)}</p>
                  ) : null}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      product.stock === 0
                        ? "bg-rose-50 text-rose-600"
                        : product.stock <= 20
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-gray-500">{product.sold.toLocaleString()}</td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {product.flashDeal ? <span className="chip">⚡ Flash</span> : null}
                    {product.featured ? <span className="chip">Featured</span> : null}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="flex h-7 w-7 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-brand"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <ConfirmButton
                        message={`Delete "${product.name}"? This cannot be undone.`}
                        className="flex h-7 w-7 items-center justify-center rounded text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 ? (
          <p className="px-4 py-10 text-center text-xs text-gray-400">No products match that search.</p>
        ) : null}
      </div>

      <div className="space-y-2 md:hidden">
        {products.map((product) => (
          <div key={product.id} className="card flex items-center gap-3 p-2.5">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-gray-100 bg-gray-50">
              <ProductImage src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/p/${product.slug}`} className="line-clamp-1 text-xs font-medium hover:text-brand">
                {product.name}
              </Link>
              <p className="mt-0.5 text-[10px] text-gray-400">
                {formatPrice(product.price)} ·{" "}
                <span
                  className={
                    product.stock === 0
                      ? "text-rose-600"
                      : product.stock <= 20
                        ? "text-amber-700"
                        : "text-emerald-700"
                  }
                >
                  {product.stock} in stock
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center">
              <Link
                href={`/admin/products/${product.id}`}
                className="flex h-8 w-8 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-brand"
                aria-label={`Edit ${product.name}`}
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <form action={deleteProductAction}>
                <input type="hidden" name="id" value={product.id} />
                <ConfirmButton
                  message={`Delete "${product.name}"? This cannot be undone.`}
                  className="flex h-8 w-8 items-center justify-center rounded text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </ConfirmButton>
              </form>
            </div>
          </div>
        ))}
        {products.length === 0 ? (
          <p className="card px-4 py-10 text-center text-xs text-gray-400">
            No products match that search.
          </p>
        ) : null}
      </div>
    </div>
  );
}
