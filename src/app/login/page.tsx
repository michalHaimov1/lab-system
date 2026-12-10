import type { Metadata } from "next";
import Image from "next/image";

import { he } from "@/i18n/he";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: `${he.auth.loginTitle} | ${he.app.name}` };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-sm flex-col items-center">
        <Image
          src="/logo.png"
          alt={he.app.logoAlt}
          width={176}
          height={176}
          priority
          className="mb-5 size-40 sm:size-44"
        />
        <h1 className="text-2xl font-extrabold text-brand">{he.auth.loginTitle}</h1>
        <div className="mt-3 mb-6 h-[3px] w-12 rounded-full bg-gold" />
        <div className="w-full rounded-2xl border border-line bg-white p-6 sm:p-7">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
