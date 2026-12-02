"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProductDetail as ProductDetailData } from "@/backend/models/products";
import Price from "@/frontend/components/price";
import { SHOPEE_URL, whatsappLink } from "@/frontend/lib/site";

export default function ProductDetail({ product }: { product: ProductDetailData }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const [pageUrl, setPageUrl] = useState("");
  const images = product.images;
  // Produk tanpa foto mendapat gambar "nophoto" dari backend; tampilkan kartu krem sebagai gantinya
  const noPhoto = images.length === 1 && images[0].endsWith("/nophoto.png");

  useEffect(() => setPageUrl(window.location.href), []);

  // Tutup panduan ukuran dengan tombol Esc
  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowGuide(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showGuide]);

  const go = (i: number) => setCurrentIndex((i + images.length) % images.length);

  // Warna/ukuran dianggap tersedia kalau ada varian dengan stok > 0
  const colorInStock = (c: string) => product.variants.some((v) => v.color === c && v.stock > 0);
  const sizeInStock = (s: string) => product.variants.some((v) => v.size === s && v.stock > 0);

  const waMessage = `Hello ShintaDewi, I am interested in "${product.name}".${pageUrl ? `\n${pageUrl}` : ""}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] text-ink/50">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-gold-dark">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href="/products" className="hover:text-gold-dark">Collection</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink/80">{product.name}</li>
        </ol>
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Galeri */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={`relative aspect-[3/4] w-16 flex-shrink-0 overflow-hidden bg-cream transition sm:w-full ${
                    i === currentIndex ? "ring-1 ring-gold ring-offset-2" : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="group relative aspect-[3/4] w-full flex-1 overflow-hidden bg-cream">
            {noPhoto && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-sand/60">
                <span className="font-serif text-5xl italic text-gold">SD</span>
                <span className="text-[11px] uppercase tracking-[0.25em] text-mocca/70">Photo coming soon</span>
              </div>
            )}
            {!noPhoto && images.map((img, i) => (
              <Image
                key={i}
                src={img}
                alt={`${product.name} ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className={`object-cover transition-opacity duration-500 ${i === currentIndex ? "opacity-100" : "opacity-0"}`}
              />
            ))}
            {images.length > 1 && (
              <>
                <GalleryButton side="left" onClick={() => go(currentIndex - 1)} />
                <GalleryButton side="right" onClick={() => go(currentIndex + 1)} />
              </>
            )}
          </div>
        </div>

        {/* Info produk */}
        <div className="lg:pt-4">
          <h1 className="font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-xl text-ink">
            <Price priceIdr={product.priceIdr} originalPriceIdr={product.originalPriceIdr} />
          </p>
          {!product.inStock && (
            <p className="mt-3 inline-block bg-cream px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-mocca">
              Currently sold out
            </p>
          )}

          {product.description && (
            <p className="mt-6 leading-relaxed text-ink/75">{product.description}</p>
          )}

          <div className="mt-8 border-t border-sand/70 pt-8">
            {product.colors.length > 0 && (
              <OptionGroup label="Colour" options={product.colors} inStock={colorInStock} />
            )}

            <div className={product.colors.length > 0 ? "mt-7" : ""}>
              <OptionGroup
                label="Size"
                options={product.sizes}
                inStock={sizeInStock}
                action={
                  <button
                    onClick={() => setShowGuide(true)}
                    className="text-xs uppercase tracking-[0.15em] text-gold-dark underline decoration-gold/50 underline-offset-4 hover:text-maroon"
                  >
                    Size guide
                  </button>
                }
              />
            </div>
          </div>

          {/* Pemesanan */}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-ink px-6 py-4 text-center text-xs uppercase tracking-[0.25em] text-ivory transition hover:bg-maroon"
            >
              Order via WhatsApp
            </a>
            <a
              href={SHOPEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 border border-ink px-6 py-4 text-center text-xs uppercase tracking-[0.25em] text-ink transition hover:bg-cream"
            >
              Shop on Shopee
            </a>
          </div>
          <p className="mt-3 text-xs text-ink/50">Ask us anything about sizing or colours before you order.</p>

          {/* Info tambahan */}
          <div className="mt-10 border-t border-sand/70">
            {product.highlights.length > 0 && (
              <Accordion title="Highlights" defaultOpen>
                <ul className="space-y-2">
                  {product.highlights.map((item, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Accordion>
            )}
            {product.details && (
              <Accordion title="Details">
                <p className="whitespace-pre-line">{product.details}</p>
              </Accordion>
            )}
            <Accordion title="How to order">
              <p>
                Orders are handled personally through WhatsApp and our Shopee store. We are happy to help with
                sizing, colour choices and matching pieces for your occasion.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Modal panduan ukuran */}
      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
        >
          <div className="relative w-full max-w-2xl bg-white p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowGuide(false)}
              className="absolute right-4 top-3 text-2xl text-ink/50 hover:text-ink"
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-center font-serif text-3xl text-ink">Size Guide</h2>
            <div className="relative mt-6 h-[60vh] max-h-[480px] w-full">
              <Image src="/image/size-guide.webp" alt="Size guide chart" fill className="object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OptionGroup({
  label,
  options,
  inStock,
  action,
}: {
  label: string;
  options: string[];
  inStock: (o: string) => boolean;
  action?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-[0.2em] text-ink">
          {label} <span className="ml-1 normal-case tracking-normal text-ink/50">({options.length})</span>
        </h3>
        {action}
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {options.map((o) => {
          const available = inStock(o);
          return (
            <li
              key={o}
              title={available ? o : `${o} (sold out)`}
              className={`border px-4 py-2 text-sm ${
                available ? "border-sand text-ink" : "border-sand/60 text-ink/35 line-through"
              }`}
            >
              {o}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-sand/70">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-xs uppercase tracking-[0.2em] text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="text-lg leading-none text-gold transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 text-sm leading-relaxed text-ink/75">{children}</div>
    </details>
  );
}

function GalleryButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-ink shadow-sm transition hover:bg-white [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 ${
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d={side === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}
