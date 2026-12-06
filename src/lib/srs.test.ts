import { describe, expect, it } from "@jest/globals";
import { isRating, istDayStart, nextDue } from "@/lib/srs";

describe("istDayStart", () => {
  it("returns 12:00 am India time of the same India day", () => {
    // 15:30 IST on 6 Dec -> midnight IST on 6 Dec = 18:30 UTC on 5 Dec
    const now = new Date("2026-12-06T10:00:00Z");
    expect(istDayStart(now).toISOString()).toBe("2026-12-05T18:30:00.000Z");
  });

  it("uses the next India day when it is already past midnight there", () => {
    // 01:30 IST on 7 Dec (still 6 Dec in UTC)
    const now = new Date("2026-12-06T20:00:00Z");
    expect(istDayStart(now).toISOString()).toBe("2026-12-06T18:30:00.000Z");
  });

  it("changes day exactly at India midnight", () => {
    const justBefore = new Date("2026-12-05T18:29:59Z");
    const atMidnight = new Date("2026-12-05T18:30:00Z");
    expect(istDayStart(justBefore).toISOString()).toBe("2026-12-04T18:30:00.000Z");
    expect(istDayStart(atMidnight).toISOString()).toBe("2026-12-05T18:30:00.000Z");
  });

  it("can add days", () => {
    const now = new Date("2026-12-06T10:00:00Z");
    expect(istDayStart(now, 2).toISOString()).toBe("2026-12-07T18:30:00.000Z");
  });
});

describe("nextDue", () => {
  const now = new Date("2026-12-06T10:00:00Z"); // 15:30 IST, 6 Dec

  it("brings 'learning' cards back at the start of tomorrow (India time)", () => {
    expect(nextDue("learning", now).toISOString()).toBe(
      "2026-12-06T18:30:00.000Z"
    );
  });

  it("brings 'confident' cards back 7 days later", () => {
    expect(nextDue("confident", now).toISOString()).toBe(
      "2026-12-12T18:30:00.000Z"
    );
  });

  it("a card rated late at night is still due the next India morning", () => {
    const lateNight = new Date("2026-12-06T17:30:00Z"); // 23:00 IST, 6 Dec
    expect(nextDue("learning", lateNight).toISOString()).toBe(
      "2026-12-06T18:30:00.000Z"
    );
  });
});

describe("isRating", () => {
  it("accepts only the two ratings", () => {
    expect(isRating("learning")).toBe(true);
    expect(isRating("confident")).toBe(true);
    expect(isRating("easy")).toBe(false);
    expect(isRating(undefined)).toBe(false);
    expect(isRating(1)).toBe(false);
  });
});