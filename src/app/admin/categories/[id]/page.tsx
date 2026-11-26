import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { db } from "@/lib/data";
import { updateCategoryAction } from "@/lib/actions/admin";

const ERROR_MESSAGES: Record<string, string> = {
  name: "A category name is required.",
  slug: "That slug is already used by another category.",
  parent: "Pick a valid top-level parent category.",
  loop: "A category cannot be moved inside itself or its own subcategory.",
  children: "Move or delete this category's subcategories before making it a subcategory.",
  missing: "That category no longer exists.",
};

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const categories = await db.listCategories();
  const category = categories.find((item) => item.id === id);
  if (!category) notFound();

  const parents = categories.filter((item) => !item.parentSlug && item.id !== category.id);
  const childCount = categories.filter((item) => item.parentSlug === category.slug).length;
  const parent = category.parentSlug
    ? categories.find((item) => item.slug === category.parentSlug) ?? null
    : null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link
          href="/admin/categories"
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to categories
        </Link>
        <h1 className="text-xl font-bold">Edit category</h1>
        <p className="text-xs text-gray-500">
          {parent ? (
            <>
              Subcategory of <span className="font-medium">{parent.name}</span> ·{" "}
            </>
          ) : (
            "Top-level category · "
          )}
          <span className="font-mono">/c/{category.slug}</span>
          {childCount > 0 ? ` · ${childCount} subcategories` : ""}
        </p>
      </div>

      {error ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {ERROR_MESSAGES[error] ?? error}
        </p>
      ) : null}

      <form action={updateCategoryAction} className="card space-y-3 p-4">
        <input type="hidden" name="id" value={category.id} />

        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" name="name" className="input" required defaultValue={category.name} />
        </div>

        <div>
          <label className="label" htmlFor="parentSlug">Parent category</label>
          <select
            id="parentSlug"
            name="parentSlug"
            className="input"
            defaultValue={category.parentSlug ?? ""}
            disabled={childCount > 0}
          >
            <option value="">Top level (shown in the main menu)</option>
            {parents.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          {childCount > 0 ? (
            <>
              <input type="hidden" name="parentSlug" value={category.parentSlug ?? ""} />
              <p className="mt-1 text-[10px] text-amber-700">
                This category has subcategories, so it must stay top level. Move its subcategories
                first to change this.
              </p>
            </>
          ) : (
            <p className="mt-1 text-[10px] text-gray-400">
              Leave empty for a top-level category, or pick a parent to make this a subcategory.
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="slug">Slug</label>
            <input id="slug" name="slug" className="input font-mono text-xs" defaultValue={category.slug} />
          </div>
          <div>
            <label className="label" htmlFor="icon">Icon (emoji)</label>
            <input id="icon" name="icon" className="input" defaultValue={category.icon} maxLength={4} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            className="input min-h-20 resize-y"
            defaultValue={category.description}
          />
        </div>

        <div className="max-w-40">
          <label className="label" htmlFor="sortOrder">Sort order</label>
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            step={1}
            className="input"
            defaultValue={category.sortOrder}
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button className="btn-primary">
            <Save className="h-4 w-4" /> Save changes
          </button>
          <Link href="/admin/categories" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
