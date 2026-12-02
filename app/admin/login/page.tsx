import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/backend/lib/auth";
import LoginForm from "./login-form";

export const metadata = { title: "Login Admin - ShintaDewi" };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin/products");
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow">
        <h1 className="mb-6 text-center font-serif text-2xl font-bold">Admin ShintaDewi</h1>
        <LoginForm />
      </div>
    </main>
  );
}
