// Operasi tulis foto produk (dipakai oleh panel admin nanti, dan script upload).
import "server-only";
import { and, asc, eq, max } from "drizzle-orm";
import { db } from "@/backend/db";
import { productImages, products } from "@/backend/db/schema";
import { deleteStoredImage, uploadProductImage } from "@/backend/lib/storage";

export async function addProductImage(productSlug: string, data: Blob | Buffer, contentType: string) {
  const product = await db.query.products.findFirst({ where: eq(products.slug, productSlug) });
  if (!product) throw new Error(`Produk "${productSlug}" tidak ditemukan`);

  const url = await uploadProductImage(productSlug, data, contentType);
  const [{ last }] = await db
    .select({ last: max(productImages.sortOrder) })
    .from(productImages)
    .where(eq(productImages.productId, product.id));
  const [row] = await db
    .insert(productImages)
    .values({ productId: product.id, url, alt: product.name, sortOrder: (last ?? -1) + 1 })
    .returning();
  return row;
}

export async function removeProductImage(productId: number, imageId: number) {
  const [row] = await db
    .delete(productImages)
    .where(and(eq(productImages.id, imageId), eq(productImages.productId, productId)))
    .returning();
  if (row) await deleteStoredImage(row.url);
  return row;
}

/** Geser urutan foto: -1 = ke kiri (lebih depan), 1 = ke kanan. Foto paling depan = foto utama. */
export async function moveProductImage(productId: number, imageId: number, direction: -1 | 1) {
  const rows = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(asc(productImages.sortOrder), asc(productImages.id));
  const i = rows.findIndex((r) => r.id === imageId);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await db.transaction(async (tx) => {
    for (const [idx, r] of rows.entries()) {
      await tx.update(productImages).set({ sortOrder: idx }).where(eq(productImages.id, r.id));
    }
  });
}
