import { beforeEach, describe, expect, it } from "vitest";

import { AccountLockedError, InvalidCredentialsError } from "../domain/errors";
import { createAuthenticateUser, type AuthenticateUser } from "./authenticate-user";
import {
  FakeClock,
  FakePasswordHasher,
  InMemoryAuthUnitOfWork,
  InMemoryUserRepository,
} from "./testing/fakes";

const DUMMY_HASH = "hashed:dummy";
const CORRECT = { username: "michal", password: "correct-password" };
const WRONG = { username: "michal", password: "wrong" };

describe("authenticateUser", () => {
  let users: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let clock: FakeClock;
  let authenticate: AuthenticateUser;

  beforeEach(async () => {
    users = new InMemoryUserRepository();
    hasher = new FakePasswordHasher();
    clock = new FakeClock(new Date("2026-12-10T10:00:00Z"));
    authenticate = createAuthenticateUser({
      unitOfWork: new InMemoryAuthUnitOfWork(users),
      hasher,
      clock,
      dummyPasswordHash: DUMMY_HASH,
    });
    await users.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hashed:correct-password" });
  });

  async function failTimes(times: number) {
    for (let i = 0; i < times; i++) await authenticate(WRONG);
  }

  describe("credentials", () => {
    it("returns the user (without the password hash) for correct credentials", async () => {
      const result = await authenticate(CORRECT);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toEqual({ id: "user-1", username: "michal", displayName: "מיכל" });
        expect(result.value).not.toHaveProperty("passwordHash");
      }
    });

    it("ignores username case and surrounding spaces", async () => {
      expect((await authenticate({ username: "  Michal ", password: "correct-password" })).ok).toBe(true);
    });

    it("rejects a wrong password", async () => {
      const result = await authenticate(WRONG);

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

  describe("lockout after repeated wrong passwords", () => {
    it("counts wrong passwords", async () => {
      await failTimes(3);
      expect((await users.findByUsername("michal"))?.failedLoginAttempts).toBe(3);
    });

    it("still allows the correct password after 4 wrong ones, and resets the counter", async () => {
      await failTimes(4);

      expect((await authenticate(CORRECT)).ok).toBe(true);
      expect((await users.findByUsername("michal"))?.failedLoginAttempts).toBe(0);
    });

    it("locks the account on the 5th wrong password and says so", async () => {
      await failTimes(4);
      const result = await authenticate(WRONG);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(AccountLockedError);
        expect((result.error as AccountLockedError).retryAfterMinutes).toBe(15);
      }
    });

    it("rejects even the correct password while locked, without checking it", async () => {
      await failTimes(5);
      const checksBefore = hasher.verifiedAgainst.length;
      clock.advanceMinutes(10);

      const result = await authenticate(CORRECT);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(AccountLockedError);
        expect((result.error as AccountLockedError).retryAfterMinutes).toBe(5);
      }
      expect(hasher.verifiedAgainst).toHaveLength(checksBefore);
    });

    it("does not extend the lock when more attempts arrive while locked", async () => {
      await failTimes(5);
      const lockedUntil = (await users.findByUsername("michal"))?.lockedUntil;
      clock.advanceMinutes(5);

      await failTimes(3);

      expect((await users.findByUsername("michal"))?.lockedUntil).toEqual(lockedUntil);
    });

    it("allows logging in again after 15 minutes, and clears the lock", async () => {
      await failTimes(5);
      clock.advanceMinutes(15);

      expect((await authenticate(CORRECT)).ok).toBe(true);
      expect(await users.findByUsername("michal")).toMatchObject({ failedLoginAttempts: 0, lockedUntil: null });
    });

    it("rolls back everything if saving the attempt fails", async () => {
      await failTimes(2);
      users.failNextSave = true;

      await expect(authenticate(WRONG)).rejects.toThrow("simulated database failure");
      expect((await users.findByUsername("michal"))?.failedLoginAttempts).toBe(2);
    });
  });
});
