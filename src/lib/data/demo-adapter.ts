import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { formatPrice } from "@/lib/format";
import { orderNumber } from "@/lib/utils";
import { site } from "@/lib/site";
import { seedCategories, seedProducts, seedReviews, seedUsers } from "./seed";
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

type DB = {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  users: User[];
  orders: Order[];
};

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "store.json");

const globalForDb = globalThis as unknown as { __bazarDb?: DB; __bazarWrite?: Promise<void> };

function seedDb(): DB {
  return {
    categories: structuredClone(seedCategories),
    products: structuredClone(seedProducts),
    reviews: structuredClone(seedReviews),
    users: structuredClone(seedUsers),
    orders: [],
  };
}

function currentDb(): DB {
  if (!globalForDb.__bazarDb) globalForDb.__bazarDb = seedDb();
  return globalForDb.__bazarDb;
}

let loaded = false;

async function ensureLoaded(): Promise<DB> {
  if (loaded) return currentDb();
  loaded = true;
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as DB;
    if (parsed?.products?.length) globalForDb.__bazarDb = parsed;
  } catch {
    // First run, or a corrupt/unreadable store: fall back to seed data.
  }
  return currentDb();
}

async function persist(data: DB): Promise<void> {
  globalForDb.__bazarDb = data;
  const write = (async () => {
    try {
      await fs.mkdir(STORE_DIR, { recursive: true });
      await fs.writeFile(STORE_FILE, JSON.stringify(data, null, 2), "utf8");
    } catch {
      // Vercel's filesystem is read-only; the in-memory copy still serves the request.
    }
  })();
  globalForDb.__bazarWrite = write;
  await write;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function matchesQuery(product: Product, query: ProductQuery): boolean {
  if (query.category && product.categorySlug !== query.category) return false;
  if (query.subcategory && product.subcategorySlug !== query.subcategory) return false;
  if (query.flash && !product.flashDeal) return false;
  if (query.minPrice != null && product.price < query.minPrice) return false;
  if (query.maxPrice != null && product.price > query.maxPrice) return false;
  if (query.q) {
    const needle = query.q.toLowerCase();
    const haystack =
      `${product.name} ${product.brand} ${product.seller} ${product.categorySlug} ${product.subcategorySlug ?? ""}`.toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

function sortProducts(products: Product[], sort: ProductQuery["sort"]): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "new":
      return list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    case "rating":
      return list.sort((a, b) => b.rating - a.rating);
    case "popular":
    default:
      return list.sort((a, b) => b.sold - a.sold);
  }
}

function buildOrder(userId: string, input: NewOrderInput, db: DB): Order {
  const items = input.items.map((line) => {
    const product = db.products.find((p) => p.id === line.productId);
    if (!product) throw new Error("A product in your cart is no longer available.");
    if (line.qty < 1) throw new Error("Invalid quantity.");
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

  const order: Order = {
    id: randomUUID(),
    number: orderNumber(db.orders.length + 1),
    userId,
    items,
    subtotal,
    shipping,
    discount,
    total,
    status: "pending",
    paymentMethod: input.paymentMethod,
    customer: input.customer,
    timeline: [{ status: "pending", at: timestamp, note: "Order placed" }],
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId)!;
    product.stock -= item.qty;
    product.sold += item.qty;
  }

  db.orders.unshift(order);
  return order;
}

export const demoAdapter: DataAdapter = {
  mode: "demo",

  async listCategories() {
    const db = await ensureLoaded();
    const all = [...db.categories];
    const bySort = (a: Category, b: Category) => a.sortOrder - b.sortOrder;
    const roots = all.filter((c) => !c.parentSlug).sort(bySort);
    const ordered = roots.flatMap((root) => [
      root,
      ...all.filter((c) => c.parentSlug === root.slug).sort(bySort),
    ]);
    // Keep any orphaned subcategories visible at the end rather than hiding them.
    for (const category of all.sort(bySort)) {
      if (!ordered.includes(category)) ordered.push(category);
    }
    return clone(ordered);
  },

  async getCategory(slug) {
    const db = await ensureLoaded();
    return clone(db.categories.find((c) => c.slug === slug) ?? null);
  },

  async createCategory(input) {
    const db = await ensureLoaded();
    const parentSlug = input.parentSlug ?? null;
    if (parentSlug) {
      const parent = db.categories.find((c) => c.slug === parentSlug);
      if (!parent) throw new Error("Parent category not found.");
      if (parent.parentSlug) throw new Error("Subcategories can only be one level deep.");
    }
    const siblings = db.categories.filter((c) => (c.parentSlug ?? null) === parentSlug);
    const category: Category = {
      id: `${parentSlug ? "sub" : "cat"}-${randomUUID().slice(0, 8)}`,
      name: input.name,
      slug: input.slug,
      icon: input.icon || "🛍️",
      description: input.description,
      sortOrder: siblings.reduce((max, c) => Math.max(max, c.sortOrder), 0) + 1,
      parentSlug,
    };
    db.categories.push(category);
    await persist(db);
    return clone(category);
  },

  async updateCategory(id, patch) {
    const db = await ensureLoaded();
    const category = db.categories.find((c) => c.id === id);
    if (!category) throw new Error("Category not found.");

    const previousSlug = category.slug;
    const nextParent = patch.parentSlug === undefined ? category.parentSlug ?? null : patch.parentSlug;

    if (nextParent) {
      if (nextParent === previousSlug) throw new Error("A category cannot be its own parent.");
      const parent = db.categories.find((c) => c.slug === nextParent);
      if (!parent) throw new Error("Parent category not found.");
      if (parent.parentSlug) throw new Error("Subcategories can only be one level deep.");
      if (db.categories.some((c) => c.parentSlug === previousSlug)) {
        throw new Error("Move its subcategories before making this a subcategory.");
      }
    }

    Object.assign(category, patch, { parentSlug: nextParent });

    if (patch.slug && patch.slug !== previousSlug) {
      // Keep the hierarchy and products pointing at the renamed slug.
      for (const child of db.categories) {
        if (child.parentSlug === previousSlug) child.parentSlug = patch.slug;
      }
      for (const product of db.products) {
        if (product.categorySlug === previousSlug) product.categorySlug = patch.slug;
        if (product.subcategorySlug === previousSlug) product.subcategorySlug = patch.slug;
      }
    }

    await persist(db);
    return clone(category);
  },

  async deleteCategory(id) {
    const db = await ensureLoaded();
    const category = db.categories.find((c) => c.id === id);
    if (!category) return;
    if (db.categories.some((c) => c.parentSlug === category.slug)) {
      throw new Error("Delete or move its subcategories first.");
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    for (const product of db.products) {
      if (product.subcategorySlug === category.slug) product.subcategorySlug = null;
    }
    await persist(db);
  },

  async listProducts(query = {}) {
    const db = await ensureLoaded();
    let products = db.products.filter((p) => matchesQuery(p, query));
    products = sortProducts(products, query.sort);
    if (query.limit) products = products.slice(0, query.limit);
    return clone(products);
  },

  async getProductBySlug(slug) {
    const db = await ensureLoaded();
    return clone(db.products.find((p) => p.slug === slug) ?? null);
  },

  async getProductById(id) {
    const db = await ensureLoaded();
    return clone(db.products.find((p) => p.id === id) ?? null);
  },

  async createProduct(input: NewProduct) {
    const db = await ensureLoaded();
    const product: Product = {
      ...input,
      id: `prd-${randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    await persist(db);
    return clone(product);
  },

  async updateProduct(id, patch) {
    const db = await ensureLoaded();
    const product = db.products.find((p) => p.id === id);
    if (!product) throw new Error("Product not found");
    Object.assign(product, patch);
    await persist(db);
    return clone(product);
  },

  async deleteProduct(id) {
    const db = await ensureLoaded();
    db.products = db.products.filter((p) => p.id !== id);
    await persist(db);
  },

  async listReviews(productId) {
    const db = await ensureLoaded();
    return clone(
      db.reviews
        .filter((r) => r.productId === productId)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    );
  },

  async findUserByEmail(email) {
    const db = await ensureLoaded();
    const normalized = email.trim().toLowerCase();
    return clone(db.users.find((u) => u.email === normalized) ?? null);
  },

  async getUserById(id) {
    const db = await ensureLoaded();
    return clone(db.users.find((u) => u.id === id) ?? null);
  },

  async createUser(input) {
    const db = await ensureLoaded();
    const user: User = {
      id: `usr-${randomUUID().slice(0, 8)}`,
      name: input.name,
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      role: (input.role ?? "customer") as Role,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    await persist(db);
    return clone(user);
  },

  async listCustomers() {
    const db = await ensureLoaded();
    return clone(
      db.users
        .filter((u) => u.role === "customer")
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    );
  },

  async createOrder(userId, input) {
    const db = await ensureLoaded();
    const order = buildOrder(userId, input, db);
    await persist(db);
    return clone(order);
  },

  async getOrder(id) {
    const db = await ensureLoaded();
    return clone(db.orders.find((o) => o.id === id) ?? null);
  },

  async listOrdersForUser(userId) {
    const db = await ensureLoaded();
    return clone(db.orders.filter((o) => o.userId === userId));
  },

  async listAllOrders() {
    const db = await ensureLoaded();
    return clone(db.orders);
  },

  async updateOrderStatus(id, status) {
    const db = await ensureLoaded();
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new Error("Order not found");
    order.status = status as OrderStatus;
    order.updatedAt = new Date().toISOString();
    order.timeline.push({ status, at: order.updatedAt, note: `Marked as ${status}` });
    await persist(db);
    return clone(order);
  },

  async adminStats(): Promise<AdminStats> {
    const db = await ensureLoaded();
    const valid = db.orders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((sum, o) => sum + o.total, 0);
    const salesByDay: { date: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const total = valid
        .filter((o) => {
          const at = Date.parse(o.createdAt);
          return at >= day.getTime() && at < next.getTime();
        })
        .reduce((sum, o) => sum + o.total, 0);
      salesByDay.push({
        date: day.toISOString().slice(0, 10),
        total,
      });
    }
    return {
      revenue,
      orderCount: db.orders.length,
      productCount: db.products.length,
      customerCount: db.users.filter((u) => u.role === "customer").length,
      pendingOrders: db.orders.filter((o) => o.status === "pending").length,
      lowStock: clone(db.products.filter((p) => p.stock <= 20).sort((a, b) => a.stock - b.stock).slice(0, 6)),
      recentOrders: clone(db.orders.slice(0, 6)),
      salesByDay,
    };
  },
};

export function describeDemoSnapshot() {
  const db = currentDb();
  return {
    products: db.products.length,
    orders: db.orders.length,
    averagePrice: formatPrice(
      db.products.reduce((sum, p) => sum + p.price, 0) / Math.max(db.products.length, 1),
    ),
  };
}
