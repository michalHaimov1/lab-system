import { describe, expect, it } from "vitest";

import { decideAccess } from "./access-policy";

describe("decideAccess", () => {
  it.each(["/", "/inventory", "/repairs/123", "/login/extra"])(
    "sends a visitor without a session from %s to the login page",
    (pathname) => {
      expect(decideAccess(pathname, false)).toEqual({ kind: "redirect", to: "/login" });
    },
  );

  it.each(["/", "/inventory", "/repairs/123"])("lets a logged-in user open %s", (pathname) => {
    expect(decideAccess(pathname, true)).toEqual({ kind: "allow" });
  });

  it("shows the login page to a visitor without a session", () => {
    expect(decideAccess("/login", false)).toEqual({ kind: "allow" });
  });

  it("sends a logged-in user away from the login page to home", () => {
    expect(decideAccess("/login", true)).toEqual({ kind: "redirect", to: "/" });
  });
});
