import Link from "next/link";
import Navbar from "@/frontend/components/navbar";
import Carousel from "@/frontend/components/carousel";
import ProductGrid from "@/frontend/components/product-grid";
import SectionHeading from "@/frontend/components/section-heading";
import Testimoni from "@/frontend/components/testimoni";
import Footer from "@/frontend/components/footer";
import { getActiveBanners } from "@/backend/models/banners";

// Data produk di-cache dan diperbarui paling lama tiap 5 menit
export const revalidate = 300;

const OCCASIONS = [
  { title: "Graduation", text: "Graceful kebaya and batik sets for your wisuda day." },
  { title: "Wedding guest", text: "Refined looks for kondangan, from akad to reception." },
  { title: "Lebaran", text: "Soft colours and matching pieces for the festive season." },
];

export default async function Home() {
  const banners = await getActiveBanners();

  return (
    <>
      <Navbar />
      <main>
        <Carousel slides={banners} />

        {/* Pengantar brand */}
        <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-24">
          <p className="ornament text-[11px] uppercase tracking-[0.35em] text-gold-dark">ShintaDewi Batik</p>
          <h1 className="mt-6 font-serif text-4xl font-medium italic text-ink sm:text-6xl">Embracing Elegance</h1>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-mocca">
            Modern batik and kebaya for women who love tradition with a contemporary touch.
            Thoughtfully designed for the moments you will always remember.
          </p>
        </section>

        {/* Momen / acara */}
        <section className="border-y border-sand/70 bg-ivory">
          <div className="mx-auto grid max-w-7xl divide-y divide-sand/70 px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
            {OCCASIONS.map((o) => (
              <div key={o.title} className="px-6 py-10 text-center">
                <h3 className="font-serif text-2xl text-ink">{o.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-mocca">{o.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Koleksi */}
        <section id="products" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <SectionHeading eyebrow="The collection" title="New arrivals" />
          <ProductGrid limit={8} />
          <div className="mt-14 text-center">
            <Link
              href="/products"
              className="inline-block border border-ink px-10 py-3 text-xs uppercase tracking-[0.25em] text-ink transition hover:bg-ink hover:text-ivory"
            >
              View all collection
            </Link>
          </div>
        </section>

        <Testimoni />
      </main>
      <Footer />
    </>
  );
}
