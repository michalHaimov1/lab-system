import bcrypt from "bcryptjs";

import type { PasswordHasher } from "../application/ports";

/** bcrypt work factor: ~250ms per hash on a typical server – slow for attackers, fine for 2 users. */
const COST = 12;

export const bcryptPasswordHasher: PasswordHasher = {
  hash: (plainPassword) => bcrypt.hash(plainPassword, COST),
  verify: (plainPassword, passwordHash) => bcrypt.compare(plainPassword, passwordHash),
};

let dummyHash: string | undefined;

/**
 * Hash of a random throw-away password, used to keep login timing equal for unknown usernames.
 * Created on first use (not at import time) because hashing is deliberately slow.
 */
export function getDummyPasswordHash(): string {
  dummyHash ??= bcrypt.hashSync(crypto.randomUUID(), COST);
  return dummyHash;
}
