import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // foto produk disimpan di Vercel Blob
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
