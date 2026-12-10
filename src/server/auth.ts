import "server-only";

import { connection } from "next/server";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "./auth.config";
import { container } from "./container";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  logger: {
    // A wrong password is an expected event, not a server error – don't log a stack trace for it.
    error(error) {
      if (error.name === "CredentialsSignin") return;
      console.error("[auth]", error);
    },
  },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials) {
        const result = await container.authenticateUser(credentials);
        if (!result.ok) return null;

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
