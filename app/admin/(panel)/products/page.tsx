import Link from "next/link";
import { listProductsForAdmin } from "@/backend/models/admin-products";
import Price from "@/frontend/components/price";
import ProductOrderButtons from "@/frontend/components/admin/product-order-buttons";
import DeleteProductButton from "@/frontend/components/admin/delete-product-button";
import { NO_PHOTO } from "@/backend/models/products";

export const dynamic = "force-dynamic";

const STATUS_LABEL = {
  active: { text: "Tampil", cls: "bg-green-100 text-green-800" },
  draft: { text: "Draft", cls: "bg-yellow-100 text-yellow-800" },
  archived: { text: "Diarsipkan", cls: "bg-gray-200 text-gray-700" },
} as const;

export default async function AdminProductsPage() {
  const products = await listProductsForAdmin();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Produk ({products.length})</h1>
        <Link href="/admin/products/new" className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700">
          + Tambah produk
        </Link>
      </div>

      <p className="mb-4 text-sm text-gray-500">
        Urutan di tabel ini = urutan tampil di website (baris pertama tampil paling kiri atas). Pakai tombol ⤒ ↑ ↓ ⤓
        untuk menggeser. Produk Draft/Diarsipkan tetap punya posisi tetapi tidak tampil.
      </p>

      {/* HP & tablet: kartu */}
      <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
        {products.map((p, i) => (
          <li key={p.id} className="rounded-lg border border-gray-200 bg-white p-3">
            <div className="flex gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image ?? NO_PHOTO} alt="" className="h-20 w-20 flex-shrink-0 rounded object-cover bg-gray-100" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-gray-400">#{i + 1}</div>
                    <div className="truncate font-medium">{p.name}</div>
                  </div>
                  <span className={`flex-shrink-0 rounded px-2 py-0.5 text-xs font-medium ${STATUS_LABEL[p.status].cls}`}>
                    {STATUS_LABEL[p.status].text}
                  </span>
                </div>
                <div className="mt-1 text-sm">
                  {p.variantCount ? <Price priceIdr={p.priceIdr} originalPriceIdr={p.originalPriceIdr} /> : "-"}
                  {p.onSale && !p.originalPriceIdr && <div className="text-xs text-red-700">ada varian diskon</div>}
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {p.category ?? "Tanpa kategori"} · {p.variantCount} varian ·{" "}
                  <span className={p.totalStock === 0 ? "font-medium text-red-600" : ""}>stok {p.totalStock}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
              <ProductOrderButtons productId={p.id} isFirst={i === 0} isLast={i === products.length - 1} />
              <div className="flex items-center gap-4 text-sm">
                <DeleteProductButton productId={p.id} name={p.name} compact />
                <Link href={`/admin/products/${p.id}`} className="rounded bg-gray-900 px-4 py-1.5 font-medium text-white hover:bg-gray-700">
                  Edit
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: tabel */}
      <div className="hidden overflow-x-auto rounded-lg border border-gray-200 bg-white lg:block">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left text-gray-600">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Urutan</th>
              <th className="p-3">Produk</th>
              <th className="p-3">Kategori</th>
              <th className="p-3">Harga</th>
              <th className="p-3 text-right">Varian</th>
              <th className="p-3 text-right">Stok</th>
              <th className="p-3">Status</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} className="border-t border-gray-100">
                <td className="p-3 text-gray-500">{i + 1}</td>
                <td className="p-3">
                  <ProductOrderButtons productId={p.id} isFirst={i === 0} isLast={i === products.length - 1} />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image ?? NO_PHOTO} alt="" className="h-12 w-12 rounded object-cover bg-gray-100" />
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-gray-500">/products/{p.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3">{p.category ?? "-"}</td>
                <td className="p-3 whitespace-nowrap">
                  {p.variantCount ? <Price priceIdr={p.priceIdr} originalPriceIdr={p.originalPriceIdr} /> : "-"}
                  {p.onSale && !p.originalPriceIdr && <div className="text-xs text-red-700">ada varian diskon</div>}
                </td>
                <td className="p-3 text-right">{p.variantCount}</td>
                <td className={`p-3 text-right ${p.totalStock === 0 ? "text-red-600" : ""}`}>{p.totalStock}</td>
                <td className="p-3">
                  <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_LABEL[p.status].cls}`}>
                    {STATUS_LABEL[p.status].text}
                  </span>
                </td>
                <td className="p-3 text-right whitespace-nowrap">
                  <Link href={`/admin/products/${p.id}`} className="mr-3 font-medium text-indigo-600 hover:underline">
                    Edit
                  </Link>
                  <DeleteProductButton productId={p.id} name={p.name} compact />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
