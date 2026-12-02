"use server";

import { requireAdmin } from "@/backend/lib/auth";
import {
  addTestimonial,
  moveTestimonial,
  removeTestimonial,
  setTestimonialActive,
  TestimonialError,
  updateTestimonial,
  type TestimonialInput,
} from "@/backend/models/testimonials";
import { revalidateStorefront } from "@/backend/lib/revalidate";

type Result = { ok: true } | { ok: false; error: string };

async function guarded(fn: () => Promise<unknown>): Promise<Result> {
  await requireAdmin();
  try {
    await fn();
    revalidateStorefront();
    return { ok: true };
  } catch (e) {
    if (e instanceof TestimonialError) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Terjadi kesalahan di server. Coba lagi." };
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const toInput = (d: Partial<TestimonialInput> | undefined): TestimonialInput => ({
  quote: str(d?.quote),
  category: str(d?.category),
  customerName: str(d?.customerName),
});

export const addTestimonialAction = async (data: TestimonialInput) => guarded(() => addTestimonial(toInput(data)));
export const updateTestimonialAction = async (id: number, data: TestimonialInput) =>
  guarded(() => updateTestimonial(Number(id), toInput(data)));
export const toggleTestimonialAction = async (id: number, isActive: boolean) =>
  guarded(() => setTestimonialActive(Number(id), Boolean(isActive)));
export const deleteTestimonialAction = async (id: number) => guarded(() => removeTestimonial(Number(id)));
export const moveTestimonialAction = async (id: number, direction: -1 | 1) =>
  guarded(() => moveTestimonial(Number(id), direction === -1 ? -1 : 1));
