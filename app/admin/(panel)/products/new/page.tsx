import Link from "next/link";
import ProductForm from "@/frontend/components/admin/product-form";
import { listCategoryNames } from "@/backend/models/admin-products";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await listCategoryNames();
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:underline">← Semua produk</Link>
      <h1 className="mb-1 mt-2 text-2xl font-bold">Tambah produk</h1>
      <p className="mb-6 text-sm text-gray-500">Foto bisa ditambahkan setelah produk disimpan.</p>
      <ProductForm
        categories={categories}
        initial={{
          name: "",
          slug: "",
          category: "",
          status: "draft",
          description: "",
          details: "",
          highlights: [],
          variants: [{ sku: "", color: "", size: "All Size", priceIdr: 0, salePriceIdr: null, stock: 0, isActive: true }],
        }}
      />
    </div>
  );
}
