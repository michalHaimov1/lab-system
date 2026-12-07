import { describe, expect, it } from "vitest";

import { DomainError, isDomainError } from "./domain-error";

class SampleError extends DomainError {
  readonly code = "SAMPLE_ERROR";
}

describe("DomainError", () => {
  it("exposes a stable code and the subclass name", () => {
    const error = new SampleError("details");
    expect(error.code).toBe("SAMPLE_ERROR");
    expect(error.name).toBe("SampleError");
    expect(error.message).toBe("details");
    expect(error).toBeInstanceOf(Error);
  });

  it("isDomainError() tells domain errors apart from other values", () => {
    expect(isDomainError(new SampleError())).toBe(true);
    expect(isDomainError(new Error("boom"))).toBe(false);
    expect(isDomainError("SAMPLE_ERROR")).toBe(false);
  });
});
