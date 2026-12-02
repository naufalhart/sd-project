// Operasi tulis foto produk (dipakai oleh panel admin nanti, dan script upload).
import "server-only";
import { and, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { deleteStoredImage, uploadProductImage } from "@/lib/storage";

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
