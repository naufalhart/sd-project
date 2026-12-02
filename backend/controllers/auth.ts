"use server";

import { redirect } from "next/navigation";
import { login, logout } from "@/backend/lib/auth";

export type LoginState = { error?: string; username?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: "Username dan password wajib diisi", username };
  if (!(await login(username, password))) return { error: "Username atau password salah", username };
  redirect("/admin/products");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}
