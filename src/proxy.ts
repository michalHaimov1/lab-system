import NextAuth, { type NextAuthRequest } from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import { decideAccess } from "@/server/access-policy";
import { authConfig } from "@/server/auth.config";

// Uses only the light config (no database): it just reads and verifies the session cookie.
const { auth } = NextAuth(authConfig);

const checkAccess = auth((request: NextAuthRequest, _event: NextFetchEvent) => {
  const decision = decideAccess(request.nextUrl.pathname, Boolean(request.auth?.user));
  if (decision.kind === "allow") return NextResponse.next();
  return NextResponse.redirect(new URL(decision.to, request.nextUrl));
});

/** Runs before every request: anyone without a valid session is sent to /login. */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  return checkAccess(request, event);
}

export const config = {
  // Everything except Auth.js's own endpoints and static files.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|jpeg|webp|ico)$).*)"],
};
