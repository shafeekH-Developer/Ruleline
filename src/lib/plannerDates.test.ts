import { describe, expect, it } from "@jest/globals";
import { addDays, dueLabel, isValidDueDate, todayIst } from "@/lib/plannerDates";

describe("todayIst", () => {
  it("gives the India date", () => {
    expect(todayIst(new Date("2026-12-06T10:00:00Z"))).toBe("2026-12-06");
  });

  it("is already the next day in India late in the UTC evening", () => {
    expect(todayIst(new Date("2026-12-06T20:00:00Z"))).toBe("2026-12-07");
  });

  it("changes exactly at India midnight", () => {
    expect(todayIst(new Date("2026-12-05T18:29:59Z"))).toBe("2026-12-05");
    expect(todayIst(new Date("2026-12-05T18:30:00Z"))).toBe("2026-12-06");
  });
});

describe("addDays", () => {
  it("moves across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("knows about leap years", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
  });
});

describe("isValidDueDate", () => {
  const today = "2026-12-06";

  it("accepts real dates near today", () => {
    expect(isValidDueDate("2026-12-06", today)).toBe(true);
    expect(isValidDueDate("2026-12-25", today)).toBe(true);
  });

  it("rejects dates that do not exist", () => {
    expect(isValidDueDate("2026-02-30", today)).toBe(false);
    expect(isValidDueDate("2026-13-01", today)).toBe(false);
  });

  it("rejects the wrong format and wrong types", () => {
    expect(isValidDueDate("06-12-2026", today)).toBe(false);
    expect(isValidDueDate("2026-12-06T00:00", today)).toBe(false);
    expect(isValidDueDate(20261206, today)).toBe(false);
    expect(isValidDueDate(undefined, today)).toBe(false);
  });

  it("limits how far back and forward a date can be", () => {
    expect(isValidDueDate(addDays(today, -365), today)).toBe(true);
    expect(isValidDueDate(addDays(today, -366), today)).toBe(false);
    expect(isValidDueDate(addDays(today, 730), today)).toBe(true);
    expect(isValidDueDate(addDays(today, 731), today)).toBe(false);
  });
});

describe("dueLabel", () => {
  const today = "2026-12-06";

  it("uses friendly words for nearby days", () => {
    expect(dueLabel("2026-12-06", today)).toBe("Today");
    expect(dueLabel("2026-12-07", today)).toBe("Tomorrow");
    expect(dueLabel("2026-12-05", today)).toBe("Yesterday");
  });

  it("shows the day and month for other dates", () => {
    const label = dueLabel("2026-12-10", today);
    expect(label).toMatch(/10/);
    expect(label).toMatch(/Dec/);
  });
});