"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteProductImageAction,
  moveProductImageAction,
  uploadProductImageAction,
} from "@/backend/controllers/products";
import { resizeImage } from "./resize-image";

type Img = { id: number; url: string };

export default function ProductImages({ productId, images }: { productId: number; images: Img[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      setError(null);
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Gagal");
      router.refresh();
    });

  const upload = (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    startTransition(async () => {
      setError(null);
      for (const [i, f] of list.entries()) {
        setStatus(`Mengupload ${i + 1}/${list.length}...`);
        const fd = new FormData();
        fd.append("file", await resizeImage(f));
        const res = await uploadProductImageAction(productId, fd);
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
    <div>
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        {images.map((img, i) => (
          <div key={img.id} className="rounded border border-gray-200 p-1 sm:w-36">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="" className="aspect-square w-full rounded object-cover bg-gray-100 sm:h-36" />
            <div className="mt-1 flex items-center justify-between text-xs">
              {i === 0 ? <span className="font-medium text-green-700">Foto utama</span> : <span className="text-gray-400">#{i + 1}</span>}
              <span>
                <button type="button" disabled={pending || i === 0} onClick={() => run(() => moveProductImageAction(productId, img.id, -1))} className="px-2 py-1 disabled:opacity-30 sm:px-1 sm:py-0" title="Geser ke kiri">←</button>
                <button type="button" disabled={pending || i === images.length - 1} onClick={() => run(() => moveProductImageAction(productId, img.id, 1))} className="px-2 py-1 disabled:opacity-30 sm:px-1 sm:py-0" title="Geser ke kanan">→</button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => confirm("Hapus foto ini?") && run(() => deleteProductImageAction(productId, img.id))}
                  className="px-2 py-1 text-red-600 disabled:opacity-30 sm:px-1 sm:py-0"
                >
                  Hapus
                </button>
              </span>
            </div>
          </div>
        ))}
        {images.length === 0 && <p className="col-span-2 text-sm text-gray-500">Belum ada foto. Website akan menampilkan gambar &quot;no photo&quot;.</p>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" multiple disabled={pending} onChange={(e) => upload(e.target.files)} className="text-sm" />
        {status && <span className="text-sm text-gray-600">{status}</span>}
      </div>
      <p className="mt-1 text-xs text-gray-500">Bisa pilih beberapa foto sekaligus. Foto otomatis dikecilkan. Foto pertama jadi foto utama di daftar produk.</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
