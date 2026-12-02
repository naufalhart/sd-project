import "server-only";
import { revalidatePath } from "next/cache";

/** Segarkan cache halaman publik setelah admin mengubah data. */
export function revalidateStorefront(productSlug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  if (productSlug) revalidatePath(`/products/${productSlug}`);
}
