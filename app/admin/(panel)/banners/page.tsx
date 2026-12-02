import BannerManager from "@/frontend/components/admin/banner-manager";
import { listAllBanners } from "@/backend/models/banners";
import { listProductsForAdmin } from "@/backend/models/admin-products";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const [banners, products] = await Promise.all([listAllBanners(), listProductsForAdmin()]);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Banner slideshow</h1>
      <p className="mb-6 text-sm text-gray-500">
        Foto yang tampil bergantian di bagian atas beranda. Ukuran ideal 1920 × 640 piksel (rasio 3:1). Di HP banner tampil lebih tinggi (16:9), jadi letakkan tulisan/objek penting di tengah foto. Setiap banner bisa diberi link ke produk tertentu.
      </p>
      <BannerManager
        banners={banners.map((b) => ({ id: b.id, url: b.url, alt: b.alt ?? "", linkUrl: b.linkUrl ?? "", isActive: b.isActive }))}
        products={products.map((p) => ({ name: p.name, slug: p.slug, active: p.status === "active" }))}
      />
    </div>
  );
}
