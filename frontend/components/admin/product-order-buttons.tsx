"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { moveProductAction } from "@/backend/controllers/products";
import type { MoveTarget } from "@/backend/models/admin-products";

// tombol lebih besar di layar sentuh (HP/tablet), ringkas di desktop
const btn = "rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 disabled:opacity-30 lg:px-1.5 lg:py-0.5 lg:text-xs";

/** Tombol geser urutan produk di daftar admin (urutan = urutan tampil di website). */
export default function ProductOrderButtons({ productId, isFirst, isLast }: { productId: number; isFirst: boolean; isLast: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const move = (target: MoveTarget) =>
    startTransition(async () => {
      const res = await moveProductAction(productId, target);
      if (!res.ok) alert(res.error);
      router.refresh();
    });

  return (
    <div className="flex gap-1 whitespace-nowrap">
      <button type="button" title="Pindah ke paling atas" disabled={pending || isFirst} onClick={() => move("top")} className={btn}>⤒</button>
      <button type="button" title="Naik satu" disabled={pending || isFirst} onClick={() => move("up")} className={btn}>↑</button>
      <button type="button" title="Turun satu" disabled={pending || isLast} onClick={() => move("down")} className={btn}>↓</button>
      <button type="button" title="Pindah ke paling bawah" disabled={pending || isLast} onClick={() => move("bottom")} className={btn}>⤓</button>
    </div>
  );
}
