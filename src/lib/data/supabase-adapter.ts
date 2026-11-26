import { randomUUID } from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { orderNumber } from "@/lib/utils";
import { site } from "@/lib/site";
import type {
  AdminStats,
  Category,
  DataAdapter,
  NewOrderInput,
  NewProduct,
  Order,
  OrderStatus,
  Product,
  ProductPatch,
  ProductQuery,
  Review,
  Role,
  User,
} from "./types";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sort_order: number;
  parent_slug: string | null;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  category_slug: string;
  subcategory_slug: string | null;
  brand: string;
  seller: string;
  description: string;
  specs: Record<string, string> | null;
  price: number;
  original_price: number;
  images: string[] | null;
  rating: number | string;
  review_count: number;
  stock: number;
  sold: number;
  featured: boolean;
  flash_deal: boolean;
  created_at: string;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  phone: string | null;
  created_at: string;
};

type OrderRow = {
  id: string;
  number: string;
  user_id: string;
  items: Order["items"];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  payment_method: Order["paymentMethod"];
  customer: Order["customer"];
  timeline: Order["timeline"];
  created_at: string;
  updated_at: string;
};

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    icon: row.icon,
    description: row.description,
    sortOrder: row.sort_order,
    parentSlug: row.parent_slug,
  };
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    categorySlug: row.category_slug,
    subcategorySlug: row.subcategory_slug,
    brand: row.brand,
    seller: row.seller,
    description: row.description,
    specs: row.specs ?? {},
    price: row.price,
    originalPrice: row.original_price,
    images: row.images ?? [],
    rating: Number(row.rating),
    reviewCount: row.review_count,
    stock: row.stock,
    sold: row.sold,
    featured: row.featured,
    flashDeal: row.flash_deal,
    createdAt: row.created_at,
  };
}

function productToRow(input: NewProduct) {
  return {
    name: input.name,
    slug: input.slug,
    category_slug: input.categorySlug,
    subcategory_slug: input.subcategorySlug ?? null,
    brand: input.brand,
    seller: input.seller,
    description: input.description,
    specs: input.specs,
    price: input.price,
    original_price: input.originalPrice,
    images: input.images,
    rating: input.rating,
    review_count: input.reviewCount,
    stock: input.stock,
    sold: input.sold,
    featured: input.featured,
    flash_deal: input.flashDeal,
  };
}

function patchToRow(patch: ProductPatch) {
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.slug !== undefined) row.slug = patch.slug;
  if (patch.categorySlug !== undefined) row.category_slug = patch.categorySlug;
  if (patch.subcategorySlug !== undefined) row.subcategory_slug = patch.subcategorySlug;
  if (patch.brand !== undefined) row.brand = patch.brand;
  if (patch.seller !== undefined) row.seller = patch.seller;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.specs !== undefined) row.specs = patch.specs;
  if (patch.price !== undefined) row.price = patch.price;
  if (patch.originalPrice !== undefined) row.original_price = patch.originalPrice;
  if (patch.images !== undefined) row.images = patch.images;
  if (patch.rating !== undefined) row.rating = patch.rating;
  if (patch.reviewCount !== undefined) row.review_count = patch.reviewCount;
  if (patch.stock !== undefined) row.stock = patch.stock;
  if (patch.sold !== undefined) row.sold = patch.sold;
  if (patch.featured !== undefined) row.featured = patch.featured;
  if (patch.flashDeal !== undefined) row.flash_deal = patch.flashDeal;
  return row;
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
  };
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    number: row.number,
    userId: row.user_id,
    items: row.items,
    subtotal: row.subtotal,
    shipping: row.shipping,
    discount: row.discount,
    total: row.total,
    status: row.status,
    paymentMethod: row.payment_method,
    customer: row.customer,
    timeline: row.timeline,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function fail(context: string, error: { message: string } | null): never {
  throw new Error(`${context}: ${error?.message ?? "unknown Supabase error"}`);
}

export const supabaseAdapter: DataAdapter = {
  mode: "supabase",

  async listCategories() {
    const { data, error } = await getSupabaseAdminClient()
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) fail("load categories", error);
    const all = (data as CategoryRow[]).map(toCategory);
    const roots = all.filter((c) => !c.parentSlug);
    const ordered = roots.flatMap((root) => [
      root,
      ...all.filter((c) => c.parentSlug === root.slug),
    ]);
    for (const category of all) {
      if (!ordered.includes(category)) ordered.push(category);
    }
    return ordered;
  },

  async getCategory(slug) {
    const { data, error } = await getSupabaseAdminClient()
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) fail("load category", error);
    return data ? toCategory(data as CategoryRow) : null;
  },

  async createCategory(input) {
    const { data, error } = await getSupabaseAdminClient()
      .from("categories")
      .insert({
        id: `${input.parentSlug ? "sub" : "cat"}-${randomUUID().slice(0, 8)}`,
        name: input.name,
        slug: input.slug,
        icon: input.icon || "🛍️",
        description: input.description,
        sort_order: 100,
        parent_slug: input.parentSlug ?? null,
      })
      .select("*")
      .single();
    if (error) fail("create category", error);
    return toCategory(data as CategoryRow);
  },

  async updateCategory(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.slug !== undefined) row.slug = patch.slug;
    if (patch.icon !== undefined) row.icon = patch.icon;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.parentSlug !== undefined) row.parent_slug = patch.parentSlug;
    if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;

    const { data, error } = await getSupabaseAdminClient()
      .from("categories")
      .update(row)
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail("update category", error);
    return toCategory(data as CategoryRow);
  },

  async deleteCategory(id) {
    const { error } = await getSupabaseAdminClient().from("categories").delete().eq("id", id);
    if (error) fail("delete category", error);
  },

  async listProducts(query = {}) {
    let request = getSupabaseAdminClient().from("products").select("*");
    if (query.category) request = request.eq("category_slug", query.category);
    if (query.subcategory) request = request.eq("subcategory_slug", query.subcategory);
    if (query.flash) request = request.eq("flash_deal", true);
    if (query.minPrice != null) request = request.gte("price", query.minPrice);
    if (query.maxPrice != null) request = request.lte("price", query.maxPrice);
    if (query.q) {
      const safe = query.q.replace(/[%,()*]/g, " ").trim();
      if (safe) {
        request = request.or(
          `name.ilike.%${safe}%,brand.ilike.%${safe}%,seller.ilike.%${safe}%`,
        );
      }
    }
    switch (query.sort) {
      case "price-asc":
        request = request.order("price", { ascending: true });
        break;
      case "price-desc":
        request = request.order("price", { ascending: false });
        break;
      case "new":
        request = request.order("created_at", { ascending: false });
        break;
      case "rating":
        request = request.order("rating", { ascending: false });
        break;
      default:
        request = request.order("sold", { ascending: false });
    }
    if (query.limit) request = request.limit(query.limit);
    const { data, error } = await request;
    if (error) fail("load products", error);
    return (data as ProductRow[]).map(toProduct);
  },

  async getProductBySlug(slug) {
    const { data, error } = await getSupabaseAdminClient()
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error) fail("load product", error);
    return data ? toProduct(data as ProductRow) : null;
  },

  async getProductById(id) {
    const { data, error } = await getSupabaseAdminClient()
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) fail("load product", error);
    return data ? toProduct(data as ProductRow) : null;
  },

  async createProduct(input) {
    const { data, error } = await getSupabaseAdminClient()
      .from("products")
      .insert({ id: `prd-${randomUUID().slice(0, 8)}`, ...productToRow(input) })
      .select("*")
      .single();
    if (error) fail("create product", error);
    return toProduct(data as ProductRow);
  },

  async updateProduct(id, patch) {
    const { data, error } = await getSupabaseAdminClient()
      .from("products")
      .update(patchToRow(patch))
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail("update product", error);
    return toProduct(data as ProductRow);
  },

  async deleteProduct(id) {
    const { error } = await getSupabaseAdminClient().from("products").delete().eq("id", id);
    if (error) fail("delete product", error);
  },

  async listReviews(productId) {
    const { data, error } = await getSupabaseAdminClient()
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (error) fail("load reviews", error);
    return (data as {
      id: string;
      product_id: string;
      user_name: string;
      rating: number;
      comment: string;
      created_at: string;
    }[]).map((row) => ({
      id: row.id,
      productId: row.product_id,
      userName: row.user_name,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
    })) satisfies Review[];
  },

  async findUserByEmail(email) {
    const { data, error } = await getSupabaseAdminClient()
      .from("users")
      .select("*")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();
    if (error) fail("load user", error);
    return data ? toUser(data as UserRow) : null;
  },

  async getUserById(id) {
    const { data, error } = await getSupabaseAdminClient()
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) fail("load user", error);
    return data ? toUser(data as UserRow) : null;
  },

  async createUser(input) {
    const { data, error } = await getSupabaseAdminClient()
      .from("users")
      .insert({
        id: `usr-${randomUUID().slice(0, 8)}`,
        name: input.name,
        email: input.email.trim().toLowerCase(),
        password_hash: input.passwordHash,
        role: input.role ?? "customer",
      })
      .select("*")
      .single();
    if (error) fail("create user", error);
    return toUser(data as UserRow);
  },

  async listCustomers() {
    const { data, error } = await getSupabaseAdminClient()
      .from("users")
      .select("*")
      .eq("role", "customer")
      .order("created_at", { ascending: false });
    if (error) fail("load customers", error);
    return (data as UserRow[]).map(toUser);
  },

  async createOrder(userId, input: NewOrderInput) {
    const client = getSupabaseAdminClient();
    const ids = input.items.map((item) => item.productId);
    const { data: productRows, error: productError } = await client
      .from("products")
      .select("*")
      .in("id", ids);
    if (productError) fail("load order products", productError);

    const products = (productRows as ProductRow[]).map(toProduct);
    const items = input.items.map((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) throw new Error("A product in your cart is no longer available.");
      if (product.stock < line.qty) {
        throw new Error(`${product.name} has only ${product.stock} left in stock.`);
      }
      return {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        image: product.images[0],
        price: product.price,
        qty: Math.floor(line.qty),
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= site.freeShippingThreshold ? 0 : site.shippingFee;
    const promo = input.promoCode?.trim().toUpperCase();
    const discount = promo === site.promoCode ? Math.round(subtotal * site.promoDiscount) : 0;
    const total = subtotal + shipping - discount;
    const timestamp = new Date().toISOString();

    const { count } = await client.from("orders").select("id", { count: "exact", head: true });
    const order = {
      id: randomUUID(),
      number: orderNumber((count ?? 0) + 1),
      user_id: userId,
      items,
      subtotal,
      shipping,
      discount,
      total,
      status: "pending" as OrderStatus,
      payment_method: input.paymentMethod,
      customer: input.customer,
      timeline: [{ status: "pending" as OrderStatus, at: timestamp, note: "Order placed" }],
      created_at: timestamp,
      updated_at: timestamp,
    };

    const { data, error } = await client.from("orders").insert(order).select("*").single();
    if (error) fail("create order", error);

    await Promise.all(
      items.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        return client
          .from("products")
          .update({ stock: product.stock - item.qty, sold: product.sold + item.qty })
          .eq("id", item.productId);
      }),
    );

    return toOrder(data as OrderRow);
  },

  async getOrder(id) {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) fail("load order", error);
    return data ? toOrder(data as OrderRow) : null;
  },

  async listOrdersForUser(userId) {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) fail("load orders", error);
    return (data as OrderRow[]).map(toOrder);
  },

  async listAllOrders() {
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) fail("load orders", error);
    return (data as OrderRow[]).map(toOrder);
  },

  async updateOrderStatus(id, status) {
    const existing = await supabaseAdapter.getOrder(id);
    if (!existing) throw new Error("Order not found");
    const timestamp = new Date().toISOString();
    const { data, error } = await getSupabaseAdminClient()
      .from("orders")
      .update({
        status,
        updated_at: timestamp,
        timeline: [...existing.timeline, { status, at: timestamp, note: `Marked as ${status}` }],
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) fail("update order status", error);
    return toOrder(data as OrderRow);
  },

  async adminStats(): Promise<AdminStats> {
    const client = getSupabaseAdminClient();
    const [ordersResult, productsResult, customersResult] = await Promise.all([
      client.from("orders").select("*").order("created_at", { ascending: false }),
      client.from("products").select("*"),
      client.from("users").select("*").eq("role", "customer"),
    ]);
    if (ordersResult.error) fail("load orders", ordersResult.error);
    if (productsResult.error) fail("load products", productsResult.error);
    if (customersResult.error) fail("load customers", customersResult.error);

    const orders = (ordersResult.data as OrderRow[]).map(toOrder);
    const products = (productsResult.data as ProductRow[]).map(toProduct);
    const valid = orders.filter((o) => o.status !== "cancelled");
    const salesByDay: { date: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      salesByDay.push({
        date: day.toISOString().slice(0, 10),
        total: valid
          .filter((o) => {
            const at = Date.parse(o.createdAt);
            return at >= day.getTime() && at < next.getTime();
          })
          .reduce((sum, o) => sum + o.total, 0),
      });
    }

    return {
      revenue: valid.reduce((sum, o) => sum + o.total, 0),
      orderCount: orders.length,
      productCount: products.length,
      customerCount: (customersResult.data as UserRow[]).length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      lowStock: products.filter((p) => p.stock <= 20).sort((a, b) => a.stock - b.stock).slice(0, 6),
      recentOrders: orders.slice(0, 6),
      salesByDay,
    };
  },
};
