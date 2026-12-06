const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India is UTC+5:30, all year

// The next midnight in India. Daily AI limits reset then.
export function nextIstMidnight(now: Date = new Date()): Date {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const nextMidnightAsIst = Date.UTC(
    ist.getUTCFullYear(),
    ist.getUTCMonth(),
    ist.getUTCDate() + 1
  );
  return new Date(nextMidnightAsIst - IST_OFFSET_MS);
}

// 3h 5m, 42 minutes, or "less than a minute".
export function formatCountdown(ms: number): string {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60000));
  if (totalMinutes < 1) return "less than a minute";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }
  return `${hours}h ${minutes}m`;
}