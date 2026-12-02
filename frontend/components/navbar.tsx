"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/frontend/lib/site";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40">
      {/* Strip tagline */}
      <div className="bg-maroon text-ivory">
        <p className="mx-auto max-w-7xl px-4 py-2 text-center text-[10px] uppercase tracking-[0.25em] sm:text-[11px] sm:tracking-[0.3em]">
          <span className="hidden sm:inline">Modern Batik &amp; Kebaya · </span>Embracing Elegance
        </p>
      </div>

      <nav className="border-b border-sand/70 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex h-16 max-w-7xl sm:h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex-shrink-0" onClick={() => setOpen(false)}>
            <Image
              src="/image/logo.png"
              alt="ShintaDewi"
              width={783}
              height={210}
              priority
              className="h-9 w-auto sm:h-11"
            />
          </Link>

          {/* Desktop */}
          <ul className="hidden items-center gap-10 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className={`relative py-2 text-[13px] uppercase tracking-[0.2em] transition-colors hover:text-gold-dark
                    after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform
                    ${isActive(l.href) ? "text-ink after:scale-x-100" : "text-ink/70 after:scale-x-0 hover:after:scale-x-100"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="-mr-2 p-2 text-ink md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
              {open ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <ul className="border-t border-sand/70 bg-white px-4 pb-4 md:hidden">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-sand/50 py-4 font-serif text-xl text-ink last:border-0"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
