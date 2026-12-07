import { describe, expect, it } from "vitest";
import { apiAmount, apiDate, apiName } from "./schemas";

describe("apiAmount", () => {
  it("accepts values that fit Decimal(10, 2)", () => {
    expect(apiAmount.parse(99_999_999.99)).toBe(99_999_999.99);
    expect(apiAmount.parse(-99_999_999.99)).toBe(-99_999_999.99);
    expect(apiAmount.parse(0)).toBe(0);
  });

  it("rejects values that would overflow the column", () => {
    expect(apiAmount.safeParse(1e8).success).toBe(false);
    expect(apiAmount.safeParse(-1e8).success).toBe(false);
    expect(apiAmount.safeParse(Infinity).success).toBe(false);
    expect(apiAmount.safeParse(Number.NaN).success).toBe(false);
  });
});

describe("apiDate", () => {
  it("outputs the UTC calendar day", () => {
    expect(apiDate.parse("2026-12-07")).toBe("2026-12-07");
    expect(apiDate.parse("2026-12-07T00:00:00.000Z")).toBe("2026-12-07");
  });

  it("rejects invalid dates with a validation error", () => {
    expect(apiDate.safeParse("2026-02-31").success).toBe(false);
    expect(apiDate.safeParse("garbage").success).toBe(false);
  });
});

describe("apiName", () => {
  it("trims and bounds names", () => {
    expect(apiName.parse("  Rent  ")).toBe("Rent");
    expect(apiName.safeParse("   ").success).toBe(false);
    expect(apiName.safeParse("x".repeat(201)).success).toBe(false);
  });
});
