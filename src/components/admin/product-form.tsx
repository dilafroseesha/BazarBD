import Link from "next/link";
import type { Category, Product } from "@/lib/data/types";
import { CategoryPicker } from "./category-picker";

export function ProductForm({
  product,
  categories,
  action,
  submitLabel,
}: {
  product?: Product;
  categories: Category[];
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}) {
  const specs = product
    ? Object.entries(product.specs)
        .map(([key, value]) => `${key}: ${value}`)
        .join("\n")
    : "";

  return (
    <form action={action} className="space-y-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-3 text-sm font-bold">Basic information</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="name">Product name</label>
                <input
                  id="name"
                  name="name"
                  className="input"
                  required
                  defaultValue={product?.name}
                  placeholder="e.g. Xiaomi Redmi Note 14 Pro 8GB/256GB"
                />
              </div>
              <div>
                <label className="label" htmlFor="slug">URL slug</label>
                <input
                  id="slug"
                  name="slug"
                  className="input"
                  defaultValue={product?.slug}
                  placeholder="auto-generated from name"
                />
              </div>
              <CategoryPicker
                categories={categories}
                defaultCategorySlug={product?.categorySlug}
                defaultSubcategorySlug={product?.subcategorySlug}
              />
              <div>
                <label className="label" htmlFor="brand">Brand</label>
                <input id="brand" name="brand" className="input" defaultValue={product?.brand ?? "Generic"} />
              </div>
              <div>
                <label className="label" htmlFor="seller">Seller</label>
                <input id="seller" name="seller" className="input" defaultValue={product?.seller ?? "BazarBD"} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  className="input min-h-28 resize-y"
                  defaultValue={product?.description}
                  placeholder="What makes this product worth buying?"
                />
              </div>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 text-sm font-bold">Pricing &amp; inventory</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label" htmlFor="price">Price (৳)</label>
                <input id="price" name="price" type="number" min={0} step={1} className="input" required defaultValue={product?.price ?? 0} />
              </div>
              <div>
                <label className="label" htmlFor="originalPrice">Compare-at price (৳)</label>
                <input id="originalPrice" name="originalPrice" type="number" min={0} step={1} className="input" defaultValue={product?.originalPrice ?? 0} />
              </div>
              <div>
                <label className="label" htmlFor="stock">Stock</label>
                <input id="stock" name="stock" type="number" min={0} step={1} className="input" defaultValue={product?.stock ?? 10} />
              </div>
              <div>
                <label className="label" htmlFor="sold">Units sold</label>
                <input id="sold" name="sold" type="number" min={0} step={1} className="input" defaultValue={product?.sold ?? 0} />
              </div>
              <div>
                <label className="label" htmlFor="rating">Rating (0–5)</label>
                <input id="rating" name="rating" type="number" min={0} max={5} step={0.1} className="input" defaultValue={product?.rating ?? 4.5} />
              </div>
              <div>
                <label className="label" htmlFor="reviewCount">Review count</label>
                <input id="reviewCount" name="reviewCount" type="number" min={0} step={1} className="input" defaultValue={product?.reviewCount ?? 0} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <input type="checkbox" name="featured" defaultChecked={product?.featured} className="h-4 w-4 accent-brand" />
                Featured on home
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <input type="checkbox" name="flashDeal" defaultChecked={product?.flashDeal} className="h-4 w-4 accent-brand" />
                Flash sale deal
              </label>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 text-sm font-bold">Specifications</h2>
            <label className="label" htmlFor="specs">One per line, as <code>Key: Value</code></label>
            <textarea
              id="specs"
              name="specs"
              className="input min-h-28 resize-y font-mono text-xs"
              defaultValue={specs}
              placeholder={"Display: 6.7\" AMOLED\nBattery: 5000mAh"}
            />
          </section>
        </div>

        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-2 text-sm font-bold">Images</h2>
            <p className="mb-2 text-[11px] text-gray-500">
              One image URL per line. Leave blank to auto-generate placeholder photography.
            </p>
            <textarea
              name="images"
              className="input min-h-32 resize-y font-mono text-[11px]"
              defaultValue={product?.images.join("\n")}
              placeholder="https://picsum.photos/seed/my-product/600/600"
            />
            {product?.images?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0]}
                alt="Current product"
                className="mt-2 h-28 w-28 rounded-md border border-gray-200 object-cover"
              />
            ) : null}
          </section>

          <section className="card p-4">
            <h2 className="mb-2 text-sm font-bold">Publishing</h2>
            <p className="text-[11px] leading-5 text-gray-500">
              Products go live immediately after saving. Prices are in Bangladeshi Taka and are
              re-validated at checkout.
            </p>
            <button type="submit" className="btn-primary mt-3 w-full">{submitLabel}</button>
            <Link href="/admin/products" className="btn-ghost mt-2 w-full text-xs">
              Cancel
            </Link>
          </section>
        </div>
      </div>
    </form>
  );
}
