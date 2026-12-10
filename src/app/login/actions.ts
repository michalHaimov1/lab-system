"use server";

import { AuthError, CredentialsSignin } from "next-auth";

import { AccountLockedSignin, signIn } from "@/server/auth";

export type LoginState =
  | { error: "invalidCredentials" | "loginFailed" }
  | { error: "accountLocked"; retryAfterMinutes: number }
  | undefined;

/** Thin server action: hand the credentials to Auth.js and map failures to a message key. */
export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  try {
    await signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirectTo: "/",
    });
    return undefined;
  } catch (error) {
    // On success signIn throws Next.js's redirect, which must propagate.
    if (error instanceof AccountLockedSignin) {
      return { error: "accountLocked", retryAfterMinutes: error.retryAfterMinutes };
    }
    if (error instanceof CredentialsSignin) return { error: "invalidCredentials" };
    if (error instanceof AuthError) {
      console.error("Login failed", error);
      return { error: "loginFailed" };
    }
    throw error;
  }
}
