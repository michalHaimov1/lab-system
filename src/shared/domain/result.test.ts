import { describe, expect, it } from "vitest";

import { err, ok, type Result } from "./result";

describe("Result", () => {
  it("ok() wraps a successful value", () => {
    const result: Result<number, string> = ok(42);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(42);
  });

  it("err() wraps a typed error", () => {
    const result: Result<number, string> = err("NOT_FOUND");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("NOT_FOUND");
  });
});
