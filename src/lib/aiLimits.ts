// AI limits per student. Change them in .env.local without touching code.
export const DAILY_LIMIT = Number(process.env.AI_USER_DAILY_LIMIT ?? 100) || 100;
export const PER_MINUTE_LIMIT = Number(process.env.AI_USER_PER_MINUTE_LIMIT ?? 5) || 5;