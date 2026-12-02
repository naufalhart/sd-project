"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ProductInput, VariantInput } from "@/backend/models/admin-products";
import { saveProductAction } from "@/backend/controllers/products";

// text-base di HP supaya iPhone tidak auto-zoom saat mengetik
const input = "w-full min-w-0 rounded border border-gray-300 px-2 py-2 text-base focus:border-gray-900 focus:outline-none sm:py-1.5 sm:text-sm";
const label = "block text-sm font-medium text-gray-700";
// kolom varian di desktop (lg ke atas)
const variantGrid = "lg:grid-cols-[1fr_1.2fr_0.8fr_1.1fr_1.1fr_0.6fr_3rem_7rem] lg:items-center lg:gap-2";

/** Label kolom varian: tampil di HP/tablet, disembunyikan di desktop (ada header kolom). */
function Field({ label: text, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-0.5 block text-xs text-gray-500 lg:hidden">{text}</span>
      {children}
    </label>
  );
}

function VariantActions({ i, move, remove }: { i: number; move: (i: number, d: -1 | 1) => void; remove: (i: number) => void }) {
  return (
    <span className="whitespace-nowrap">
      <button type="button" title="Naik" onClick={() => move(i, -1)} className="px-2 py-1 text-gray-500 hover:text-gray-900 lg:px-1 lg:py-0">↑</button>
      <button type="button" title="Turun" onClick={() => move(i, 1)} className="px-2 py-1 text-gray-500 hover:text-gray-900 lg:px-1 lg:py-0">↓</button>
      <button type="button" onClick={() => remove(i)} className="ml-1 px-2 py-1 text-red-600 hover:underline lg:px-1 lg:py-0">Hapus</button>
    </span>
  );
}

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const blankVariant = (): VariantInput => ({ sku: "", color: "", size: "All Size", priceIdr: 0, salePriceIdr: null, stock: 0, isActive: true });

export default function ProductForm({ initial, categories }: { initial: ProductInput; categories: string[] }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>(initial);
  const [highlightsText, setHighlightsText] = useState(initial.highlights.join("\n"));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const setVariant = (i: number, patch: Partial<VariantInput>) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));

  const moveVariant = (i: number, d: -1 | 1) =>
    setForm((f) => {
      const vs = [...f.variants];
      const j = i + d;
      if (j < 0 || j >= vs.length) return f;
      [vs[i], vs[j]] = [vs[j], vs[i]];
      return { ...f, variants: vs };
    });

  const removeVariant = (i: number) => {
    const v = form.variants[i];
    if (v.id && !confirm(`Hapus varian ${[v.color, v.size].filter(Boolean).join(" / ")}?`)) return;
    setForm((f) => ({ ...f, variants: f.variants.filter((_, j) => j !== i) }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload: ProductInput = {
      ...form,
      slug: form.slug || slugify(form.name),
      highlights: highlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    startTransition(async () => {
      const res = await saveProductAction(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(`/admin/products/${res.id}?saved=1`);
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-4 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">Informasi produk</h2>
        <label className="md:col-span-2">
          <span className={label}>Nama produk *</span>
          <input
            className={input}
            value={form.name}
            required
            onChange={(e) => {
              const name = e.target.value;
              setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
            }}
          />
        </label>
        <label>
          <span className={label}>Slug URL</span>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span className="hidden sm:inline">/products/</span>
            <input
              className={input}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              onBlur={() => set("slug", slugify(form.slug))}
            />
          </div>
        </label>
        <label>
          <span className={label}>Kategori</span>
          <input className={input} list="category-list" value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="mis. Set, Tunic, Dress" />
          <datalist id="category-list">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label>
          <span className={label}>Status</span>
          <select className={input} value={form.status} onChange={(e) => set("status", e.target.value as ProductInput["status"])}>
            <option value="active">Tampil di website</option>
            <option value="draft">Draft (disembunyikan)</option>
            <option value="archived">Diarsipkan</option>
          </select>
        </label>
        <label className="md:col-span-2">
          <span className={label}>Deskripsi</span>
          <textarea className={input} rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </label>
        <label>
          <span className={label}>Highlights (satu per baris)</span>
          <textarea className={input} rows={4} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        </label>
        <label>
          <span className={label}>Detail (bahan, perawatan, dll.)</span>
          <textarea className={input} rows={4} value={form.details} onChange={(e) => set("details", e.target.value)} />
        </label>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Varian, harga & stok</h2>
          <button type="button" onClick={() => set("variants", [...form.variants, blankVariant()])} className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 sm:py-1">
            + Tambah varian
          </button>
        </div>
        {/* Desktop: baris seperti tabel. HP & tablet: satu kartu per varian dengan label di tiap kolom. */}
        <div className={`${variantGrid} hidden border-b border-gray-200 pb-1 text-left text-sm font-medium text-gray-600 lg:grid`}>
          <span>Kode SKU</span>
          <span>Warna</span>
          <span>Ukuran *</span>
          <span>Harga normal (Rp) *</span>
          <span>Harga diskon (Rp)</span>
          <span>Stok *</span>
          <span className="text-center">Aktif</span>
          <span></span>
        </div>
        <ul className="space-y-3 lg:space-y-0">
          {form.variants.map((v, i) => (
            <li
              key={v.id ?? `new-${i}`}
              className={`${variantGrid} grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-gray-200 p-3 sm:grid-cols-3 lg:rounded-none lg:border-0 lg:border-b lg:border-gray-100 lg:px-0 lg:py-1`}
            >
              <div className="col-span-2 flex items-center justify-between sm:col-span-3 lg:hidden">
                <span className="text-sm font-medium text-gray-700">Varian {i + 1}</span>
                <VariantActions i={i} move={moveVariant} remove={removeVariant} />
              </div>
              <Field label="Kode SKU"><input className={input} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} /></Field>
              <Field label="Warna"><input className={input} value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} /></Field>
              <Field label="Ukuran *"><input className={input} value={v.size} required onChange={(e) => setVariant(i, { size: e.target.value })} /></Field>
              <Field label="Harga normal (Rp) *">
                <input className={input} type="number" inputMode="numeric" min={0} step={1} value={v.priceIdr} required onChange={(e) => setVariant(i, { priceIdr: e.target.valueAsNumber || 0 })} />
              </Field>
              <Field label="Harga diskon (Rp)">
                <input
                  className={`${input} ${v.salePriceIdr != null && v.salePriceIdr >= v.priceIdr ? "border-red-500" : ""}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="kosong = tidak diskon"
                  aria-label="Harga diskon"
                  value={v.salePriceIdr ?? ""}
                  onChange={(e) => setVariant(i, { salePriceIdr: Number.isNaN(e.target.valueAsNumber) ? null : e.target.valueAsNumber })}
                />
              </Field>
              <Field label="Stok *">
                <input className={input} type="number" inputMode="numeric" min={0} step={1} value={v.stock} required onChange={(e) => setVariant(i, { stock: e.target.valueAsNumber || 0 })} />
              </Field>
              <label className="col-span-2 flex items-center gap-2 text-sm sm:col-span-3 lg:col-span-1 lg:justify-center">
                <input type="checkbox" className="h-5 w-5 lg:h-4 lg:w-4" checked={v.isActive} onChange={(e) => setVariant(i, { isActive: e.target.checked })} />
                <span className="lg:hidden">Aktif (tampil di website)</span>
              </label>
              <div className="hidden whitespace-nowrap text-right lg:block">
                <VariantActions i={i} move={moveVariant} remove={removeVariant} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-gray-500">
          Harga diskon opsional: kalau diisi, website menampilkan harga diskon dan harga normal dicoret. Kalau varian
          harganya berbeda-beda, website menampilkan harga termurah. Varian yang tidak aktif disembunyikan dari website.
          Setiap perubahan stok tercatat di riwayat stok.
        </p>
      </section>

      {error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="sticky bottom-0 -mx-3 flex gap-3 border-t border-gray-200 bg-gray-50/95 px-3 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <button disabled={pending} className="w-full rounded bg-gray-900 px-5 py-2.5 font-medium sm:w-auto sm:py-2 text-white hover:bg-gray-700 disabled:opacity-50">
          {pending ? "Menyimpan..." : form.id ? "Simpan perubahan" : "Simpan produk"}
        </button>
      </div>
    </form>
  );
}
