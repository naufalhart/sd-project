// Upload foto slideshow beranda ke Vercel Blob dan simpan di tabel banners (urutan sesuai urutan file).
// Pemakaian: npm run banners:upload -- <file1.jpg> [file2.jpg ...]
// Contoh (memindahkan foto lama): npm run banners:upload -- public/image/malika_image.jpeg public/image/Amanda_Blink_Sage.jpg
// (Sementara sebelum panel admin jadi.)
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { readFileSync } from "node:fs";
import { extname, basename } from "node:path";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".heic": "image/heic",
};

async function main() {
  const files = process.argv.slice(2);
  if (files.length === 0) throw new Error("Pemakaian: npm run banners:upload -- <file...>");
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("BLOB_READ_WRITE_TOKEN belum ada di .env.local");

  const { addBanner } = await import("../models/banners");
  for (const file of files) {
    const type = TYPES[extname(file).toLowerCase()];
    if (!type) { console.warn(`Lewati ${file}: format tidak didukung`); continue; }
    const row = await addBanner(readFileSync(file), type, "ShintaDewi Batik");
    console.log(`OK ${basename(file)} -> ${row.url}`);
  }
  process.exit(0);
}

main().catch((e) => { console.error(e instanceof Error ? `${e.message}${e.cause ? `\n${e.cause}` : ""}` : e); process.exit(1); });
