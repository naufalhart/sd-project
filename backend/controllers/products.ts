"use server";

// Controller untuk panel admin produk. Setiap action wajib cek login dulu.
import { eq } from "drizzle-orm";
import { db } from "@/backend/db";
import { products } from "@/backend/db/schema";
import { requireAdmin } from "@/backend/lib/auth";
import {
  deleteProduct,
  moveProduct,
  PRODUCT_STATUSES,
  saveProduct,
  type MoveTarget,
  UserError,
  validateProduct,
  type ProductInput,
} from "@/backend/models/admin-products";
import { addProductImage, moveProductImage, removeProductImage } from "@/backend/models/product-images";
import { revalidateStorefront } from "@/backend/lib/revalidate";

export type ActionResult = { ok: true; id?: number } | { ok: false; error: string };

const fail = (e: unknown): ActionResult => {
  if (e instanceof UserError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Terjadi kesalahan di server. Coba lagi." };
};

// Data dari browser tidak dipercaya begitu saja: rapikan tipenya dulu.
function sanitize(raw: ProductInput): ProductInput {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const int = (v: unknown) => (typeof v === "number" ? v : Number.parseInt(String(v), 10));
  return {
    id: raw.id ? int(raw.id) : undefined,
    name: str(raw.name),
    slug: str(raw.slug),
    category: str(raw.category),
    status: PRODUCT_STATUSES.includes(raw.status) ? raw.status : "draft",
    description: str(raw.description),
    details: str(raw.details),
    highlights: Array.isArray(raw.highlights) ? raw.highlights.map(str) : [],
    variants: Array.isArray(raw.variants)
      ? raw.variants.map((v) => ({
          id: v.id ? int(v.id) : undefined,
          sku: str(v.sku),
          color: str(v.color),
          size: str(v.size),
          priceIdr: int(v.priceIdr),
          salePriceIdr: v.salePriceIdr == null || String(v.salePriceIdr) === "" ? null : int(v.salePriceIdr),
          stock: int(v.stock),
          isActive: v.isActive !== false,
        }))
      : [],
  };
}

export async function saveProductAction(raw: ProductInput): Promise<ActionResult> {
  await requireAdmin();
  const input = sanitize(raw);
  const invalid = validateProduct(input);
  if (invalid) return { ok: false, error: invalid };
  try {
    let oldSlug: string | undefined;
    if (input.id) {
      oldSlug = (await db.query.products.findFirst({ where: eq(products.id, input.id) }))?.slug;
    }
    const saved = await saveProduct(input);
    revalidateStorefront(saved.slug);
    if (oldSlug && oldSlug !== saved.slug) revalidateStorefront(oldSlug);
    return { ok: true, id: saved.id };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteProductAction(productId: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    const { slug } = await deleteProduct(Number(productId));
    revalidateStorefront(slug);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

const MOVE_TARGETS: MoveTarget[] = ["top", "up", "down", "bottom"];

export async function moveProductAction(productId: number, target: MoveTarget): Promise<ActionResult> {
  await requireAdmin();
  if (!MOVE_TARGETS.includes(target)) return { ok: false, error: "Arah tidak valid" };
  try {
    await moveProduct(Number(productId), target);
    revalidateStorefront();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

async function slugOf(productId: number) {
  const p = await db.query.products.findFirst({ where: eq(products.id, productId) });
  if (!p) throw new UserError("Produk tidak ditemukan");
  return p.slug;
}

export async function uploadProductImageAction(productId: number, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Pilih file foto dulu" };
    const slug = await slugOf(productId);
    await addProductImage(slug, file, file.type);
    revalidateStorefront(slug);
    return { ok: true };
  } catch (e) {
    if (e instanceof Error && /Format foto|Ukuran foto/.test(e.message)) return { ok: false, error: e.message };
    return fail(e);
  }
}

export async function deleteProductImageAction(productId: number, imageId: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    await removeProductImage(productId, imageId);
    revalidateStorefront(await slugOf(productId));
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function moveProductImageAction(productId: number, imageId: number, direction: -1 | 1): Promise<ActionResult> {
  await requireAdmin();
  try {
    await moveProductImage(productId, imageId, direction === -1 ? -1 : 1);
    revalidateStorefront(await slugOf(productId));
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
