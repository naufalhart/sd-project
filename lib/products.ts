// Akses data produk (lapisan Model). Halaman memanggil fungsi di sini, tidak query database langsung.
import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import { products, productImages, productVariants } from "@/db/schema";

export const NO_PHOTO = "/image/nophoto.png";

export type ProductVariantView = {
  id: number;
  sku: string | null;
  color: string | null;
  size: string;
  priceIdr: number;
  stock: number;
};

export type ProductSummary = {
  slug: string;
  name: string;
  image: string;
  colorCount: number;
  minPriceIdr: number;
  maxPriceIdr: number;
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

function toSummary(p: Loaded): ProductSummary {
  const prices = p.variants.map((v) => v.priceIdr);
  return {
    slug: p.slug,
    name: p.name,
    image: p.images[0]?.url ?? NO_PHOTO,
    colorCount: unique(p.variants.map((v) => v.color).filter(Boolean)).length,
    minPriceIdr: prices.length ? Math.min(...prices) : 0,
    maxPriceIdr: prices.length ? Math.max(...prices) : 0,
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
    orderBy: [asc(products.name)],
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
    variants: p.variants.map(({ id, sku, color, size, priceIdr, stock }) => ({ id, sku, color, size, priceIdr, stock })),
  };
}
