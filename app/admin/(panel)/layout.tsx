import Link from "next/link";
import { requireAdmin } from "@/backend/lib/auth";
import { logoutAction } from "@/backend/controllers/auth";

export const metadata = { title: "Admin - ShintaDewi" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="font-serif text-lg font-bold">Admin ShintaDewi</span>
          <nav className="order-last flex w-full gap-5 text-sm font-medium sm:order-none sm:w-auto sm:gap-4">
            <Link href="/admin/products" className="hover:underline">Produk</Link>
            <Link href="/admin/banners" className="hover:underline">Banner</Link>
            <Link href="/admin/testimonials" className="hover:underline">Testimoni</Link>
            <Link href="/" target="_blank" className="text-gray-500 hover:underline">Lihat website ↗</Link>
          </nav>
          <form action={logoutAction} className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-gray-500">{admin.username}</span>
            <button className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100">Keluar</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5 sm:px-4 sm:py-6">{children}</main>
    </div>
  );
}
