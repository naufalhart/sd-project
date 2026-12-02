import { formatIdr } from "@/frontend/lib/format";

/** Harga produk: harga normal, atau harga diskon + harga normal dicoret. */
export default function Price({
  priceIdr,
  originalPriceIdr,
  className = "",
}: {
  priceIdr: number;
  originalPriceIdr: number | null;
  className?: string;
}) {
  if (!originalPriceIdr) return <span className={className}>{formatIdr(priceIdr)}</span>;
  const off = Math.round((1 - priceIdr / originalPriceIdr) * 100);
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className="text-maroon">{formatIdr(priceIdr)}</span>
      <s className="text-[0.85em] font-normal text-ink/40">{formatIdr(originalPriceIdr)}</s>
      {off > 0 && <span className="text-[0.75em] font-medium text-maroon">-{off}%</span>}
    </span>
  );
}
