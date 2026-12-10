import type { Metadata } from "next";

import { he } from "@/i18n/he";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: `${he.auth.loginTitle} | ${he.app.name}` };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-stone-50 px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:p-8">
        <h1 className="text-2xl font-bold">{he.app.name}</h1>
        <p className="mb-6 mt-1 text-stone-600">{he.auth.loginTitle}</p>
        <LoginForm />
      </div>
    </main>
  );
}
