// Akses data produk (lapisan Model). Halaman memanggil fungsi di sini, tidak query database langsung.
import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { db } from "@/backend/db";
import { products, productImages, productVariants } from "@/backend/db/schema";

export const NO_PHOTO = "/image/nophoto.png";

export type ProductVariantView = {
  id: number;
  sku: string | null;
  color: string | null;
  size: string;
  priceIdr: number; // harga normal
  salePriceIdr: number | null; // harga diskon (opsional)
  stock: number;
};

export type ProductSummary = {
  slug: string;
  name: string;
  image: string;
  colorCount: number;
  /** Harga yang ditampilkan: harga termurah (setelah diskon) dari semua varian aktif. */
  priceIdr: number;
  /** Harga normal varian termurah itu, hanya diisi kalau sedang diskon (untuk harga coret). */
  originalPriceIdr: number | null;
  inStock: boolean;
};

export type ProductDetail = ProductSummary & {
  description: string | null;
  details: string | null;
  highlights: string[];
  images: string[];
  colors: string[];
  sizes: string[];
  variants: ProductVariantView[];
};

const unique = <T,>(xs: T[]) => [...new Set(xs)];

type Loaded = typeof products.$inferSelect & {
  images: (typeof productImages.$inferSelect)[];
  variants: (typeof productVariants.$inferSelect)[];
};

/** Harga yang benar-benar dibayar pembeli untuk satu varian. */
export const effectivePrice = (v: { priceIdr: number; salePriceIdr: number | null }) => v.salePriceIdr ?? v.priceIdr;

/**
 * Harga termurah dari sekumpulan varian. Produk dengan rentang harga (mis. beda warna/kode)
 * ditampilkan dengan harga terendahnya saja. Kalau varian termurah sedang diskon,
 * harga normalnya ikut dikembalikan untuk ditampilkan dicoret.
 */
export function lowestPrice(variants: { priceIdr: number; salePriceIdr: number | null }[]) {
  let best: { priceIdr: number; originalPriceIdr: number | null } | null = null;
  for (const v of variants) {
    const price = effectivePrice(v);
    const original = v.salePriceIdr != null ? v.priceIdr : null;
    // harga sama: utamakan yang diskon supaya harga coret tampil
    if (!best || price < best.priceIdr || (price === best.priceIdr && original && !best.originalPriceIdr)) {
      best = { priceIdr: price, originalPriceIdr: original };
    }
  }
  return best ?? { priceIdr: 0, originalPriceIdr: null };
}

function toSummary(p: Loaded): ProductSummary {
  return {
    slug: p.slug,
    name: p.name,
    image: p.images[0]?.url ?? NO_PHOTO,
    colorCount: unique(p.variants.map((v) => v.color).filter(Boolean)).length,
    ...lowestPrice(p.variants),
    inStock: p.variants.some((v) => v.stock > 0),
  };
}

const withRelations = () => ({
  images: { orderBy: asc(productImages.sortOrder) },
  variants: {
    where: eq(productVariants.isActive, true),
    orderBy: asc(productVariants.sortOrder),
  },
});

export async function getActiveProducts(): Promise<ProductSummary[]> {
  const rows = await db.query.products.findMany({
    where: eq(products.status, "active"),
    // urutan diatur admin (angka kecil = kiri atas); id sebagai penentu kalau angkanya sama
    orderBy: [asc(products.sortOrder), asc(products.id)],
    with: withRelations(),
  });
  return rows.filter((p) => p.variants.length > 0).map(toSummary);
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const p = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.status, "active")),
    with: withRelations(),
  });
  if (!p || p.variants.length === 0) return null;
  return {
    ...toSummary(p),
    description: p.description,
    details: p.details,
    highlights: p.highlights,
    images: p.images.length ? p.images.map((i) => i.url) : [NO_PHOTO],
    colors: unique(p.variants.map((v) => v.color).filter((c): c is string => !!c)),
    sizes: unique(p.variants.map((v) => v.size)),
    variants: p.variants.map(({ id, sku, color, size, priceIdr, salePriceIdr, stock }) => ({ id, sku, color, size, priceIdr, salePriceIdr, stock })),
  };
}
