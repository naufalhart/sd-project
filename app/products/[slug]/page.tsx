import { notFound } from "next/navigation";
import Navbar from "@/frontend/components/navbar";
import Footer from "@/frontend/components/footer";
import ProductGrid from "@/frontend/components/product-grid";
import ProductDetail from "@/frontend/components/product-detail";
import SectionHeading from "@/frontend/components/section-heading";
import { getProductBySlug } from "@/backend/models/products";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product ? `${product.name} | ShintaDewi Batik` : "ShintaDewi Batik" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      <Navbar />
      <main>
        <ProductDetail product={product} />
        <section className="mx-auto max-w-7xl border-t border-sand/70 px-4 pt-20 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="You may also like" title="Explore more" />
          <ProductGrid excludeSlug={product.slug} limit={4} />
        </section>
      </main>
      <Footer />
    </>
  );
}
