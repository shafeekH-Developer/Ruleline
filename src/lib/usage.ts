import { connectDB } from "@/lib/db";
import { Usage } from "@/models/Usage";

// Today's date in India, like "2026-12-05". Daily limits reset at midnight IST.
export function istDate(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// The current minute, like "2026-12-05T12:34".
export function minuteStamp(): string {
  return new Date().toISOString().slice(0, 16);
}

// Adds 1 to a counter, but only if it is still below `limit`.
// Returns { ok: false } when the limit is already reached.
// Done in one database step, so two quick requests can't both slip through.
export async function consume(
  key: string,
  limit: number,
  ttlSeconds: number
): Promise<{ ok: boolean; count: number }> {
  await connectDB();
  try {
    const doc = await Usage.findOneAndUpdate(
      { key, count: { $lt: limit } },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date(Date.now() + ttlSeconds * 1000) },
      },
      { upsert: true, returnDocument: "after" }
    );
    return { ok: true, count: doc?.count ?? 1 };
  } catch (err: unknown) {
    // The counter exists but is at the limit, so the upsert hit the unique key.
    if ((err as { code?: number })?.code === 11000) {
      return { ok: false, count: limit };
    }
    throw err;
  }
}

// Gives one use back (when the AI failed, the student shouldn't lose a question).
export async function refund(key: string): Promise<void> {
  await connectDB();
  await Usage.updateOne({ key, count: { $gt: 0 } }, { $inc: { count: -1 } });
}

// How many times a counter has been used (0 if it doesn't exist yet).
export async function getCount(key: string): Promise<number> {
  await connectDB();
  const doc = await Usage.findOne({ key }).select("count").lean();
  return doc?.count ?? 0;
}