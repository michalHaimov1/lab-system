import { describe, expect, it } from "vitest";

import { loginSchema, userAccountSchema } from "./schemas";

describe("loginSchema", () => {
  it("accepts a username and password and trims the username", () => {
    expect(loginSchema.parse({ username: " michal ", password: "secret" })).toEqual({
      username: "michal",
      password: "secret",
    });
  });

  it.each([
    [{ username: "", password: "secret" }, "validation.usernameRequired"],
    [{ username: "   ", password: "secret" }, "validation.usernameRequired"],
    [{ username: "michal", password: "" }, "validation.passwordRequired"],
    [{ username: "a".repeat(51), password: "secret" }, "validation.tooLong"],
  ])("rejects %j with %s", (input, message) => {
    const result = loginSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it("rejects missing fields", () => {
    expect(loginSchema.safeParse({}).success).toBe(false);
  });
});

describe("userAccountSchema", () => {
  const valid = { username: "Michal", displayName: "מיכל", password: "a-long-password" };

  it("accepts a valid account and lower-cases the username", () => {
    expect(userAccountSchema.parse(valid).username).toBe("michal");
  });

  it.each([
    [{ ...valid, username: "ab" }, "validation.usernameFormat"],
    [{ ...valid, username: "מיכל" }, "validation.usernameFormat"],
    [{ ...valid, username: "has space" }, "validation.usernameFormat"],
    [{ ...valid, displayName: " " }, "validation.required"],
    [{ ...valid, password: "short" }, "validation.passwordTooShort"],
  ])("rejects %j with %s", (input, message) => {
    const result = userAccountSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
