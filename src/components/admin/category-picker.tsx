"use client";

import { useState } from "react";
import type { Category } from "@/lib/data/types";

/**
 * Two linked selects: a top-level category and an optional subcategory inside it.
 * Submits `categorySlug` (parent) and `subcategorySlug`.
 */
export function CategoryPicker({
  categories,
  defaultCategorySlug,
  defaultSubcategorySlug,
}: {
  categories: Category[];
  defaultCategorySlug?: string;
  defaultSubcategorySlug?: string | null;
}) {
  const parents = categories.filter((category) => !category.parentSlug);
  const initialSub = defaultSubcategorySlug
    ? categories.find((category) => category.slug === defaultSubcategorySlug) ?? null
    : null;
  const initialParent =
    initialSub?.parentSlug ??
    (defaultCategorySlug && !categories.find((c) => c.slug === defaultCategorySlug)?.parentSlug
      ? defaultCategorySlug
      : parents[0]?.slug ?? "");

  const [parentSlug, setParentSlug] = useState(initialParent);
  const [subSlug, setSubSlug] = useState(initialSub?.slug ?? "");
  const children = categories.filter((category) => category.parentSlug === parentSlug);

  return (
    <>
      <div>
        <label className="label" htmlFor="categorySlug">Category</label>
        <select
          id="categorySlug"
          name="categorySlug"
          className="input"
          required
          value={parentSlug}
          onChange={(event) => {
            setParentSlug(event.target.value);
            setSubSlug("");
          }}
        >
          {parents.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="subcategorySlug">Subcategory</label>
        <select
          id="subcategorySlug"
          name="subcategorySlug"
          className="input"
          value={subSlug}
          onChange={(event) => setSubSlug(event.target.value)}
          disabled={children.length === 0}
        >
          <option value="">No subcategory</option>
          {children.map((child) => (
            <option key={child.id} value={child.slug}>
              {child.name}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[10px] text-gray-400">
          {children.length === 0
            ? "This category has no subcategories yet."
            : "Shown in the category dropdown and used for filtering."}
        </p>
      </div>
    </>
  );
}
