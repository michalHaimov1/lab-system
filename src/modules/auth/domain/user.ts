import type { LoginThrottle } from "./login-throttle";

/** A person who can log in to the system. */
export interface User extends LoginThrottle {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly passwordHash: string;
}

/** Usernames are case-insensitive and ignore surrounding spaces ("Michal " == "michal"). */
export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}
