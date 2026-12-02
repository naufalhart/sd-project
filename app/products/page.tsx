import Navbar from "@/frontend/components/navbar";
import Footer from "@/frontend/components/footer";
import ProductGrid from "@/frontend/components/product-grid";
import SectionHeading from "@/frontend/components/section-heading";

// Data produk di-cache dan diperbarui paling lama tiap 5 menit
export const revalidate = 300;

export const metadata = { title: "Collection | ShintaDewi Batik" };

export default function ProductsPage() {
  return (
    <>
      <Navbar />
      <main>
        <div className="bg-cream">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <SectionHeading
              as="h1"
              eyebrow="Shop"
              title="The Collection"
              subtitle="Modern batik and kebaya for graduations, weddings, Lebaran and every celebration in between."
            />
          </div>
        </div>
        <section id="products" className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <ProductGrid />
        </section>
      </main>
      <Footer />
    </>
  );
}
