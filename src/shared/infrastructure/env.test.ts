import { describe, expect, it } from "vitest";

import { InvalidEnvironmentError, parseEnv } from "./env";

const valid = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://user:pass@db.example.com:6543/postgres",
  AUTH_SECRET: "x".repeat(32),
};

describe("parseEnv", () => {
  it("accepts a valid environment", () => {
    expect(parseEnv(valid)).toEqual(valid);
  });

  it("defaults NODE_ENV to development", () => {
    expect(parseEnv({ ...valid, NODE_ENV: undefined }).NODE_ENV).toBe("development");
  });

  it.each([
    ["NODE_ENV", { ...valid, NODE_ENV: "staging" }],
    ["DATABASE_URL", { ...valid, DATABASE_URL: undefined }],
    ["DATABASE_URL", { ...valid, DATABASE_URL: "mysql://user:pass@host/db" }],
    ["AUTH_SECRET", { ...valid, AUTH_SECRET: "too-short" }],
  ])("rejects an invalid %s with a readable error", (variable, source) => {
    expect(() => parseEnv(source)).toThrow(InvalidEnvironmentError);
    expect(() => parseEnv(source)).toThrow(new RegExp(variable));
  });
});
