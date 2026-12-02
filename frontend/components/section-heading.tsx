/** Judul bagian: eyebrow kecil emas + judul serif. */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-col items-center text-center">
      {eyebrow && <p className="ornament text-[11px] uppercase tracking-[0.35em] text-gold-dark">{eyebrow}</p>}
      <Tag className="mt-4 font-serif text-4xl font-medium text-ink sm:text-5xl">{title}</Tag>
      {subtitle && <p className="mt-4 max-w-xl text-sm leading-relaxed text-mocca sm:text-base">{subtitle}</p>}
    </div>
  );
}
