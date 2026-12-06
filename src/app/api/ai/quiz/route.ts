import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { AiError, friendlyAiMessage, generateText } from "@/lib/aiClient";
import { quizSystemPrompt, quizUserPrompt } from "@/lib/aiPrompts";
import { DAILY_LIMIT, PER_MINUTE_LIMIT } from "@/lib/aiLimits";
import {
  DIFFICULTY_IDS,
  QUIZ_COUNTS,
  type Difficulty,
} from "@/lib/quizConfig";
import { parseQuiz } from "@/lib/quizParse";
import { consume, refund, istDate, minuteStamp } from "@/lib/usage";
import { Quiz } from "@/models/Quiz";

const MAX_QUIZZES = 50; // per student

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
  const difficulty = body?.difficulty;
  const count = body?.count;

  if (!topic) {
    return NextResponse.json(
      { error: "Please type the chapter or topic." },
      { status: 400 }
    );
  }
  if (typeof difficulty !== "string" || !DIFFICULTY_IDS.includes(difficulty)) {
    return NextResponse.json(
      { error: "Please choose a difficulty." },
      { status: 400 }
    );
  }
  if (!(QUIZ_COUNTS as readonly number[]).includes(count)) {
    return NextResponse.json(
      { error: "Please choose 5 or 10 questions." },
      { status: 400 }
    );
  }

  await connectDB();
  const existing = await Quiz.countDocuments({ userId: user.id });
  if (existing >= MAX_QUIZZES) {
    return NextResponse.json(
      {
        error: `You have ${MAX_QUIZZES} saved quizzes. Delete some to make new ones.`,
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
      system: quizSystemPrompt({
        classLevel: user.classLevel,
        language: user.language,
        difficulty: difficulty as Difficulty,
        count,
      }),
      messages: [{ role: "user", content: quizUserPrompt({ subject, topic }) }],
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
    console.error("[quiz] unexpected error", err);
    return NextResponse.json(
      { error: friendlyAiMessage("busy") },
      { status: 500 }
    );
  }

  const questions = parseQuiz(raw, count);
  if (!questions) {
    await giveBack();
    return NextResponse.json(
      {
        error:
          "The AI's answer could not be turned into a quiz. Please try again, or try a more specific topic.",
      },
      { status: 502 }
    );
  }

  const quiz = await Quiz.create({
    userId: user.id,
    title: topic,
    subject,
    difficulty,
    questionCount: questions.length,
    questions,
  });

  return NextResponse.json({
    id: quiz._id.toString(),
    remaining: Math.max(0, DAILY_LIMIT - day.count),
  });
}