"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/backend/controllers/auth";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Username</span>
        <input name="username" autoComplete="username" required defaultValue={state.username} className="mt-1 w-full rounded border border-gray-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="mt-1 w-full rounded border border-gray-300 px-3 py-2" />
      </label>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="w-full rounded bg-gray-900 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50">
        {pending ? "Masuk..." : "Masuk"}
      </button>
    </form>
  );
}
