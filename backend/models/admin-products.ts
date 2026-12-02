// Operasi data produk untuk panel admin (Model). Dipanggil oleh controller di backend/controllers.
import "server-only";
import { and, asc, eq, inArray, max, ne, notInArray, sql } from "drizzle-orm";
import { db } from "@/backend/db";
import { categories, productImages, products, productVariants, stockMovements } from "@/backend/db/schema";
import { deleteStoredImage } from "@/backend/lib/storage";
import { lowestPrice } from "@/backend/models/products";

export const PRODUCT_STATUSES = ["draft", "active", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export type VariantInput = {
  id?: number; // ada = varian lama yang diedit
  sku: string;
  color: string;
  size: string;
  priceIdr: number; // harga normal
  salePriceIdr: number | null; // harga diskon, kosong = tidak diskon
  stock: number;
  isActive: boolean;
};

export type ProductInput = {
  id?: number;
  name: string;
  slug: string;
  category: string;
  status: ProductStatus;
  description: string;
  details: string;
  highlights: string[];
  variants: VariantInput[];
};

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const emptyToNull = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);

export async function listProductsForAdmin() {
  const rows = await db.query.products.findMany({
    orderBy: [asc(products.sortOrder), asc(products.id)],
    with: {
      category: true,
      images: { orderBy: asc(productImages.sortOrder), limit: 1 },
      variants: true,
    },
  });
  return rows.map((p) => {
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      status: p.status,
      category: p.category?.name ?? null,
      image: p.images[0]?.url ?? null,
      variantCount: p.variants.length,
      totalStock: p.variants.reduce((n, v) => n + v.stock, 0),
      ...lowestPrice(p.variants),
      onSale: p.variants.some((v) => v.salePriceIdr != null),
      updatedAt: p.updatedAt,
    };
  });
}

export async function getProductForAdmin(id: number) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      category: true,
      images: { orderBy: asc(productImages.sortOrder) },
      variants: { orderBy: asc(productVariants.sortOrder) },
    },
  });
}

export async function listCategoryNames() {
  const rows = await db.select({ name: categories.name }).from(categories).orderBy(asc(categories.sortOrder));
  return rows.map((r) => r.name);
}

/** Validasi input; mengembalikan pesan error (Bahasa Indonesia) atau null kalau valid. */
export function validateProduct(input: ProductInput): string | null {
  if (!input.name.trim()) return "Nama produk wajib diisi";
  if (!slugify(input.slug || input.name)) return "Slug URL tidak valid";
  if (!PRODUCT_STATUSES.includes(input.status)) return "Status tidak valid";
  if (input.variants.length === 0) return "Minimal harus ada satu varian";
  const skus = new Set<string>();
  for (const [i, v] of input.variants.entries()) {
    const label = `Varian #${i + 1}`;
    if (!Number.isInteger(v.priceIdr) || v.priceIdr < 0) return `${label}: harga normal harus angka bulat ≥ 0`;
    if (v.salePriceIdr != null) {
      if (!Number.isInteger(v.salePriceIdr) || v.salePriceIdr < 0) return `${label}: harga diskon harus angka bulat ≥ 0`;
      if (v.salePriceIdr >= v.priceIdr) return `${label}: harga diskon harus lebih kecil dari harga normal`;
    }
    if (!Number.isInteger(v.stock) || v.stock < 0) return `${label}: stok harus angka bulat ≥ 0`;
    if (!v.size.trim()) return `${label}: ukuran wajib diisi (mis. All Size)`;
    const sku = v.sku.trim();
    if (sku) {
      if (skus.has(sku)) return `${label}: kode SKU "${sku}" dipakai lebih dari sekali`;
      skus.add(sku);
    }
  }
  return null;
}

/** Simpan produk baru atau perubahan produk lama, termasuk varian & stok. Mengembalikan id + slug. */
export async function saveProduct(input: ProductInput): Promise<{ id: number; slug: string }> {
  const slug = slugify(input.slug || input.name);

  return db.transaction(async (tx) => {
    // slug harus unik
    const clash = await tx
      .select({ id: products.id })
      .from(products)
      .where(input.id ? and(eq(products.slug, slug), ne(products.id, input.id)) : eq(products.slug, slug))
      .limit(1);
    if (clash.length) throw new UserError(`Slug "${slug}" sudah dipakai produk lain`);

    // SKU harus unik di seluruh toko
    const skus = input.variants.map((v) => v.sku.trim()).filter(Boolean);
    if (skus.length) {
      const keepIds = input.variants.map((v) => v.id).filter((x): x is number => !!x);
      const taken = await tx
        .select({ sku: productVariants.sku })
        .from(productVariants)
        .where(
          and(
            inArray(productVariants.sku, skus),
            keepIds.length ? notInArray(productVariants.id, keepIds) : sql`true`,
          ),
        );
      if (taken.length) throw new UserError(`Kode SKU "${taken[0].sku}" sudah dipakai varian lain`);
    }

    // kategori: pakai yang ada, atau buat baru
    let categoryId: number | null = null;
    const categoryName = input.category.trim();
    if (categoryName) {
      const [existing] = await tx.select().from(categories).where(eq(categories.name, categoryName));
      categoryId =
        existing?.id ??
        (await tx.insert(categories).values({ name: categoryName, slug: slugify(categoryName) }).returning())[0].id;
    }

    const values = {
      name: input.name.trim(),
      slug,
      categoryId,
      status: input.status,
      description: emptyToNull(input.description),
      details: emptyToNull(input.details),
      highlights: input.highlights.map((h) => h.trim()).filter(Boolean),
    };

    let productId = input.id;
    if (productId) {
      const updated = await tx.update(products).set(values).where(eq(products.id, productId)).returning({ id: products.id });
      if (!updated.length) throw new UserError("Produk tidak ditemukan");
    } else {
      // produk baru ditaruh di urutan paling akhir; admin bisa menggesernya
      const [{ last }] = await tx.select({ last: max(products.sortOrder) }).from(products);
      productId = (await tx.insert(products).values({ ...values, sortOrder: (last ?? -1) + 1 }).returning({ id: products.id }))[0].id;
    }

    // varian: hapus yang dibuang, ubah yang lama, tambah yang baru
    const existing = await tx.select().from(productVariants).where(eq(productVariants.productId, productId));
    const existingById = new Map(existing.map((v) => [v.id, v]));
    const keptIds = new Set(input.variants.map((v) => v.id).filter((x): x is number => !!x));
    const removed = existing.filter((v) => !keptIds.has(v.id)).map((v) => v.id);
    if (removed.length) await tx.delete(productVariants).where(inArray(productVariants.id, removed));

    for (const [i, v] of input.variants.entries()) {
      const row = {
        sku: emptyToNull(v.sku),
        color: emptyToNull(v.color),
        size: v.size.trim(),
        priceIdr: v.priceIdr,
        salePriceIdr: v.salePriceIdr,
        stock: v.stock,
        isActive: v.isActive,
        sortOrder: i,
      };
      const old = v.id ? existingById.get(v.id) : undefined;
      if (v.id && !old) throw new UserError(`Varian #${i + 1} bukan milik produk ini`);
      let variantId: number;
      let delta: number;
      if (old) {
        await tx.update(productVariants).set(row).where(eq(productVariants.id, old.id));
        variantId = old.id;
        delta = v.stock - old.stock;
      } else {
        variantId = (await tx.insert(productVariants).values({ ...row, productId }).returning({ id: productVariants.id }))[0].id;
        delta = v.stock;
      }
      if (delta !== 0) {
        await tx.insert(stockMovements).values({ variantId, delta, reason: "adjustment", note: "Diubah lewat panel admin" });
      }
    }

    return { id: productId, slug };
  });
}

/**
 * Hapus produk beserta varian, foto, dan riwayat stoknya. Pesanan lama tetap aman karena
 * order_items menyimpan salinan nama & harga (variant_id-nya menjadi kosong).
 * Foto di Vercel Blob dihapus setelah data di database terhapus.
 */
export async function deleteProduct(id: number): Promise<{ slug: string }> {
  const product = await db.query.products.findFirst({ where: eq(products.id, id), with: { images: true } });
  if (!product) throw new UserError("Produk tidak ditemukan");
  await db.delete(products).where(eq(products.id, id));
  await Promise.allSettled(product.images.map((img) => deleteStoredImage(img.url)));
  return { slug: product.slug };
}

export type MoveTarget = "top" | "up" | "down" | "bottom";

/**
 * Geser urutan tampil produk. Urutan disimpan sebagai angka di products.sort_order
 * (0 = paling atas/kiri). Setelah digeser, semua produk dinomori ulang 0,1,2,... dalam
 * satu transaksi, jadi tidak pernah ada angka ganda atau celah.
 */
export async function moveProduct(id: number, target: MoveTarget) {
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: products.id, sortOrder: products.sortOrder })
      .from(products)
      .orderBy(asc(products.sortOrder), asc(products.id))
      .for("update");
    const from = rows.findIndex((r) => r.id === id);
    if (from < 0) throw new UserError("Produk tidak ditemukan");
    const to = { top: 0, up: from - 1, down: from + 1, bottom: rows.length - 1 }[target];
    if (to < 0 || to >= rows.length || to === from) return;
    const [moved] = rows.splice(from, 1);
    rows.splice(to, 0, moved);
    for (const [i, r] of rows.entries()) {
      if (r.sortOrder !== i) await tx.update(products).set({ sortOrder: i }).where(eq(products.id, r.id));
    }
  });
}

/** Error yang pesannya aman ditampilkan ke admin. */
export class UserError extends Error {}
