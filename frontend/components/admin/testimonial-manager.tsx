"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addTestimonialAction,
  deleteTestimonialAction,
  moveTestimonialAction,
  toggleTestimonialAction,
  updateTestimonialAction,
} from "@/backend/controllers/testimonials";

type Item = { id: number; quote: string; category: string; customerName: string; isActive: boolean };
type Fields = { quote: string; category: string; customerName: string };
type Result = { ok: boolean; error?: string };

// text-base di HP supaya iPhone tidak auto-zoom saat mengetik
const input = "w-full min-w-0 rounded border border-gray-300 px-2 py-2 text-base focus:border-gray-900 focus:outline-none sm:py-1.5 sm:text-sm";
const empty: Fields = { quote: "", category: "", customerName: "" };

/** Isian teks, kategori (otomatis huruf besar), dan nama pelanggan. */
function TestimonialFields({ value, onChange, disabled }: { value: Fields; onChange: (v: Fields) => void; disabled?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="mb-0.5 block text-sm text-gray-700">Teks testimoni *</span>
        <textarea
          className={input}
          rows={3}
          maxLength={600}
          value={value.quote}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, quote: e.target.value })}
          placeholder="mis. Kebayanya pas sekali dan detail batiknya cantik..."
        />
      </label>
      <label className="block">
        <span className="mb-0.5 block text-sm text-gray-700">Kategori</span>
        <input
          className={`${input} uppercase tracking-wide`}
          maxLength={40}
          value={value.category}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, category: e.target.value.toUpperCase() })}
          placeholder="GRADUATION"
          autoCapitalize="characters"
        />
      </label>
      <label className="block">
        <span className="mb-0.5 block text-sm text-gray-700">Nama pelanggan *</span>
        <input
          className={input}
          maxLength={80}
          value={value.customerName}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, customerName: e.target.value })}
          placeholder="mis. Rina, Jakarta"
        />
      </label>
    </div>
  );
}

export default function TestimonialManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Fields>(empty);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      setError(null);
      const res = await addTestimonialAction(draft);
      if (!res.ok) return setError(res.error);
      setDraft(empty);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="rounded-lg border border-gray-200 bg-white p-4">
        <p className="mb-3 font-semibold">Tambah testimoni</p>
        <TestimonialFields value={draft} onChange={setDraft} disabled={pending} />
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          disabled={pending || !draft.quote.trim() || !draft.customerName.trim()}
          className="mt-3 w-full rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-40 sm:w-auto"
        >
          {pending ? "Menyimpan..." : "+ Tambah testimoni"}
        </button>
      </form>

      {items.length === 0 && <p className="text-sm text-gray-500">Belum ada testimoni. Bagian testimoni disembunyikan di beranda.</p>}
      {items.length > 0 && <h2 className="pt-2 font-semibold">Testimoni tersimpan ({items.length})</h2>}
      <ol className="space-y-3">
        {items.map((t, i) => (
          <TestimonialRow key={t.id} item={t} index={i} total={items.length} />
        ))}
      </ol>
    </div>
  );
}

function TestimonialRow({ item: t, index: i, total }: { item: Item; index: number; total: number }) {
  const router = useRouter();
  const original: Fields = { quote: t.quote, category: t.category, customerName: t.customerName };
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState<Fields>(original);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = value.quote !== t.quote || value.category !== t.category || value.customerName !== t.customerName;

  const run = (fn: () => Promise<Result>, okText?: string, onOk?: () => void) =>
    startTransition(async () => {
      setMsg(null);
      const res = await fn();
      if (!res.ok) setMsg({ ok: false, text: res.error ?? "Gagal" });
      else {
        if (okText) setMsg({ ok: true, text: okText });
        onOk?.();
      }
      router.refresh();
    });

  const startEdit = () => {
    setValue(original);
    setMsg(null);
    setEditing(true);
  };
  const remove = () => {
    if (confirm(`Hapus testimoni dari ${t.customerName}? Tindakan ini tidak bisa dibatalkan.`)) run(() => deleteTestimonialAction(t.id));
  };

  const small = "rounded border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-30 sm:px-2 sm:py-0.5";

  return (
    <li className={`rounded-lg border bg-white p-4 ${editing ? "border-gray-900" : "border-gray-200"} ${t.isActive || editing ? "" : "opacity-70"}`}>
      {/* Baris atas: nomor, status, urutan */}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-auto font-medium text-gray-500">
          #{i + 1}
          {!t.isActive && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs text-gray-700">Disembunyikan</span>}
        </span>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={t.isActive} disabled={pending} onChange={(e) => run(() => toggleTestimonialAction(t.id, e.target.checked))} />
          Tampilkan
        </label>
        <button type="button" title="Lebih awal" disabled={pending || i === 0} onClick={() => run(() => moveTestimonialAction(t.id, -1))} className={small}>↑</button>
        <button type="button" title="Lebih akhir" disabled={pending || i === total - 1} onClick={() => run(() => moveTestimonialAction(t.id, 1))} className={small}>↓</button>
      </div>

      {editing ? (
        <>
          <TestimonialFields value={value} onChange={setValue} disabled={pending} />
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <button
              type="button"
              disabled={pending || !dirty || !value.quote.trim() || !value.customerName.trim()}
              onClick={() => run(() => updateTestimonialAction(t.id, value), "Testimoni disimpan.", () => setEditing(false))}
              className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700 disabled:opacity-40 sm:py-1.5"
            >
              {pending ? "Menyimpan..." : "Simpan perubahan"}
            </button>
            <button type="button" disabled={pending} onClick={() => { setEditing(false); setMsg(null); }} className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100 sm:py-1.5">
              Batal
            </button>
            {msg && <span className={msg.ok ? "text-green-700" : "text-red-600"}>{msg.text}</span>}
          </div>
        </>
      ) : (
        <>
          {/* Tampilan ringkas seperti di website */}
          <blockquote className="font-serif text-lg italic leading-relaxed text-gray-800">&ldquo;{t.quote}&rdquo;</blockquote>
          <p className="mt-2 text-sm">
            <span className="font-medium">{t.customerName}</span>
            {t.category && <span className="ml-2 text-xs uppercase tracking-widest text-amber-700">{t.category}</span>}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-sm">
            <button type="button" disabled={pending} onClick={startEdit} className="rounded bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-40 sm:py-1.5">
              ✎ Edit
            </button>
            <button type="button" disabled={pending} onClick={remove} className="rounded border border-red-300 px-4 py-2 font-medium text-red-600 hover:bg-red-50 disabled:opacity-40 sm:py-1.5">
              {pending ? "Memproses..." : "🗑 Hapus"}
            </button>
            {msg && <span className={msg.ok ? "text-green-700" : "text-red-600"}>{msg.text}</span>}
          </div>
        </>
      )}
    </li>
  );
}
