import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/data";
import { updateProductAction } from "@/lib/actions/admin";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([db.getProductById(id), db.listCategories()]);
  if (!product) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Link href="/admin/products" className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-brand">
            <ChevronLeft className="h-3.5 w-3.5" /> Back to products
          </Link>
          <h1 className="mt-1 text-xl font-bold">Edit product</h1>
          <p className="text-xs text-gray-500">{product.name}</p>
        </div>
        <Link href={`/p/${product.slug}`} className="btn-ghost h-9 text-xs">
          <ExternalLink className="h-3.5 w-3.5" /> View in store
        </Link>
      </div>
      <ProductForm
        product={product}
        categories={categories}
        action={updateProductAction}
        submitLabel="Save changes"
      />
    </div>
  );
}
