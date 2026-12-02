import Image from "next/image";
import Link from "next/link";
import { SOCIAL_LINKS, whatsappLink } from "@/frontend/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="mt-24 bg-cream text-ink">
      {/* Ajakan kontak */}
      <div className="border-b border-sand">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="ornament text-[11px] uppercase tracking-[0.35em] text-gold-dark">Personal styling</p>
          <h2 className="font-serif text-3xl font-medium sm:text-4xl">
            Need help choosing your look?
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-mocca">
            Ask us about sizes, colours, or the right outfit for your graduation, wedding invitation, or Lebaran.
          </p>
          <a
            href={whatsappLink("Hello ShintaDewi, I would like to ask about your collection.")}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-ink px-10 py-3 text-xs uppercase tracking-[0.25em] text-ivory transition hover:bg-maroon"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link href="/" className="inline-block">
            <Image src="/image/logo.png" alt="ShintaDewi" width={783} height={210} className="h-9 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs font-serif text-lg italic text-mocca">Embracing Elegance</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/70">
            Modern batik and kebaya womenswear, designed to make every celebration feel special.
          </p>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-gold-dark">Shop</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link href="/products" className="hover:text-maroon">All collection</Link></li>
            <li><Link href="/#testimoni" className="hover:text-maroon">Testimonials</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-gold-dark">Follow &amp; order</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-maroon">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-sand">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-xs tracking-wide text-ink/60 sm:px-6 lg:px-8">
          © {year} ShintaDewi. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
