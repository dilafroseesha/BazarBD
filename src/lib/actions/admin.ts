"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/data";
import { requireAdmin } from "@/lib/auth/session";
import { productImage, slugify } from "@/lib/utils";
import type { OrderStatus } from "@/lib/data/types";

function text(formData: FormData, key: string, fallback = ""): string {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function number(formData: FormData, key: string, fallback = 0): number {
  const parsed = Number(formData.get(key));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function bool(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function lines(formData: FormData, key: string): string[] {
  const value = formData.get(key);
  if (typeof value !== "string") return [];
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseSpecs(formData: FormData): Record<string, string> {
  const specs: Record<string, string> = {};
  for (const line of lines(formData, "specs")) {
    const [key, ...rest] = line.split(":");
    if (!key || rest.length === 0) continue;
    specs[key.trim()] = rest.join(":").trim();
  }
  return specs;
}

function parseImages(formData: FormData, name: string): string[] {
  const images = lines(formData, "images");
  if (images.length > 0) return images;
  const seed = slugify(name) || "product";
  return [productImage(seed), productImage(`${seed}-2`)];
}

function refreshCatalog(): void {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  revalidatePath("/c/[slug]", "page");
}

async function resolveSubcategory(
  categorySlug: string,
  subcategorySlug: string,
): Promise<string | null> {
  if (!subcategorySlug || !categorySlug) return null;
  const subcategory = await db.getCategory(subcategorySlug);
  return subcategory?.parentSlug === categorySlug ? subcategory.slug : null;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export async function createProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = text(formData, "name");
  if (!name) redirect("/admin/products/new?error=name");

  const categorySlug = text(formData, "categorySlug");
  if (!categorySlug) redirect("/admin/products/new?error=category");

  const price = number(formData, "price");
  const originalPrice = Math.max(number(formData, "originalPrice", price), price);

  await db.createProduct({
    name,
    slug: text(formData, "slug", slugify(name)),
    categorySlug,
    subcategorySlug: await resolveSubcategory(categorySlug, text(formData, "subcategorySlug")),
    brand: text(formData, "brand", "Generic"),
    seller: text(formData, "seller", "BazarBD"),
    description: text(formData, "description"),
    specs: parseSpecs(formData),
    price,
    originalPrice,
    images: parseImages(formData, name),
    rating: Math.min(5, number(formData, "rating", 4.5)),
    reviewCount: number(formData, "reviewCount"),
    stock: number(formData, "stock", 10),
    sold: number(formData, "sold"),
    featured: bool(formData, "featured"),
    flashDeal: bool(formData, "flashDeal"),
  });

  refreshCatalog();
  redirect("/admin/products?created=1");
}

export async function updateProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/products");

  const name = text(formData, "name");
  const price = number(formData, "price");
  const originalPrice = Math.max(number(formData, "originalPrice", price), price);
  const categorySlug = text(formData, "categorySlug");

  await db.updateProduct(id, {
    name,
    slug: text(formData, "slug", slugify(name)),
    categorySlug,
    subcategorySlug: await resolveSubcategory(categorySlug, text(formData, "subcategorySlug")),
    brand: text(formData, "brand"),
    seller: text(formData, "seller"),
    description: text(formData, "description"),
    specs: parseSpecs(formData),
    price,
    originalPrice,
    images: parseImages(formData, name),
    rating: Math.min(5, number(formData, "rating", 4.5)),
    reviewCount: number(formData, "reviewCount"),
    stock: number(formData, "stock"),
    sold: number(formData, "sold"),
    featured: bool(formData, "featured"),
    flashDeal: bool(formData, "flashDeal"),
  });

  refreshCatalog();
  revalidatePath(`/p/${text(formData, "slug", slugify(name))}`);
  redirect("/admin/products?updated=1");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  if (id) await db.deleteProduct(id);
  refreshCatalog();
  redirect("/admin/products?deleted=1");
}

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = text(formData, "name");
  if (!name) redirect("/admin/categories?error=name");

  const parentSlug = text(formData, "parentSlug") || null;
  const slug = text(formData, "slug", slugify(name)) || `category-${Date.now()}`;
  const categories = await db.listCategories();

  if (categories.some((category) => category.slug === slug)) {
    redirect("/admin/categories?error=slug");
  }
  if (parentSlug) {
    const parent = categories.find((category) => category.slug === parentSlug);
    if (!parent || parent.parentSlug) redirect("/admin/categories?error=parent");
  }

  try {
    await db.createCategory({
      name,
      slug,
      icon: text(formData, "icon", "🛍️"),
      description: text(formData, "description"),
      parentSlug,
    });
  } catch (error) {
    redirect(`/admin/categories?error=${encodeURIComponent(messageOf(error))}`);
  }

  refreshCatalog();
  redirect("/admin/categories?created=1");
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/categories");

  const name = text(formData, "name");
  if (!name) redirect(`/admin/categories/${id}?error=name`);

  const categories = await db.listCategories();
  const current = categories.find((category) => category.id === id);
  if (!current) redirect("/admin/categories?error=missing");

  const parentSlug = text(formData, "parentSlug") || null;
  const slug = text(formData, "slug", slugify(name)) || current.slug;

  if (categories.some((category) => category.slug === slug && category.id !== id)) {
    redirect(`/admin/categories/${id}?error=slug`);
  }
  if (parentSlug) {
    const parent = categories.find((category) => category.slug === parentSlug);
    if (!parent || parent.parentSlug) redirect(`/admin/categories/${id}?error=parent`);
    if (parent.slug === current.slug || parent.parentSlug === current.slug) {
      redirect(`/admin/categories/${id}?error=loop`);
    }
    if (categories.some((category) => category.parentSlug === current.slug)) {
      redirect(`/admin/categories/${id}?error=children`);
    }
  }

  try {
    await db.updateCategory(id, {
      name,
      slug,
      icon: text(formData, "icon", "🛍️"),
      description: text(formData, "description"),
      parentSlug,
      sortOrder: number(formData, "sortOrder", current.sortOrder) || current.sortOrder,
    });
  } catch (error) {
    redirect(`/admin/categories/${id}?error=${encodeURIComponent(messageOf(error))}`);
  }

  refreshCatalog();
  revalidatePath(`/c/${current.slug}`);
  if (slug !== current.slug) revalidatePath(`/c/${slug}`);
  redirect("/admin/categories?updated=1");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/categories");

  const categories = await db.listCategories();
  const target = categories.find((category) => category.id === id);
  if (!target) redirect("/admin/categories?error=missing");
  if (categories.some((category) => category.parentSlug === target.slug)) {
    redirect("/admin/categories?error=children");
  }

  try {
    await db.deleteCategory(id);
  } catch (error) {
    redirect(`/admin/categories?error=${encodeURIComponent(messageOf(error))}`);
  }

  refreshCatalog();
  redirect("/admin/categories?deleted=1");
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as OrderStatus;
  if (!id || !ORDER_STATUSES.includes(status)) redirect("/admin/orders?error=status");

  await db.updateOrderStatus(id, status);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/account");
  redirect(`/admin/orders/${id}?updated=1`);
}
