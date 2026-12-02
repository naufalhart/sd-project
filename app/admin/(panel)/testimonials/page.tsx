import TestimonialManager from "@/frontend/components/admin/testimonial-manager";
import { listAllTestimonials } from "@/backend/models/testimonials";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const rows = await listAllTestimonials();
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Testimoni</h1>
      <p className="mb-6 text-sm text-gray-500">
        Ulasan pelanggan yang tampil bergerak di beranda (bagian &quot;Loved by our customers&quot;). Kategori otomatis
        ditulis huruf besar, mis. GRADUATION atau LEBARAN. Kalau tidak ada testimoni yang ditampilkan, bagian ini
        disembunyikan dari beranda.
      </p>
      <TestimonialManager
        items={rows.map((t) => ({
          id: t.id,
          quote: t.quote,
          category: t.category,
          customerName: t.customerName,
          isActive: t.isActive,
        }))}
      />
    </div>
  );
}
