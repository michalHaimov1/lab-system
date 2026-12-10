import { describe, expect, it } from "vitest";

import { InvalidEnvironmentError, parseEnv } from "./env";

describe("parseEnv", () => {
  it("accepts a valid environment", () => {
    expect(parseEnv({ NODE_ENV: "production" })).toEqual({ NODE_ENV: "production" });
  });

  it("applies defaults for missing optional values", () => {
    expect(parseEnv({})).toEqual({ NODE_ENV: "development" });
  });

  it("rejects invalid values with a readable error", () => {
    expect(() => parseEnv({ NODE_ENV: "staging" })).toThrow(InvalidEnvironmentError);
    expect(() => parseEnv({ NODE_ENV: "staging" })).toThrow(/NODE_ENV/);
  });
});
