import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import { getCount, istDate } from "@/lib/usage";
import { nextIstMidnight } from "@/lib/resetTime";

// Same setting and default as the chat route (AI_USER_DAILY_LIMIT).
const DAILY_LIMIT = Number(process.env.AI_USER_DAILY_LIMIT ?? 20) || 20;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const used = await getCount(`u:${user.id}:d:${istDate()}`);

  return NextResponse.json({
    limit: DAILY_LIMIT,
    used,
    remaining: Math.max(0, DAILY_LIMIT - used),
    resetsAt: nextIstMidnight().toISOString(),
  });
}