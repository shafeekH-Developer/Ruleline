import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";
import {
  AiError,
  friendlyAiMessage,
  generateText,
  type ChatMessage,
} from "@/lib/aiClient";
import { teacherSystemPrompt } from "@/lib/aiPrompts";
import { consume, refund, istDate, minuteStamp } from "@/lib/usage";

const MAX_MESSAGES = 10; // only the latest messages are sent to the AI
const MAX_MESSAGE_CHARS = 2000;
const PER_MINUTE_LIMIT = 5;
const DAILY_LIMIT = Number(process.env.AI_USER_DAILY_LIMIT ?? 20) || 20;

function parseMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;

  const messages: ChatMessage[] = [];
  for (const item of input.slice(-MAX_MESSAGES)) {
    const role = (item as { role?: unknown })?.role;
    const content = (item as { content?: unknown })?.content;
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;
    const text = content.trim();
    if (!text || text.length > MAX_MESSAGE_CHARS) return null;
    messages.push({ role, content: text });
  }

  // The conversation must start and end with the student's message.
  while (messages.length > 0 && messages[0].role !== "user") messages.shift();
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return null;
  }
  return messages;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.classLevel) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const messages = parseMessages(body?.messages);
  if (!messages) {
    return NextResponse.json(
      {
        error: `Please send a question (up to ${MAX_MESSAGE_CHARS} characters).`,
      },
      { status: 400 }
    );
  }

  const minuteKey = `u:${user.id}:m:${minuteStamp()}`;
  const dayKey = `u:${user.id}:d:${istDate()}`;

  const minute = await consume(minuteKey, PER_MINUTE_LIMIT, 120);
  if (!minute.ok) {
    return NextResponse.json(
      { error: "You're asking very fast. Wait a few seconds and try again." },
      { status: 429 }
    );
  }

  const day = await consume(dayKey, DAILY_LIMIT, 3 * 24 * 60 * 60);
  if (!day.ok) {
    await refund(minuteKey);
    return NextResponse.json(
      {
        error: `You've used all ${DAILY_LIMIT} AI questions for today. They reset at midnight.`,
        remaining: 0,
      },
      { status: 429 }
    );
  }

  try {
    const result = await generateText({
      system: teacherSystemPrompt({
        classLevel: user.classLevel,
        language: user.language,
      }),
      messages,
    });

    return NextResponse.json({
      answer: result.text,
      model: result.model,
      remaining: Math.max(0, DAILY_LIMIT - day.count),
    });
  } catch (err) {
    // The AI failed, so this question shouldn't count against the student.
    await Promise.all([refund(minuteKey), refund(dayKey)]);

    if (err instanceof AiError) {
      const status =
        err.code === "quota" ? 429 : err.code === "blocked" ? 422 : 503;
      return NextResponse.json(
        { error: friendlyAiMessage(err.code), code: err.code },
        { status }
      );
    }
    console.error("[ai] unexpected error", err);
    return NextResponse.json(
      { error: friendlyAiMessage("busy") },
      { status: 500 }
    );
  }
}