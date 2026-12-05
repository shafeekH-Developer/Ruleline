import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import {
  AiError,
  friendlyAiMessage,
  generateText,
  type ChatMessage,
} from "@/lib/aiClient";
import { teacherSystemPrompt, type TeachMode } from "@/lib/aiPrompts";
import { consume, refund, istDate, minuteStamp } from "@/lib/usage";
import { Conversation } from "@/models/Conversation";

const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_FOR_AI = 10; // only the latest messages are sent to the AI
const MAX_STORED_MESSAGES = 200; // per conversation
const MAX_CONVERSATIONS = 50; // per student and tool
const PER_MINUTE_LIMIT = 5;
const DAILY_LIMIT = Number(process.env.AI_USER_DAILY_LIMIT ?? 20) || 20;

function clean(value: unknown): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, 120)
    : undefined;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.classLevel) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const text = typeof body?.message === "string" ? body.message.trim() : "";
  if (!text || text.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json(
      {
        error: `Please send a question (up to ${MAX_MESSAGE_CHARS} characters).`,
      },
      { status: 400 }
    );
  }

  const mode: TeachMode = body?.mode === "teacher" ? "teacher" : "doubt";
  const conversationId =
    typeof body?.conversationId === "string" ? body.conversationId : undefined;
  if (conversationId && !mongoose.isValidObjectId(conversationId)) {
    return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
  }

  await connectDB();

  // Load the earlier messages (only from this student's own conversation).
  let existing = null;
  let history: ChatMessage[] = [];
  if (conversationId) {
    existing = await Conversation.findOne({
      _id: conversationId,
      userId: user.id,
    });
    if (!existing) {
      return NextResponse.json(
        { error: "That conversation wasn't found. Please start a new one." },
        { status: 404 }
      );
    }
    history = (existing.messages as ChatMessage[])
      .slice(-MAX_HISTORY_FOR_AI)
      .map((m) => ({ role: m.role, content: m.content }));
    // The AI conversation has to begin with the student's message.
    while (history.length > 0 && history[0].role !== "user") history.shift();
  }
  const messages: ChatMessage[] = [...history, { role: "user", content: text }];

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

  let answer: string;
  try {
    const result = await generateText({
      system: teacherSystemPrompt({
        classLevel: user.classLevel,
        language: user.language,
        mode,
      }),
      messages,
    });
    answer = result.text;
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

  // Save the question and the answer together, only after the AI replied.
  let savedId: string | undefined;
  try {
    const userMsg = { role: "user", content: text };
    const aiMsg = { role: "assistant", content: answer };

    if (existing) {
      await Conversation.updateOne(
        { _id: existing._id },
        {
          $push: {
            messages: {
              $each: [userMsg, aiMsg],
              $slice: -MAX_STORED_MESSAGES,
            },
          },
        }
      );
      savedId = existing._id.toString();
    } else {
      const topic = clean(body?.topic);
      const subject = clean(body?.subject);
      const title =
        mode === "teacher" && topic
          ? topic
          : text.length > 60
            ? `${text.slice(0, 57)}...`
            : text;

      const created = await Conversation.create({
        userId: user.id,
        kind: mode,
        title,
        subject,
        messages: [userMsg, aiMsg],
      });
      savedId = created._id.toString();

      // Keep only the latest conversations for this student and tool.
      const old = await Conversation.find({ userId: user.id, kind: mode })
        .sort({ updatedAt: -1 })
        .skip(MAX_CONVERSATIONS)
        .select("_id");
      if (old.length > 0) {
        await Conversation.deleteMany({
          _id: { $in: old.map((d: { _id: unknown }) => d._id) },
        });
      }
    }
  } catch (err) {
    // The student still gets their answer even if saving failed.
    console.error("[ai] could not save conversation", err);
  }

  return NextResponse.json({
    answer,
    conversationId: savedId,
    remaining: Math.max(0, DAILY_LIMIT - day.count),
  });
}