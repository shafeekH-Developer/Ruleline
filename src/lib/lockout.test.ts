import { describe, expect, it } from "@jest/globals";
import {
  LOCK_MINUTES,
  MAX_FAILED_LOGINS,
  isLocked,
  lockMessage,
  newLockUntil,
  shouldLock,
} from "@/lib/lockout";

const now = new Date("2026-12-06T10:00:00Z");
const minutesLater = (m: number) => new Date(now.getTime() + m * 60 * 1000);

describe("lockout settings", () => {
  it("locks after 5 failed attempts for 15 minutes", () => {
    expect(MAX_FAILED_LOGINS).toBe(5);
    expect(LOCK_MINUTES).toBe(15);
  });
});

describe("shouldLock", () => {
  it("locks only once the limit is reached", () => {
    expect(shouldLock(0)).toBe(false);
    expect(shouldLock(4)).toBe(false);
    expect(shouldLock(5)).toBe(true);
    expect(shouldLock(6)).toBe(true);
  });
});

describe("isLocked", () => {
  it("is not locked when there is no lock time", () => {
    expect(isLocked(null, now)).toBe(false);
    expect(isLocked(undefined, now)).toBe(false);
  });

  it("is locked while the lock time is in the future", () => {
    expect(isLocked(minutesLater(1), now)).toBe(true);
  });

  it("unlocks once the lock time has passed", () => {
    expect(isLocked(minutesLater(-1), now)).toBe(false);
    expect(isLocked(now, now)).toBe(false); // exactly now counts as unlocked
  });
});

describe("newLockUntil", () => {
  it("is 15 minutes from now", () => {
    expect(newLockUntil(now).toISOString()).toBe(minutesLater(15).toISOString());
  });
});

describe("lockMessage", () => {
  it("says how many minutes are left", () => {
    expect(lockMessage(minutesLater(15), now)).toBe(
      "Too many failed attempts. Try again in 15 minutes, or reset your password."
    );
  });

  it("uses the singular for one minute", () => {
    expect(lockMessage(minutesLater(1), now)).toBe(
      "Too many failed attempts. Try again in 1 minute, or reset your password."
    );
  });

  it("rounds partial minutes up and never says zero", () => {
    expect(lockMessage(new Date(now.getTime() + 30 * 1000), now)).toContain("1 minute,");
    expect(lockMessage(minutesLater(-5), now)).toContain("1 minute,");
  });
});
