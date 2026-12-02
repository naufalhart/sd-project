import SectionHeading from "@/frontend/components/section-heading";
import { getActiveTestimonials, type TestimonialView } from "@/backend/models/testimonials";

// Testimoni diatur dari panel admin (/admin/testimonials).
// Kartu berjalan otomatis dari kiri ke kanan; judul bagian tetap diam.
export default async function Testimoni() {
  const items = await getActiveTestimonials();
  if (items.length === 0) return null;

  // Ulangi daftar sampai cukup panjang untuk memenuhi layar lebar, lalu gandakan
  // supaya animasinya bisa berputar tanpa jeda (translate -50% -> 0).
  const base: TestimonialView[] = [];
  while (base.length < 6) base.push(...items);
  const track = [...base, ...base];
  const duration = base.length * 9; // detik per putaran

  return (
    <section id="testimoni" className="scroll-mt-28 overflow-hidden bg-blush/50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Kind words" title="Loved by our customers" />
      </div>

      <div className="marquee mt-14" aria-label="Customer testimonials">
        <ul className="marquee-track flex w-max gap-6 px-3" style={{ animationDuration: `${duration}s` }}>
          {track.map((t, i) => (
            <li
              key={i}
              aria-hidden={i >= items.length ? true : undefined}
              className="flex w-[300px] flex-shrink-0 flex-col bg-white px-8 py-10 text-center sm:w-[360px]"
            >
              <span aria-hidden className="font-serif text-6xl leading-none text-gold">&ldquo;</span>
              <blockquote className="mt-2 flex-1 font-serif text-xl italic leading-relaxed text-ink">{t.quote}</blockquote>
              <div className="mt-8">
                <div className="text-sm font-medium tracking-wide text-ink">{t.customerName}</div>
                {t.category && (
                  <div className="mt-1 text-[11px] uppercase tracking-[0.25em] text-gold-dark">{t.category}</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
