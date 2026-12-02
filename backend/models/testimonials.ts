// Testimoni pelanggan di beranda (Model). Urutan diatur lewat sort_order, bisa disembunyikan lewat is_active.
import "server-only";
import { asc, eq, max } from "drizzle-orm";
import { db } from "@/backend/db";
import { testimonials } from "@/backend/db/schema";

export type TestimonialView = { quote: string; category: string; customerName: string };
export type TestimonialInput = { quote: string; category: string; customerName: string };

export class TestimonialError extends Error {}

export async function getActiveTestimonials(): Promise<TestimonialView[]> {
  const rows = await db
    .select()
    .from(testimonials)
    .where(eq(testimonials.isActive, true))
    .orderBy(asc(testimonials.sortOrder), asc(testimonials.id));
  return rows.map((t) => ({ quote: t.quote, category: t.category, customerName: t.customerName }));
}

export async function listAllTestimonials() {
  return db.select().from(testimonials).orderBy(asc(testimonials.sortOrder), asc(testimonials.id));
}

/** Rapikan isian: spasi dibuang, kategori selalu HURUF BESAR. */
function clean(data: TestimonialInput) {
  const quote = (data.quote ?? "").trim();
  const customerName = (data.customerName ?? "").trim();
  const category = (data.category ?? "").trim().toUpperCase();
  if (!quote) throw new TestimonialError("Teks testimoni wajib diisi");
  if (!customerName) throw new TestimonialError("Nama pelanggan wajib diisi");
  if (quote.length > 600) throw new TestimonialError("Teks testimoni maksimal 600 karakter");
  if (customerName.length > 80 || category.length > 40) throw new TestimonialError("Nama/kategori terlalu panjang");
  return { quote, customerName, category };
}

export async function addTestimonial(data: TestimonialInput) {
  const values = clean(data);
  const [{ last }] = await db.select({ last: max(testimonials.sortOrder) }).from(testimonials);
  await db.insert(testimonials).values({ ...values, sortOrder: (last ?? -1) + 1 });
}

export async function updateTestimonial(id: number, data: TestimonialInput) {
  await db.update(testimonials).set(clean(data)).where(eq(testimonials.id, id));
}

export async function setTestimonialActive(id: number, isActive: boolean) {
  await db.update(testimonials).set({ isActive }).where(eq(testimonials.id, id));
}

export async function removeTestimonial(id: number) {
  await db.delete(testimonials).where(eq(testimonials.id, id));
}

/** Geser urutan: -1 = lebih awal, 1 = lebih akhir. */
export async function moveTestimonial(id: number, direction: -1 | 1) {
  const rows = await listAllTestimonials();
  const i = rows.findIndex((r) => r.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await db.transaction(async (tx) => {
    for (const [idx, r] of rows.entries()) {
      await tx.update(testimonials).set({ sortOrder: idx }).where(eq(testimonials.id, r.id));
    }
  });
}
