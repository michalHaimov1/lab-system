"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { he, validationMessage } from "@/i18n/he";
import { loginSchema, type LoginInput } from "@/modules/auth/application/schemas";

import { loginAction } from "./actions";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, undefined);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit((values) => {
    const formData = new FormData();
    formData.set("username", values.username);
    formData.set("password", values.password);
    startTransition(() => formAction(formData));
  });

  const inputClass =
    "w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-gold/40";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="username" className="font-medium text-brand">
          {he.auth.username}
        </label>
        <input
          id="username"
          dir="ltr"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={Boolean(errors.username)}
          className={inputClass}
          {...register("username")}
        />
        {errors.username && (
          <p className="text-sm text-red-700">{validationMessage(errors.username.message)}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-medium text-brand">
          {he.auth.password}
        </label>
        <input
          id="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          className={inputClass}
          {...register("password")}
        />
        {errors.password && (
          <p className="text-sm text-red-700">{validationMessage(errors.password.message)}</p>
        )}
      </div>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-red-800">
          {state.error === "accountLocked"
            ? he.auth.accountLocked(state.retryAfterMinutes)
            : he.auth[state.error]}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border-b-[3px] border-gold bg-brand px-4 py-3 text-lg font-bold text-white transition hover:bg-brand-hover disabled:opacity-60"
      >
        {isPending ? he.auth.submitting : he.auth.submit}
      </button>
    </form>
  );
}
