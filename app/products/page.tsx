import Navbar from "../components/navbar/page";
import Footer from "../components/footer/page";
import ProductGrid from "@/components/product-grid";

// Data produk di-cache dan diperbarui paling lama tiap 5 menit
export const revalidate = 300;

export default function ProductsPage() {
  return (
    <>
      <Navbar />
      <h2 className="bg-white text-2xl font-bold tracking-tight text-black font-serif
                     mx-auto max-w-2xl px-4 mt-12 sm:px-6 lg:max-w-7xl lg:px-8">Our Products</h2>
      <ProductGrid />
      <Footer />
    </>
  );
}
