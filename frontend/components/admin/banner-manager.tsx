"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteBannerAction,
  moveBannerAction,
  replaceBannerImageAction,
  toggleBannerAction,
  updateBannerAction,
  uploadBannerAction,
} from "@/backend/controllers/banners";
import { resizeImage } from "./resize-image";

type Banner = { id: number; url: string; alt: string; linkUrl: string; isActive: boolean };
type ProductOption = { name: string; slug: string; active: boolean };
type Result = { ok: boolean; error?: string };

// text-base di HP supaya iPhone tidak auto-zoom saat mengetik
const input = "w-full min-w-0 rounded border border-gray-300 px-2 py-2 text-base focus:border-gray-900 focus:outline-none sm:py-1.5 sm:text-sm";
const CUSTOM = "__custom__";

export default function BannerManager({ banners, products }: { banners: Banner[]; products: ProductOption[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const upload = (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    startTransition(async () => {
      setError(null);
      for (const [i, f] of list.entries()) {
        setStatus(`Mengupload ${i + 1}/${list.length}...`);
        const fd = new FormData();
        fd.append("file", await resizeImage(f));
        const res = await uploadBannerAction(fd);
        if (!res.ok) {
          setError(`${f.name}: ${res.error}`);
          break;
        }
      }
      setStatus(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <p className="mb-2 text-sm font-medium">Tambah banner baru</p>
        <input ref={fileRef} type="file" accept="image/*" multiple disabled={pending} onChange={(e) => upload(e.target.files)} className="text-sm" />
        {status && <span className="ml-3 text-sm text-gray-600">{status}</span>}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      {banners.length === 0 && <p className="text-sm text-gray-500">Belum ada banner. Slideshow disembunyikan di beranda.</p>}
      <ol className="space-y-3">
        {banners.map((b, i) => (
          <BannerRow key={b.id} banner={b} index={i} total={banners.length} products={products} />
        ))}
      </ol>
    </div>
  );
}

function BannerRow({ banner: b, index: i, total, products }: { banner: Banner; index: number; total: number; products: ProductOption[] }) {
  const router = useRouter();
  const replaceRef = useRef<HTMLInputElement>(null);
  const productLink = (slug: string) => `/products/${slug}`;
  const isProductLink = products.some((p) => productLink(p.slug) === b.linkUrl);
  const [choice, setChoice] = useState(b.linkUrl === "" ? "" : isProductLink ? b.linkUrl : CUSTOM);
  const [custom, setCustom] = useState(isProductLink ? "" : b.linkUrl);
  const [alt, setAlt] = useState(b.alt);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const linkUrl = choice === CUSTOM ? custom : choice;
  const dirty = linkUrl !== b.linkUrl || alt !== b.alt;

  const run = (fn: () => Promise<Result>, okText?: string) =>
    startTransition(async () => {
      setMsg(null);
      const res = await fn();
      if (!res.ok) setMsg({ ok: false, text: res.error ?? "Gagal" });
      else if (okText) setMsg({ ok: true, text: okText });
      router.refresh();
    });

  const replace = (file: File | undefined) => {
    if (!file) return;
    run(async () => {
      const fd = new FormData();
      fd.append("file", await resizeImage(file));
      const res = await replaceBannerImageAction(b.id, fd);
      if (replaceRef.current) replaceRef.current.value = "";
      return res;
    }, "Foto banner diganti.");
  };

  return (
    <li className={`rounded-lg border border-gray-200 bg-white p-3 ${b.isActive ? "" : "opacity-70"}`} data-banner-id={b.id}>
      <div className="flex flex-wrap items-start gap-4">
        <span className="hidden w-6 pt-1 text-center text-sm text-gray-500 sm:block">{i + 1}</span>
        <div className="w-full space-y-2 sm:w-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.url} alt="" className="aspect-[3/1] w-full rounded sm:w-64 bg-gray-100 object-cover" />
          <label className="inline-block cursor-pointer rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-100">
            {pending ? "Memproses..." : "Ganti foto"}
            <input ref={replaceRef} type="file" accept="image/*" className="hidden" disabled={pending} onChange={(e) => replace(e.target.files?.[0])} />
          </label>
        </div>

        <div className="w-full space-y-2 text-sm sm:w-auto sm:min-w-[260px] sm:flex-1">
          <label className="block">
            <span className="text-gray-700">Saat diklik, buka</span>
            <select className={input} value={choice} onChange={(e) => setChoice(e.target.value)} disabled={pending}>
              <option value="">Tidak ada link</option>
              <optgroup label="Produk">
                {products.map((p) => (
                  <option key={p.slug} value={productLink(p.slug)}>
                    {p.name}
                    {p.active ? "" : " (tidak tampil)"}
                  </option>
                ))}
              </optgroup>
              <option value={CUSTOM}>Link lain...</option>
            </select>
          </label>
          {choice === CUSTOM && (
            <input
              className={input}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="/products?kategori=dress atau https://..."
              aria-label="Link lain"
            />
          )}
          <label className="block">
            <span className="text-gray-700">Teks alternatif (untuk SEO & pembaca layar)</span>
            <input className={input} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="mis. Koleksi batik tulis terbaru" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={pending || !dirty}
              onClick={() => run(() => updateBannerAction(b.id, { linkUrl, alt }), "Banner disimpan.")}
              className="rounded bg-gray-900 px-4 py-2 text-white sm:px-3 sm:py-1 hover:bg-gray-700 disabled:opacity-40"
            >
              Simpan
            </button>
            {msg && <span className={msg.ok ? "text-green-700" : "text-red-600"}>{msg.text}</span>}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-sm sm:w-auto sm:border-0 sm:pt-0">
          <span className="mr-auto text-gray-500 sm:hidden">Banner #{i + 1}</span>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={b.isActive} disabled={pending} onChange={(e) => run(() => toggleBannerAction(b.id, e.target.checked))} />
            Tampilkan
          </label>
          <button type="button" title="Lebih awal" disabled={pending || i === 0} onClick={() => run(() => moveBannerAction(b.id, -1))} className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-30 sm:px-2 sm:py-0.5">↑</button>
          <button type="button" title="Lebih akhir" disabled={pending || i === total - 1} onClick={() => run(() => moveBannerAction(b.id, 1))} className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-30 sm:px-2 sm:py-0.5">↓</button>
          <button type="button" disabled={pending} onClick={() => confirm("Hapus banner ini?") && run(() => deleteBannerAction(b.id))} className="px-2 text-red-600 hover:underline">
            Hapus
          </button>
        </div>
      </div>
    </li>
  );
}
