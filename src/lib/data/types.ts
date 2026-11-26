export type Role = "customer" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  phone?: string;
  createdAt: string;
};

export type PublicUser = Omit<User, "passwordHash">;

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
  /** Slug of the parent category. Absent/null means this is a top-level category. */
  parentSlug?: string | null;
};

export type NewCategory = {
  name: string;
  slug: string;
  icon: string;
  description: string;
  parentSlug?: string | null;
};

export type CategoryPatch = Partial<{
  name: string;
  slug: string;
  icon: string;
  description: string;
  parentSlug: string | null;
  sortOrder: number;
}>;

export type Product = {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  /** Slug of the subcategory inside `categorySlug`, when the product is filed under one. */
  subcategorySlug?: string | null;
  brand: string;
  seller: string;
  description: string;
  specs: Record<string, string>;
  price: number;
  originalPrice: number;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  sold: number;
  featured: boolean;
  flashDeal: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "bkash";

export type OrderItem = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  qty: number;
};

export type ShippingAddress = {
  name: string;
  phone: string;
  email: string;
  division: string;
  city: string;
  address: string;
  note?: string;
};

export type OrderEvent = {
  status: OrderStatus;
  at: string;
  note?: string;
};

export type Order = {
  id: string;
  number: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  customer: ShippingAddress;
  timeline: OrderEvent[];
  createdAt: string;
  updatedAt: string;
};

export type ProductQuery = {
  category?: string;
  subcategory?: string;
  q?: string;
  sort?: "popular" | "new" | "price-asc" | "price-desc" | "rating";
  minPrice?: number;
  maxPrice?: number;
  flash?: boolean;
  limit?: number;
};

export type NewProduct = Omit<Product, "id" | "createdAt">;
export type ProductPatch = Partial<NewProduct>;

export type NewOrderInput = {
  items: { productId: string; qty: number }[];
  customer: ShippingAddress;
  paymentMethod: PaymentMethod;
  promoCode?: string;
};

export type AdminStats = {
  revenue: number;
  orderCount: number;
  productCount: number;
  customerCount: number;
  pendingOrders: number;
  lowStock: Product[];
  recentOrders: Order[];
  salesByDay: { date: string; total: number }[];
};

export interface DataAdapter {
  readonly mode: "demo" | "supabase";

  listCategories(): Promise<Category[]>;
  getCategory(slug: string): Promise<Category | null>;
  createCategory(input: NewCategory): Promise<Category>;
  updateCategory(id: string, patch: CategoryPatch): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  createProduct(input: NewProduct): Promise<Product>;
  updateProduct(id: string, patch: ProductPatch): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  listReviews(productId: string): Promise<Review[]>;

  findUserByEmail(email: string): Promise<User | null>;
  getUserById(id: string): Promise<User | null>;
  createUser(input: { name: string; email: string; passwordHash: string; role?: Role }): Promise<User>;
  listCustomers(): Promise<User[]>;

  createOrder(userId: string, input: NewOrderInput): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrdersForUser(userId: string): Promise<Order[]>;
  listAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
  adminStats(): Promise<AdminStats>;
}
