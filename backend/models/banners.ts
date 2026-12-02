// Banner slideshow beranda (Model). Fotonya di Vercel Blob, urutannya diatur lewat sort_order.
import "server-only";
import { asc, eq, max } from "drizzle-orm";
import { db } from "@/backend/db";
import { banners } from "@/backend/db/schema";
import { deleteStoredImage, uploadBannerImage } from "@/backend/lib/storage";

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

export async function listAllBanners() {
  return db.select().from(banners).orderBy(asc(banners.sortOrder), asc(banners.id));
}

/**
 * Link banner hanya boleh path di website ini (mis. /products/kirana-set) atau alamat https://.
 * Mengembalikan null kalau kosong; melempar error kalau formatnya tidak aman/tidak valid.
 */
export function normalizeBannerLink(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^https:\/\/[^\s]+$/i.test(s)) return s;
  throw new BannerLinkError("Link harus diawali / (halaman di website ini) atau https://");
}

export class BannerLinkError extends Error {}

export async function updateBanner(id: number, data: { linkUrl: string | null; alt: string | null }) {
  await db
    .update(banners)
    .set({ linkUrl: normalizeBannerLink(data.linkUrl), alt: data.alt?.trim() || null })
    .where(eq(banners.id, id));
}

/** Ganti foto banner tanpa mengubah urutan & link-nya. Foto lama di Blob dihapus. */
export async function replaceBannerImage(id: number, data: Blob | Buffer, contentType: string) {
  const [old] = await db.select().from(banners).where(eq(banners.id, id));
  if (!old) throw new BannerLinkError("Banner tidak ditemukan");
  const url = await uploadBannerImage(data, contentType);
  await db.update(banners).set({ url }).where(eq(banners.id, id));
  await deleteStoredImage(old.url).catch(() => {});
}

export async function setBannerActive(id: number, isActive: boolean) {
  await db.update(banners).set({ isActive }).where(eq(banners.id, id));
}

/** Geser urutan banner: -1 = lebih awal di slideshow, 1 = lebih akhir. */
export async function moveBanner(id: number, direction: -1 | 1) {
  const rows = await listAllBanners();
  const i = rows.findIndex((r) => r.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await db.transaction(async (tx) => {
    for (const [idx, r] of rows.entries()) {
      await tx.update(banners).set({ sortOrder: idx }).where(eq(banners.id, r.id));
    }
  });
}
