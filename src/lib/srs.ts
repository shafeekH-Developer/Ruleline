export type Rating = "learning" | "confident";

export const LEARNING_DAYS = 1;
export const CONFIDENT_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India is UTC+5:30 all year

export function isRating(value: unknown): value is Rating {
  return value === "learning" || value === "confident";
}

// 12:00 am India time at the start of today (plus any extra days).
export function istDayStart(now: Date, plusDays = 0): Date {
  const shifted = now.getTime() + IST_OFFSET_MS;
  const dayIndex = Math.floor(shifted / DAY_MS);
  return new Date((dayIndex + plusDays) * DAY_MS - IST_OFFSET_MS);
}

// When a card should come back after the student rates it.
export function nextDue(rating: Rating, now: Date = new Date()): Date {
  return istDayStart(
    now,
    rating === "confident" ? CONFIDENT_DAYS : LEARNING_DAYS
  );
}