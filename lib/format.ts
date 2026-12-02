const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export const formatIdr = (n: number) => idr.format(n);

export const formatPriceRange = (min: number, max: number) =>
  min === max ? formatIdr(min) : `${formatIdr(min)} - ${formatIdr(max)}`;
