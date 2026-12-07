import { describe, expect, it } from "vitest";
import { isEmailAllowed } from "./auth-allowlist";

describe("isEmailAllowed", () => {
  const list = " me@example.com, Partner@Example.com ,,";

  it("allows listed addresses, ignoring case and whitespace", () => {
    expect(isEmailAllowed("me@example.com", list)).toBe(true);
    expect(isEmailAllowed("partner@example.com", list)).toBe(true);
    expect(isEmailAllowed(" ME@EXAMPLE.COM ", list)).toBe(true);
  });

  it("rejects addresses not on the list", () => {
    expect(isEmailAllowed("stranger@example.com", list)).toBe(false);
    expect(isEmailAllowed("me@example.com.evil.test", list)).toBe(false);
  });

  it("fails closed when the list is unset or empty", () => {
    expect(isEmailAllowed("me@example.com", undefined)).toBe(false);
    expect(isEmailAllowed("me@example.com", "")).toBe(false);
    expect(isEmailAllowed("me@example.com", " , ")).toBe(false);
  });

  it("rejects a missing email even with an empty entry in the list", () => {
    expect(isEmailAllowed(undefined, list)).toBe(false);
    expect(isEmailAllowed(null, list)).toBe(false);
    expect(isEmailAllowed("", list)).toBe(false);
  });
});
