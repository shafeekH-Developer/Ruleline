import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { AiError, friendlyAiMessage, generateText } from "@/lib/aiClient";
import { flashcardsSystemPrompt, flashcardsUserPrompt } from "@/lib/aiPrompts";
import { DAILY_LIMIT, PER_MINUTE_LIMIT } from "@/lib/aiLimits";
import { FLASHCARD_COUNTS } from "@/lib/flashcardConfig";
import { parseCards } from "@/lib/flashcardParse";
import { consume, refund, istDate, minuteStamp } from "@/lib/usage";
import { Deck } from "@/models/Deck";

const MAX_DECKS = 30; // per student

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.classLevel) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const subject = clean(body?.subject, 60) || "Other";
  const topic = clean(body?.topic, 120);
  const count = body?.count;

  if (!topic) {
    return NextResponse.json(
      { error: "Please type the chapter or topic." },
      { status: 400 }
    );
  }
  if (!(FLASHCARD_COUNTS as readonly number[]).includes(count)) {
    return NextResponse.json(
      { error: "Please choose how many cards you want." },
      { status: 400 }
    );
  }

  await connectDB();
  const existing = await Deck.countDocuments({ userId: user.id });
  if (existing >= MAX_DECKS) {
    return NextResponse.json(
      {
        error: `You have ${MAX_DECKS} decks. Delete some to make new ones.`,
      },
      { status: 400 }
    );
  }

  const minuteKey = `u:${user.id}:m:${minuteStamp()}`;
  const dayKey = `u:${user.id}:d:${istDate()}`;

  const minute = await consume(minuteKey, PER_MINUTE_LIMIT, 120);
  if (!minute.ok) {
    return NextResponse.json(
      { error: "You're going very fast. Wait a few seconds and try again." },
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

  async function giveBack() {
    // The AI failed, so this shouldn't count against the student.
    await Promise.all([refund(minuteKey), refund(dayKey)]);
  }

  let raw: string;
  try {
    const result = await generateText({
      system: flashcardsSystemPrompt({
        classLevel: user.classLevel,
        language: user.language,
        count,
      }),
      messages: [
        { role: "user", content: flashcardsUserPrompt({ subject, topic }) },
      ],
      maxOutputTokens: 4000,
      temperature: 0.4,
    });
    raw = result.text;
  } catch (err) {
    await giveBack();
    if (err instanceof AiError) {
      const status =
        err.code === "quota" ? 429 : err.code === "blocked" ? 422 : 503;
      return NextResponse.json(
        { error: friendlyAiMessage(err.code), code: err.code },
        { status }
      );
    }
    console.error("[flashcards] unexpected error", err);
    return NextResponse.json(
      { error: friendlyAiMessage("busy") },
      { status: 500 }
    );
  }

  const cards = parseCards(raw, count);
  if (!cards) {
    await giveBack();
    return NextResponse.json(
      {
        error:
          "The AI's answer could not be turned into flashcards. Please try again, or try a more specific topic.",
      },
      { status: 502 }
    );
  }

  const now = new Date();
  const deck = await Deck.create({
    userId: user.id,
    title: topic,
    subject,
    cards: cards.map((c) => ({ ...c, status: "new", dueAt: now })),
  });

  return NextResponse.json({
    id: deck._id.toString(),
    remaining: Math.max(0, DAILY_LIMIT - day.count),
  });
}