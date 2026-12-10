import { beforeEach, describe, expect, it } from "vitest";

import { FakePasswordHasher, InMemoryUserRepository } from "./testing/fakes";
import { createUpsertUserAccount, type UpsertUserAccount } from "./upsert-user-account";

describe("upsertUserAccount", () => {
  let users: InMemoryUserRepository;
  let upsert: UpsertUserAccount;

  beforeEach(() => {
    users = new InMemoryUserRepository();
    upsert = createUpsertUserAccount({ users, hasher: new FakePasswordHasher() });
  });

  it("creates an account with a hashed password and a normalized username", async () => {
    const result = await upsert({ username: " Ilya ", displayName: "איליה", password: "first-password" });

    expect(result).toEqual({ ok: true, value: { id: "user-1", username: "ilya", displayName: "איליה" } });
    expect((await users.findByUsername("ilya"))?.passwordHash).toBe("hashed:first-password");
  });

  it("updates display name and password of an existing account, keeping its id", async () => {
    await upsert({ username: "ilya", displayName: "איליה", password: "first-password" });
    const result = await upsert({ username: "ilya", displayName: "אבא", password: "second-password" });

    expect(result).toEqual({ ok: true, value: { id: "user-1", username: "ilya", displayName: "אבא" } });
    expect((await users.findByUsername("ilya"))?.passwordHash).toBe("hashed:second-password");
  });

  it("unlocks a locked account (how a locked-out user is helped manually)", async () => {
    const created = await users.upsert({ username: "ilya", displayName: "איליה", passwordHash: "x" });
    await users.saveLoginThrottle(created.id, { failedLoginAttempts: 0, lockedUntil: new Date("2099-01-01") });

    await upsert({ username: "ilya", displayName: "איליה", password: "new-password-1" });

    expect(await users.findByUsername("ilya")).toMatchObject({ failedLoginAttempts: 0, lockedUntil: null });
  });

  it("rejects invalid input and lists the problems", async () => {
    const result = await upsert({ username: "x", displayName: "", password: "short" });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("INVALID_INPUT");
      expect(result.error.issues).toHaveLength(3);
    }
    expect(await users.findByUsername("x")).toBeNull();
  });
});
