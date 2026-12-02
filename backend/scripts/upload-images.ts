// Upload foto produk dari laptop ke Vercel Blob dan simpan URL-nya di database.
// Pemakaian: npm run images:upload -- <slug-produk> <file1.jpg> [file2.jpg ...]
// Contoh:    npm run images:upload -- kirana-set "C:\Foto\kirana-1.jpg" "C:\Foto\kirana-2.jpg"
// (Sementara sebelum panel admin jadi. Foto pertama menjadi foto utama.)
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { readFileSync } from "node:fs";
import { extname, basename } from "node:path";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".heic": "image/heic",
};

async function main() {
  const [slug, ...files] = process.argv.slice(2);
  if (!slug || files.length === 0) throw new Error("Pemakaian: npm run images:upload -- <slug-produk> <file...>");
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("BLOB_READ_WRITE_TOKEN belum ada di .env.local");

  // "server-only" hanya untuk mencegah import dari komponen browser; aman diabaikan di script
  const { addProductImage } = await import("../models/product-images");
  for (const file of files) {
    const type = TYPES[extname(file).toLowerCase()];
    if (!type) { console.warn(`Lewati ${file}: format tidak didukung`); continue; }
    const row = await addProductImage(slug, readFileSync(file), type);
    console.log(`OK ${basename(file)} -> ${row.url}`);
  }
  process.exit(0);
}

main().catch((e) => { console.error(e instanceof Error ? `${e.message}${e.cause ? `\n${e.cause}` : ""}` : e); process.exit(1); });
