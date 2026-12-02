import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp (kompres foto upload) adalah modul native: jangan dibundel, ikutkan apa adanya di server
  serverExternalPackages: ["sharp"],
  experimental: {
    // upload foto dari panel admin (foto sudah dikecilkan di browser sebelum dikirim)
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    // foto produk disimpan di Vercel Blob
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
