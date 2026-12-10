import { describe, expect, it } from "vitest";

import { isActivePath } from "./is-active-path";

describe("isActivePath", () => {
  it("home is active only on the home page", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/", "/repairs")).toBe(false);
  });

  it("a section is active on its page and its sub-pages", () => {
    expect(isActivePath("/repairs", "/repairs")).toBe(true);
    expect(isActivePath("/repairs", "/repairs/42")).toBe(true);
  });

  it("does not match a different section that starts with the same letters", () => {
    expect(isActivePath("/repairs", "/repairs-archive")).toBe(false);
    expect(isActivePath("/repairs", "/")).toBe(false);
  });
});
