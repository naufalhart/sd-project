import { notFound } from "next/navigation";
import Navbar from "../../components/navbar/page";
import Footer from "../../components/footer/page";
import ProductGrid from "@/components/product-grid";
import ProductDetail from "@/components/product-detail";
import { getProductBySlug } from "@/lib/products";

export const revalidate = 300;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      <Navbar />
      <div className="bg-white font-serif">
        <div className="pt-6">
          <ProductDetail product={product} />
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 font-serif
                     mx-auto max-w-2xl px-4 mt-12 sm:px-6 lg:max-w-7xl lg:px-8">Explore more</h2>
          <ProductGrid excludeSlug={product.slug} />
          <Footer />
        </div>
      </div>
    </>
  );
}
