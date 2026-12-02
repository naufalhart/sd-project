"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/backend/controllers/products";

export default function DeleteProductButton({
  productId,
  name,
  redirectTo,
  compact = false,
}: {
  productId: number;
  name: string;
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (!confirm(`Hapus produk "${name}" beserta semua varian dan fotonya? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      const res = await deleteProductAction(productId);
      if (!res.ok) {
        alert(res.error);
        return;
      }
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className={
        compact
          ? "font-medium text-red-600 hover:underline disabled:opacity-50"
          : "rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
      }
    >
      {pending ? "Menghapus..." : compact ? "Hapus" : "Hapus produk ini"}
    </button>
  );
}
