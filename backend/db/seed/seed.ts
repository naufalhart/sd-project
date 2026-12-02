// Memindahkan katalog (backend/db/seed/catalog.json) ke database.
// Jalankan: npm run db:seed
// Aman dijalankan ulang: data katalog dihapus lalu diisi ulang. Script menolak jalan kalau sudah
// ada pesanan, supaya data pesanan tidak ikut hilang.
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { count, sql } from "drizzle-orm";

type CatalogVariant = { sku: string | null; color: string | null; size: string; priceIdr: number; stock: number };
type CatalogProduct = {
  slug: string; name: string; category: string | null; description: string | null; details: string | null;
  highlights: string[]; status: "draft" | "active" | "archived"; images: string[]; variants: CatalogVariant[];
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  const { db } = await import("../index");
  const s = await import("../schema");
  const { products: catalog }: { products: CatalogProduct[] } = JSON.parse(
    readFileSync(join(process.cwd(), "backend/db/seed/catalog.json"), "utf8"),
  );

  const [{ value: orderCount }] = await db.select({ value: count() }).from(s.orders);
  if (orderCount > 0) throw new Error(`Sudah ada ${orderCount} pesanan; seed dibatalkan supaya data tidak hilang.`);

  await db.transaction(async (tx) => {
    await tx.execute(
      sql`TRUNCATE order_items, stock_movements, product_images, product_variants, products, categories RESTART IDENTITY`,
    );

    const catNames = [...new Set(catalog.map((p) => p.category).filter((c): c is string => !!c))];
    const cats = catNames.length
      ? await tx.insert(s.categories).values(catNames.map((name, i) => ({ name, slug: slugify(name), sortOrder: i }))).returning()
      : [];
    const catId = Object.fromEntries(cats.map((c) => [c.name, c.id]));

    for (const [order, p] of catalog.entries()) {
      const [prod] = await tx
        .insert(s.products)
        .values({
          slug: p.slug, name: p.name, categoryId: p.category ? catId[p.category] : null,
          description: p.description, details: p.details, highlights: p.highlights, status: p.status, sortOrder: order,
        })
        .returning({ id: s.products.id });

      if (p.images.length)
        await tx.insert(s.productImages).values(p.images.map((url, i) => ({ productId: prod.id, url, alt: p.name, sortOrder: i })));

      const variants = await tx
        .insert(s.productVariants)
        .values(p.variants.map((v, i) => ({ productId: prod.id, sku: v.sku, color: v.color, size: v.size, priceIdr: v.priceIdr, stock: v.stock, sortOrder: i })))
        .returning({ id: s.productVariants.id, stock: s.productVariants.stock });

      const moves = variants.filter((v) => v.stock !== 0);
      if (moves.length)
        await tx.insert(s.stockMovements).values(
          moves.map((v) => ({ variantId: v.id, delta: v.stock, reason: "import" as const, note: "Impor awal dari katalog Excel" })),
        );
    }
  });

  const [{ value: products }] = await db.select({ value: count() }).from(s.products);
  const [{ value: variants }] = await db.select({ value: count() }).from(s.productVariants);
  const [{ total }] = await db.select({ total: sql<number>`coalesce(sum(stock),0)::int` }).from(s.productVariants);
  console.log(`Selesai: ${products} produk, ${variants} varian, total stok ${total} pcs.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
