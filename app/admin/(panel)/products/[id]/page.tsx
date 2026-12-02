import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/frontend/components/admin/product-form";
import ProductImages from "@/frontend/components/admin/product-images";
import DeleteProductButton from "@/frontend/components/admin/delete-product-button";
import { getProductForAdmin, listCategoryNames } from "@/backend/models/admin-products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const id = Number.parseInt((await params).id, 10);
  if (!Number.isInteger(id)) notFound();
  const [product, categories, { saved }] = await Promise.all([getProductForAdmin(id), listCategoryNames(), searchParams]);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:underline">← Semua produk</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-bold">Edit: {product.name}</h1>
        {product.status === "active" && (
          <Link href={`/products/${product.slug}`} target="_blank" className="text-sm text-indigo-600 hover:underline">
            Lihat di website ↗
          </Link>
        )}
      </div>
      {saved && <p className="mb-4 rounded bg-green-50 px-3 py-2 text-sm text-green-800">Produk berhasil disimpan.</p>}

      <section className="mb-8 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Foto produk</h2>
        <ProductImages productId={product.id} images={product.images.map((i) => ({ id: i.id, url: i.url }))} />
      </section>

      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category?.name ?? "",
          status: product.status,
          description: product.description ?? "",
          details: product.details ?? "",
          highlights: product.highlights,
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku ?? "",
            color: v.color ?? "",
            size: v.size,
            priceIdr: v.priceIdr,
            salePriceIdr: v.salePriceIdr,
            stock: v.stock,
            isActive: v.isActive,
          })),
        }}
      />

      <section className="mt-10 rounded-lg border border-red-200 bg-white p-4">
        <h2 className="font-semibold text-red-700">Hapus produk</h2>
        <p className="mb-3 mt-1 text-sm text-gray-600">
          Produk, semua varian, stok, dan fotonya akan dihapus permanen. Kalau hanya ingin menyembunyikan sementara,
          ubah status menjadi Draft atau Diarsipkan.
        </p>
        <DeleteProductButton productId={product.id} name={product.name} redirectTo="/admin/products" />
      </section>
    </div>
  );
}
