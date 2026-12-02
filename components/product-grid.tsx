import Link from "next/link";
import { getActiveProducts } from "@/lib/products";
import { formatPriceRange } from "@/lib/format";

export default async function ProductGrid({ excludeSlug }: { excludeSlug?: string } = {}) {
  const products = (await getActiveProducts()).filter((p) => p.slug !== excludeSlug);

  return (
    <section id="products">
      <div className="bg-white font-serif">
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:max-w-7xl lg:px-8">
          {products.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500 italic">Belum ada produk.</p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
              {products.map((p) => (
                <div key={p.slug} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.name}
                    className="aspect-square w-full rounded-md bg-gray-200 object-cover group-hover:opacity-75 lg:aspect-auto lg:h-80"
                  />
                  <div className="mt-4 flex justify-between gap-2">
                    <div>
                      <h3 className="text-sm text-gray-700">
                        <Link href={`/products/${p.slug}`}>
                          <span aria-hidden="true" className="absolute inset-0"></span>
                          {p.name}
                        </Link>
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {p.inStock ? `${p.colorCount || 1} color(s) available` : "Out of stock"}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-gray-900 text-right">
                      {formatPriceRange(p.minPriceIdr, p.maxPriceIdr)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
