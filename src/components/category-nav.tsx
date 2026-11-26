"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Menu } from "lucide-react";
import type { Category } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * Storefront category bar with two levels:
 * - "All Categories" opens a grouped panel of every category and its subcategories.
 * - Each top-level item opens a dropdown of its subcategories on hover (pointer) or
 *   via the chevron button (touch/keyboard).
 *
 * Panels are rendered outside the horizontal scroll container so they never clip.
 */
export function CategoryNav({ categories }: { categories: Category[] }) {
  const parents = categories.filter((category) => !category.parentSlug);
  const childrenOf = (slug: string) =>
    categories.filter((category) => category.parentSlug === slug);

  const [allOpen, setAllOpen] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setAllOpen(false);
    setOpenSlug(null);
  }, [pathname]);

  useEffect(() => {
    const closeAll = () => {
      setAllOpen(false);
      setOpenSlug(null);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) closeAll();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAll();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const openPanel = (slug: string, element: HTMLElement) => {
    const row = rowRef.current;
    if (!row) return;
    const rowRect = row.getBoundingClientRect();
    const itemRect = element.getBoundingClientRect();
    // Keep the 256px panel inside the visible row.
    setOffset(Math.max(0, Math.min(itemRect.left - rowRect.left, rowRect.width - 260)));
    setOpenSlug(slug);
  };

  const activeParent = openSlug ? parents.find((parent) => parent.slug === openSlug) : null;
  const activeChildren = openSlug ? childrenOf(openSlug) : [];

  return (
    <div ref={rootRef} className="container-shell flex items-center py-1.5">
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            setOpenSlug(null);
            setAllOpen((open) => !open);
          }}
          aria-expanded={allOpen}
          className={cn(
            "flex items-center gap-2 rounded px-2 py-1.5 text-sm font-semibold transition",
            allOpen ? "text-brand" : "text-ink hover:text-brand",
          )}
        >
          <Menu className="h-4 w-4" /> All Categories
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition", allOpen ? "rotate-180" : "")}
          />
        </button>

        {allOpen ? (
          <div className="absolute left-0 top-full z-50 mt-1 max-h-[70vh] w-[min(760px,calc(100vw-1.5rem))] overflow-y-auto rounded-lg border border-gray-100 bg-white p-3 shadow-lift">
            <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {parents.map((parent) => {
                const children = childrenOf(parent.slug);
                return (
                  <div key={parent.id}>
                    <Link
                      href={`/c/${parent.slug}`}
                      className="flex items-center gap-1.5 rounded px-1 py-1 text-[12px] font-bold text-ink hover:text-brand"
                    >
                      <span>{parent.icon}</span>
                      <span className="truncate">{parent.name}</span>
                    </Link>
                    <ul className="mt-0.5 space-y-0.5 border-l border-gray-100 pl-2">
                      {children.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={`/c/${child.slug}`}
                            className="block truncate rounded px-1.5 py-1 text-[12px] text-gray-600 transition hover:bg-brand-50 hover:text-brand"
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                      {children.length === 0 ? (
                        <li>
                          <Link
                            href={`/c/${parent.slug}`}
                            className="block px-1.5 py-1 text-[12px] text-gray-400 hover:text-brand"
                          >
                            Browse all
                          </Link>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div
        ref={rowRef}
        className="relative min-w-0 flex-1"
        onMouseLeave={() => setOpenSlug(null)}
      >
        <div
          className="flex items-center gap-0.5 overflow-x-auto no-scrollbar"
          onScroll={() => setOpenSlug(null)}
        >
          {parents.map((parent) => {
            const children = childrenOf(parent.slug);
            const active = pathname === `/c/${parent.slug}`;
            return (
              <div
                key={parent.id}
                className="group flex shrink-0 items-center"
                onMouseEnter={(event) => {
                  if (children.length > 0) openPanel(parent.slug, event.currentTarget);
                }}
              >
                <Link
                  href={`/c/${parent.slug}`}
                  className={cn(
                    "whitespace-nowrap rounded px-2.5 py-1.5 text-[13px] transition hover:bg-brand-50 hover:text-brand",
                    active ? "font-semibold text-brand" : "text-gray-600",
                  )}
                >
                  {parent.name}
                </Link>
                {children.length > 0 ? (
                  <button
                    type="button"
                    aria-label={`Show ${parent.name} subcategories`}
                    aria-expanded={openSlug === parent.slug}
                    onClick={(event) => {
                      const item = event.currentTarget.closest("div");
                      if (openSlug === parent.slug) setOpenSlug(null);
                      else if (item) openPanel(parent.slug, item as HTMLElement);
                    }}
                    className="-ml-1.5 flex h-6 w-5 items-center justify-center rounded text-gray-400 hover:text-brand"
                  >
                    <ChevronDown
                      className={cn(
                        "h-3 w-3 transition",
                        openSlug === parent.slug ? "rotate-180" : "",
                      )}
                    />
                  </button>
                ) : null}
              </div>
            );
          })}
          <Link
            href="/search?deal=flash"
            className="shrink-0 whitespace-nowrap rounded px-2.5 py-1.5 text-[13px] font-semibold text-brand"
          >
            Flash Sale
          </Link>
        </div>

        {activeParent ? (
          <div
            className="absolute top-full z-50 mt-1 w-64 rounded-lg border border-gray-100 bg-white p-1.5 shadow-lift"
            style={{ left: offset }}
            onMouseEnter={() => setOpenSlug(activeParent.slug)}
          >
            <Link
              href={`/c/${activeParent.slug}`}
              className="flex items-center justify-between rounded px-2 py-1.5 text-[12px] font-semibold text-ink hover:bg-brand-50 hover:text-brand"
            >
              <span className="flex items-center gap-1.5">
                <span>{activeParent.icon}</span>
                All {activeParent.name}
              </span>
              <ChevronRight className="h-3 w-3" />
            </Link>
            {activeChildren.length > 0 ? (
              <ul className="mt-1 space-y-0.5 border-t border-gray-100 pt-1">
                {activeChildren.map((child) => (
                  <li key={child.id}>
                    <Link
                      href={`/c/${child.slug}`}
                      className={cn(
                        "block truncate rounded px-2 py-1.5 text-[12px] transition hover:bg-brand-50 hover:text-brand",
                        pathname === `/c/${child.slug}`
                          ? "bg-brand-50 font-medium text-brand"
                          : "text-gray-600",
                      )}
                    >
                      {child.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
