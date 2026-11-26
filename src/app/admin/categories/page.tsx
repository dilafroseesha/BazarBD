import Link from "next/link";
import { CornerDownRight, Pencil, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/lib/data/types";
import { db } from "@/lib/data";
import { createCategoryAction, deleteCategoryAction } from "@/lib/actions/admin";
import { ConfirmButton } from "@/components/confirm-button";
import { cn } from "@/lib/utils";

const ERROR_MESSAGES: Record<string, string> = {
  name: "A category name is required.",
  slug: "That slug is already used by another category.",
  parent: "Pick a valid top-level parent category.",
  loop: "A category cannot be moved inside itself or its own subcategory.",
  children: "Move or delete this category's subcategories first.",
  missing: "That category no longer exists.",
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; deleted?: string; error?: string }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([db.listCategories(), db.listProducts()]);
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.categorySlug, (counts.get(product.categorySlug) ?? 0) + 1);
    if (product.subcategorySlug) {
      counts.set(product.subcategorySlug, (counts.get(product.subcategorySlug) ?? 0) + 1);
    }
  }

  const parents = categories.filter((category) => !category.parentSlug);
  const childrenOf = (slug: string) =>
    categories.filter((category) => category.parentSlug === slug);
  const knownParents = new Set(parents.map((parent) => parent.slug));
  const orphans = categories.filter(
    (category) => category.parentSlug && !knownParents.has(category.parentSlug),
  );

  const row = (category: Category, nested = false) => (
    <div
      key={category.id}
      className={cn(
        "flex items-center gap-2 px-3 py-2.5",
        nested ? "bg-gray-50/60 pl-8" : "",
      )}
    >
      {nested ? <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-gray-300" /> : null}
      <span className="text-lg">{category.icon}</span>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm", nested ? "font-medium text-gray-700" : "font-semibold")}>
          {category.name}
        </p>
        <p className="truncate text-[10px] text-gray-400">
          <span className="font-mono">/c/{category.slug}</span>
          {category.description ? ` · ${category.description}` : ""}
        </p>
      </div>
      <span className="hidden shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500 sm:inline">
        {counts.get(category.slug) ?? 0} products
      </span>
      <div className="flex shrink-0 items-center">
        <Link
          href={`/admin/categories/${category.id}`}
          className="flex h-7 w-7 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-brand"
          aria-label={`Edit ${category.name}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Link>
        <form action={deleteCategoryAction}>
          <input type="hidden" name="id" value={category.id} />
          <ConfirmButton
            message={
              childrenOf(category.slug).length > 0
                ? `"${category.name}" has subcategories. Move or delete them first.`
                : `Delete "${category.name}"? Products keep their category slug but the navigation entry disappears.`
            }
            className="flex h-7 w-7 items-center justify-center rounded text-gray-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </ConfirmButton>
        </form>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Categories</h1>
        <p className="text-xs text-gray-500">
          Structure the storefront navigation. Subcategories appear in the category dropdown menus.
        </p>
      </div>

      {params.created || params.updated || params.deleted ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          {params.created
            ? "Category created."
            : params.updated
              ? "Category updated."
              : "Category deleted."}
        </p>
      ) : null}
      {params.error ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {ERROR_MESSAGES[params.error] ?? params.error}
        </p>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_320px]">
        <div className="card divide-y divide-gray-100">
          {parents.map((parent) => (
            <div key={parent.id}>
              {row(parent)}
              {childrenOf(parent.slug).map((child) => row(child, true))}
            </div>
          ))}
          {orphans.length > 0 ? (
            <div>
              <p className="bg-amber-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Subcategories without a parent
              </p>
              {orphans.map((category) => row(category, true))}
            </div>
          ) : null}
          {categories.length === 0 ? (
            <p className="px-4 py-10 text-center text-xs text-gray-400">
              No categories yet. Create the first one on the right.
            </p>
          ) : null}
        </div>

        <form action={createCategoryAction} className="card space-y-3 p-4">
          <h2 className="text-sm font-bold">New category</h2>
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" name="name" className="input" required placeholder="e.g. Smartphones" />
          </div>
          <div>
            <label className="label" htmlFor="parentSlug">Parent category</label>
            <select id="parentSlug" name="parentSlug" className="input" defaultValue="">
              <option value="">Top level (shown in the main menu)</option>
              {parents.map((parent) => (
                <option key={parent.id} value={parent.slug}>
                  {parent.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[10px] text-gray-400">
              Choose a parent to create a subcategory inside its dropdown.
            </p>
          </div>
          <div>
            <label className="label" htmlFor="slug">Slug (optional)</label>
            <input id="slug" name="slug" className="input" placeholder="smartphones" />
          </div>
          <div>
            <label className="label" htmlFor="icon">Icon (emoji)</label>
            <input id="icon" name="icon" className="input" defaultValue="🛍️" maxLength={4} />
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" name="description" className="input min-h-16 resize-y" placeholder="Short line shown on category pages" />
          </div>
          <button className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Create category
          </button>
        </form>
      </div>
    </div>
  );
}
