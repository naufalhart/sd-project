// Penyimpanan foto (produk & banner) di Vercel Blob (store "shintadewi-images", region Singapore).
// Butuh env BLOB_READ_WRITE_TOKEN (otomatis ada di Vercel; untuk lokal salin ke .env.local).
// Setiap foto dikompres dulu ke WebP (maks. 2000 px) supaya website tetap cepat,
// jadi foto langsung dari kamera/HP yang besar pun tetap bisa diupload.
import { del, put } from "@vercel/blob";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // batas file asli: 25 MB
const MAX_DIMENSION = 2000; // px, sisi terpanjang setelah dikompres

/** Upload satu foto produk, mengembalikan URL publiknya. */
export const uploadProductImage = (productSlug: string, data: Blob | Buffer, contentType: string) =>
  uploadImage(`products/${productSlug}/foto`, data, contentType);

/** Upload satu foto banner slideshow beranda. */
export const uploadBannerImage = (data: Blob | Buffer, contentType: string) =>
  uploadImage("banners/banner", data, contentType);

async function uploadImage(pathPrefix: string, data: Blob | Buffer, contentType: string): Promise<string> {
  if (!ALLOWED_TYPES.includes(contentType)) throw new Error(`Format foto tidak didukung: ${contentType}`);
  const size = data instanceof Blob ? data.size : data.byteLength;
  if (size > MAX_IMAGE_BYTES) throw new Error("Ukuran foto maksimal 25 MB");

  const input = data instanceof Blob ? Buffer.from(await data.arrayBuffer()) : data;
  // sharp dimuat hanya saat upload, supaya halaman admin lain tetap jalan walau modul native bermasalah
  const { default: sharp } = await import("sharp");
  const optimized = await sharp(input)
    .rotate() // ikuti orientasi EXIF dari kamera
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const { url } = await put(`${pathPrefix}.webp`, optimized, {
    access: "public",
    contentType: "image/webp",
    addRandomSuffix: true, // nama file unik, jadi foto lama tidak tertimpa
  });
  return url;
}

/** Hapus foto dari Blob (dipakai saat admin menghapus foto). */
export async function deleteStoredImage(url: string) {
  if (url.includes(".blob.vercel-storage.com")) await del(url);
}
