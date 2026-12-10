import "server-only";

import { connection } from "next/server";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { AccountLockedError } from "@/modules/auth/domain/errors";

import { authConfig } from "./auth.config";
import { container } from "./container";

/** Thrown from `authorize` so the login action can tell "locked" apart from "wrong password". */
export class AccountLockedSignin extends CredentialsSignin {
  code = "account_locked";

  constructor(readonly retryAfterMinutes: number) {
    super();
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  logger: {
    // Wrong passwords and lockouts are expected events, not server errors – no stack trace for them.
    error(error) {
      if (error instanceof CredentialsSignin) return;
      console.error("[auth]", error);
    },
  },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials) {
        const result = await container.authenticateUser(credentials);
        if (!result.ok) {
          if (result.error instanceof AccountLockedError) {
            throw new AccountLockedSignin(result.error.retryAfterMinutes);
          }
          return null;
        }

        const { id, username, displayName } = result.value;
        return { id, username, name: displayName };
      },
    }),
  ],
});

export interface CurrentUser {
  id: string;
  username: string;
  displayName: string;
}

/** The logged-in user, or null. Reads the session cookie, so call it inside a <Suspense> boundary. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // The session is per request: tell Next.js not to try to prerender what follows.
  await connection();
  const session = await auth();
  const user = session?.user;
  if (!user?.id || !user.username) return null;
  return { id: user.id, username: user.username, displayName: user.name ?? user.username };
}
