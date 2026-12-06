import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import {
  AiError,
  friendlyAiMessage,
  generateText,
} from "@/lib/aiClient";
import { notesSystemPrompt, notesUserPrompt } from "@/lib/aiPrompts";
import { DAILY_LIMIT, PER_MINUTE_LIMIT } from "@/lib/aiLimits";
import { NOTE_STYLE_IDS, type NoteStyle } from "@/lib/notesConfig";
import { consume, refund, istDate, minuteStamp } from "@/lib/usage";
import { Note } from "@/models/Note";

const MAX_NOTES = 100; // per student
const MAX_TEXT_CHARS = 4000;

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
  const text = clean(body?.text, MAX_TEXT_CHARS);
  const style = body?.style;

  if (!topic) {
    return NextResponse.json(
      { error: "Please type the chapter or topic." },
      { status: 400 }
    );
  }
  if (typeof style !== "string" || !NOTE_STYLE_IDS.includes(style)) {
    return NextResponse.json(
      { error: "Please choose a notes style." },
      { status: 400 }
    );
  }

  await connectDB();
  const count = await Note.countDocuments({ userId: user.id });
  if (count >= MAX_NOTES) {
    return NextResponse.json(
      {
        error: `You have ${MAX_NOTES} saved notes. Delete some to make new ones.`,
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

  let content: string;
  try {
    const result = await generateText({
      system: notesSystemPrompt({
        classLevel: user.classLevel,
        language: user.language,
        style: style as NoteStyle,
      }),
      messages: [
        {
          role: "user",
          content: notesUserPrompt({ subject, topic, text: text || undefined }),
        },
      ],
      maxOutputTokens: 4000,
      temperature: 0.3,
    });
    content = result.text;
  } catch (err) {
    // The AI failed, so this shouldn't count against the student.
    await Promise.all([refund(minuteKey), refund(dayKey)]);

    if (err instanceof AiError) {
      const status =
        err.code === "quota" ? 429 : err.code === "blocked" ? 422 : 503;
      return NextResponse.json(
        { error: friendlyAiMessage(err.code), code: err.code },
        { status }
      );
    }
    console.error("[notes] unexpected error", err);
    return NextResponse.json(
      { error: friendlyAiMessage("busy") },
      { status: 500 }
    );
  }

  const note = await Note.create({
    userId: user.id,
    title: topic,
    subject,
    style,
    content,
  });

  return NextResponse.json({
    id: note._id.toString(),
    remaining: Math.max(0, DAILY_LIMIT - day.count),
  });
}