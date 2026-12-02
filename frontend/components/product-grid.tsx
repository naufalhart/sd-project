import Link from "next/link";
import { getActiveProducts, NO_PHOTO } from "@/backend/models/products";
import Price from "@/frontend/components/price";

export default async function ProductGrid({
  excludeSlug,
  limit,
}: { excludeSlug?: string; limit?: number } = {}) {
  let products = (await getActiveProducts()).filter((p) => p.slug !== excludeSlug);
  if (limit) products = products.slice(0, limit);

  if (products.length === 0) {
    return <p className="mt-10 text-center text-sm italic text-mocca">New pieces are coming soon.</p>;
  }

  return (
    <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-14">
      {products.map((p) => {
        const onSale = !!p.originalPriceIdr;
        return (
          <Link key={p.slug} href={`/products/${p.slug}`} className="group block">
            <div className="relative aspect-[3/4] overflow-hidden bg-cream">
              {p.image === NO_PHOTO ? (
                // Belum ada foto: tampilkan kartu krem bertuliskan nama, bukan ikon "no photo"
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 border border-sand/60 p-6 text-center">
                  <span className="font-serif text-3xl italic text-gold">SD</span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-mocca/70">Photo coming soon</span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04] ${
                    p.inStock ? "" : "opacity-60 grayscale-[40%]"
                  }`}
                />
              )}
              {!p.inStock ? (
                <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-ink">
                  Sold out
                </span>
              ) : onSale ? (
                <span className="absolute left-3 top-3 bg-maroon px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-ivory">
                  Sale
                </span>
              ) : null}
            </div>
            <div className="mt-4 text-center">
              <h3 className="font-serif text-lg leading-snug text-ink transition-colors group-hover:text-gold-dark sm:text-xl">
                {p.name}
              </h3>
              <p className="mt-1 text-sm text-ink/80">
                <Price priceIdr={p.priceIdr} originalPriceIdr={p.originalPriceIdr} className="justify-center" />
              </p>
              {p.inStock && p.colorCount > 1 && (
                <p className="mt-1 text-xs tracking-wide text-mocca/80">{p.colorCount} colours</p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
