import { describe, expect, it } from "vitest";

import {
  isLocked,
  LOCK_DURATION_MINUTES,
  MAX_FAILED_LOGIN_ATTEMPTS,
  minutesUntilUnlock,
  registerFailedAttempt,
  UNLOCKED,
  type LoginThrottle,
} from "./login-throttle";

const now = new Date("2026-12-10T10:00:00Z");
const minutesLater = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

function failTimes(times: number, at = now): LoginThrottle {
  let throttle = UNLOCKED;
  for (let i = 0; i < times; i++) throttle = registerFailedAttempt(throttle, at);
  return throttle;
}

describe("login throttle", () => {
  it("uses 5 attempts and a 15 minute lock", () => {
    expect(MAX_FAILED_LOGIN_ATTEMPTS).toBe(5);
    expect(LOCK_DURATION_MINUTES).toBe(15);
  });

  it("is not locked initially", () => {
    expect(isLocked(UNLOCKED, now)).toBe(false);
  });

  it("counts wrong passwords without locking below the limit", () => {
    const throttle = failTimes(4);
    expect(throttle).toEqual({ failedLoginAttempts: 4, lockedUntil: null });
    expect(isLocked(throttle, now)).toBe(false);
  });

  it("locks for 15 minutes on the 5th wrong password and resets the counter", () => {
    const throttle = failTimes(5);
    expect(throttle).toEqual({ failedLoginAttempts: 0, lockedUntil: minutesLater(15) });
    expect(isLocked(throttle, now)).toBe(true);
    expect(isLocked(throttle, minutesLater(14.99))).toBe(true);
  });

  it("unlocks exactly when the lock time ends", () => {
    const throttle = failTimes(5);
    expect(isLocked(throttle, minutesLater(15))).toBe(false);
  });

  it("ignores attempts made while locked", () => {
    const locked = failTimes(5);
    expect(registerFailedAttempt(locked, minutesLater(1))).toBe(locked);
  });

  it("after a lock ends, counts again from 1 and clears the old lock time", () => {
    const afterLock = registerFailedAttempt(failTimes(5), minutesLater(16));
    expect(afterLock).toEqual({ failedLoginAttempts: 1, lockedUntil: null });
  });

  it.each([
    [0, 15],
    [0.5, 15],
    [1, 14],
    [14.2, 1],
    [14.99, 1],
    [15, 0],
    [20, 0],
  ])("after %s minutes reports %s minutes left", (elapsed, expected) => {
    expect(minutesUntilUnlock(failTimes(5), minutesLater(elapsed))).toBe(expected);
  });

  it("reports 0 minutes left when not locked", () => {
    expect(minutesUntilUnlock(UNLOCKED, now)).toBe(0);
  });
});
