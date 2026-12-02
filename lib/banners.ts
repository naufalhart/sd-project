// Banner slideshow beranda (Model). Fotonya di Vercel Blob, urutannya diatur lewat sort_order.
import "server-only";
import { asc, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { deleteStoredImage, uploadBannerImage } from "@/lib/storage";

export type BannerView = { url: string; alt: string; linkUrl: string | null };

export async function getActiveBanners(): Promise<BannerView[]> {
  const rows = await db
    .select()
    .from(banners)
    .where(eq(banners.isActive, true))
    .orderBy(asc(banners.sortOrder), asc(banners.id));
  return rows.map((b) => ({ url: b.url, alt: b.alt ?? "ShintaDewi", linkUrl: b.linkUrl }));
}

export async function addBanner(data: Blob | Buffer, contentType: string, alt?: string) {
  const url = await uploadBannerImage(data, contentType);
  const [{ last }] = await db.select({ last: max(banners.sortOrder) }).from(banners);
  const [row] = await db
    .insert(banners)
    .values({ url, alt: alt ?? null, sortOrder: (last ?? -1) + 1 })
    .returning();
  return row;
}

export async function removeBanner(id: number) {
  const [row] = await db.delete(banners).where(eq(banners.id, id)).returning();
  if (row) await deleteStoredImage(row.url);
  return row;
}
