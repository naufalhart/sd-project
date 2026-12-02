// Skema database ShintaDewi (Model dalam pola MVC).
// Prinsip: harga & stok melekat pada VARIAN (warna/ukuran/kode SKU), bukan pada produk,
// karena di katalog satu model bisa punya harga berbeda per kode/ukuran.
// Semua harga disimpan sebagai Rupiah penuh (bilangan bulat), mis. 1966800 = Rp1.966.800.
// Stok: satu angka per varian (satu lokasi: stok toko online).
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ---------- Katalog ----------

export const productStatus = pgEnum("product_status", ["draft", "active", "archived"]);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    description: text("description"),
    details: text("details"),
    highlights: text("highlights").array().notNull().default(sql`'{}'::text[]`),
    status: productStatus("status").notNull().default("draft"),
    // Urutan tampil di website: angka kecil tampil duluan (kiri atas). Diatur dari panel admin.
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("products_status_sort_idx").on(t.status, t.sortOrder),
    index("products_category_idx").on(t.categoryId),
  ],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").unique(), // kode seperti OT1-01; boleh kosong sampai admin mengisi
    color: text("color"),
    size: text("size").notNull().default("All Size"),
    priceIdr: integer("price_idr").notNull(), // harga normal
    salePriceIdr: integer("sale_price_idr"), // harga diskon (opsional); null = tidak diskon
    stock: integer("stock").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("variants_product_idx").on(t.productId),
    check("variants_stock_nonneg", sql`${t.stock} >= 0`),
    check("variants_price_nonneg", sql`${t.priceIdr} >= 0`),
    check("variants_sale_lt_price", sql`${t.salePriceIdr} IS NULL OR (${t.salePriceIdr} >= 0 AND ${t.salePriceIdr} < ${t.priceIdr})`),
  ],
);

export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    url: text("url").notNull(), // nanti URL Vercel Blob; sekarang /image/...
    alt: text("alt"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("images_product_idx").on(t.productId)],
);

// ---------- Banner slideshow beranda (foto di Vercel Blob, diatur admin) ----------

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  alt: text("alt"),
  linkUrl: text("link_url"), // opsional: banner bisa diklik ke produk/halaman tertentu
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});

// ---------- Testimoni pelanggan di beranda (diatur admin) ----------

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  quote: text("quote").notNull(), // teks ulasan
  category: text("category").notNull().default(""), // mis. GRADUATION, LEBARAN (disimpan huruf besar)
  customerName: text("customer_name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});

// ---------- Riwayat stok ----------

export const stockMovementReason = pgEnum("stock_movement_reason", [
  "import",
  "adjustment",
  "order",
  "order_cancelled",
]);

// Riwayat setiap perubahan stok, supaya angka stok bisa diaudit
export const stockMovements = pgTable(
  "stock_movements",
  {
    id: serial("id").primaryKey(),
    variantId: integer("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: stockMovementReason("reason").notNull(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    note: text("note"),
    createdAt: timestamps.createdAt,
  },
  (t) => [index("movements_variant_idx").on(t.variantId)],
);

// ---------- Pesanan (checkout tamu, tanpa akun) ----------

export const orderStatus = pgEnum("order_status", [
  "pending", // dibuat, menunggu konfirmasi/pembayaran
  "confirmed", // dikonfirmasi admin (mis. via WhatsApp)
  "paid",
  "shipped",
  "completed",
  "cancelled",
]);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderNumber: text("order_number").notNull().unique(), // mis. SD-20261202-0001
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    customerEmail: text("customer_email"),
    shippingAddress: text("shipping_address").notNull(),
    shippingCity: text("shipping_city"),
    shippingPostalCode: text("shipping_postal_code"),
    notes: text("notes"),
    status: orderStatus("status").notNull().default("pending"),
    paymentMethod: text("payment_method"), // "whatsapp", "midtrans", "xendit", ...
    paymentReference: text("payment_reference"),
    subtotalIdr: integer("subtotal_idr").notNull(),
    shippingCostIdr: integer("shipping_cost_idr").notNull().default(0),
    totalIdr: integer("total_idr").notNull(),
    ...timestamps,
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
  // salinan saat checkout, supaya pesanan lama tidak berubah kalau produk diedit
  productName: text("product_name").notNull(),
  variantLabel: text("variant_label").notNull(),
  sku: text("sku"),
  unitPriceIdr: integer("unit_price_idr").notNull(),
  quantity: integer("quantity").notNull(),
});

// ---------- Admin ----------

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(), // scrypt, lihat backend/lib/password.ts
  ...timestamps,
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    // sha256 dari token di cookie (token aslinya tidak pernah disimpan)
    id: text("id").primaryKey(),
    adminId: integer("admin_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamps.createdAt,
  },
  (t) => [index("admin_sessions_admin_idx").on(t.adminId)],
);

// ---------- Relasi (untuk query db.query.*) ----------

export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  variants: many(productVariants),
  images: many(productImages),
}));

export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));

export const ordersRelations = relations(orders, ({ many }) => ({ items: many(orderItems) }));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  variant: one(productVariants, { fields: [orderItems.variantId], references: [productVariants.id] }),
}));
