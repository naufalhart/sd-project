"use server";

import { requireAdmin } from "@/backend/lib/auth";
import {
  addBanner,
  BannerLinkError,
  moveBanner,
  removeBanner,
  replaceBannerImage,
  setBannerActive,
  updateBanner,
} from "@/backend/models/banners";
import { revalidateStorefront } from "@/backend/lib/revalidate";

type Result = { ok: true } | { ok: false; error: string };

async function guarded(fn: () => Promise<unknown>): Promise<Result> {
  await requireAdmin();
  try {
    await fn();
    revalidateStorefront();
    return { ok: true };
  } catch (e) {
    if (e instanceof BannerLinkError) return { ok: false, error: e.message };
    if (e instanceof Error && /Format foto|Ukuran foto/.test(e.message)) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Terjadi kesalahan di server. Coba lagi." };
  }
}

export async function uploadBannerAction(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Pilih file foto dulu" } as Result;
  return guarded(() => addBanner(file, file.type, "ShintaDewi Batik"));
}

export const deleteBannerAction = async (id: number) => guarded(() => removeBanner(id));
export const toggleBannerAction = async (id: number, isActive: boolean) => guarded(() => setBannerActive(id, isActive));
export const moveBannerAction = async (id: number, direction: -1 | 1) => guarded(() => moveBanner(id, direction === -1 ? -1 : 1));

export async function replaceBannerImageAction(id: number, formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Pilih file foto dulu" } as Result;
  return guarded(() => replaceBannerImage(Number(id), file, file.type));
}

export async function updateBannerAction(id: number, data: { linkUrl: string; alt: string }) {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return guarded(() => updateBanner(Number(id), { linkUrl: str(data?.linkUrl), alt: str(data?.alt) }));
}
