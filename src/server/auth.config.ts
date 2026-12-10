import type { NextAuthConfig } from "next-auth";

/**
 * Auth.js settings that need no database, shared by the proxy (which only checks the session cookie)
 * and the full configuration in ./auth.ts (which also verifies passwords).
 * Which pages need a session is decided in ./access-policy.ts.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.name = user.name;
        token.username = user.username;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.username = token.username;
      return session;
    },
  },
} satisfies NextAuthConfig;
