import { beforeEach, describe, expect, it } from "vitest";

import { InvalidCredentialsError } from "../domain/errors";
import { createAuthenticateUser, type AuthenticateUser } from "./authenticate-user";
import { FakePasswordHasher, InMemoryUserRepository } from "./testing/fakes";

const DUMMY_HASH = "hashed:dummy";

describe("authenticateUser", () => {
  let users: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let authenticate: AuthenticateUser;

  beforeEach(async () => {
    users = new InMemoryUserRepository();
    hasher = new FakePasswordHasher();
    authenticate = createAuthenticateUser({ users, hasher, dummyPasswordHash: DUMMY_HASH });
    await users.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hashed:correct-password" });
  });

  it("returns the user (without the password hash) for correct credentials", async () => {
    const result = await authenticate({ username: "michal", password: "correct-password" });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual({ id: "user-1", username: "michal", displayName: "מיכל" });
      expect(result.value).not.toHaveProperty("passwordHash");
    }
  });

  it("ignores username case and surrounding spaces", async () => {
    const result = await authenticate({ username: "  Michal ", password: "correct-password" });
    expect(result.ok).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const result = await authenticate({ username: "michal", password: "wrong" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(InvalidCredentialsError);
  });

  it("rejects an unknown username with the same error, after still checking a password", async () => {
    const result = await authenticate({ username: "nobody", password: "correct-password" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(InvalidCredentialsError);
    expect(hasher.verifiedAgainst).toEqual([DUMMY_HASH]);
  });

  it.each([
    [undefined],
    [{}],
    [{ username: "michal" }],
    [{ username: "", password: "correct-password" }],
    [{ username: 42, password: "correct-password" }],
  ])("rejects malformed input %j without touching the repository", async (input) => {
    const result = await authenticate(input);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeInstanceOf(InvalidCredentialsError);
    expect(hasher.verifiedAgainst).toEqual([]);
  });
});
