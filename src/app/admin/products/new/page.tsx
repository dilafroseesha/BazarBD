import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/data";
import { createProductAction } from "@/lib/actions/admin";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const categories = await db.listCategories();

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/products" className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-brand">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to products
        </Link>
        <h1 className="mt-1 text-xl font-bold">Add a product</h1>
        <p className="text-xs text-gray-500">Create a listing that appears in the storefront immediately.</p>
      </div>
      <ProductForm categories={categories} action={createProductAction} submitLabel="Publish product" />
    </div>
  );
}
