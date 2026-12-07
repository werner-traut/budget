import { describe, expect, it } from "vitest";
import { normalizeDateInput } from "./date";

describe("normalizeDateInput", () => {
  it("accepts a date-only string unchanged", () => {
    expect(normalizeDateInput("2026-12-07")).toBe("2026-12-07");
  });

  it("reduces an ISO timestamp to its UTC calendar day", () => {
    expect(normalizeDateInput("2026-12-07T00:00:00.000Z")).toBe("2026-12-07");
    expect(normalizeDateInput("2026-12-07T23:30:00Z")).toBe("2026-12-07");
    // 01:00 at +10:00 is 15:00 the previous day in UTC.
    expect(normalizeDateInput("2026-12-07T01:00:00+10:00")).toBe("2026-12-06");
  });

  it("rejects dates that don't exist on the calendar", () => {
    expect(normalizeDateInput("2026-02-31")).toBeNull();
    expect(normalizeDateInput("2026-13-01")).toBeNull();
    expect(normalizeDateInput("2026-00-10")).toBeNull();
    expect(normalizeDateInput("2025-02-29")).toBeNull();
    expect(normalizeDateInput("2024-02-29")).toBe("2024-02-29");
  });

  it("rejects malformed input", () => {
    for (const input of [
      "",
      "not a date",
      "07/12/2026",
      "2026-1-5",
      "2026-12-07 extra",
      "2026-12-07T25:99:00Z",
      "1765065600000",
    ]) {
      expect(normalizeDateInput(input), input).toBeNull();
    }
  });

  it("rejects years outside 1900–2999", () => {
    expect(normalizeDateInput("1899-12-31")).toBeNull();
    expect(normalizeDateInput("3000-01-01")).toBeNull();
    expect(normalizeDateInput("1900-01-01")).toBe("1900-01-01");
  });
});
