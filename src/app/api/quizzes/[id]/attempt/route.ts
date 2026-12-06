import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { Quiz } from "@/models/Quiz";

type QuestionDoc = {
  answerIndex: number;
  explanation?: string;
  concept?: string;
};

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const answers: unknown = body?.answers;

  await connectDB();
  const quiz: { questions: QuestionDoc[] } | null = await Quiz.findOne({
    _id: id,
    userId: user.id,
  })
    .select("questions")
    .lean();
  if (!quiz) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const questions = quiz.questions;
  // -1 means "not answered"
  if (
    !Array.isArray(answers) ||
    answers.length !== questions.length ||
    !answers.every((a) => Number.isInteger(a) && a >= -1 && a <= 3)
  ) {
    return NextResponse.json({ error: "Invalid answers." }, { status: 400 });
  }

  let score = 0;
  const missed: string[] = [];
  const results = questions.map((q, i) => {
    const chosen = answers[i] as number;
    if (chosen === q.answerIndex) {
      score++;
    } else if (q.concept && !missed.includes(q.concept)) {
      missed.push(q.concept);
    }
    return {
      chosen,
      correctIndex: q.answerIndex,
      explanation: q.explanation ?? "",
    };
  });

  // Keep only the newest 20 attempts for each quiz.
  await Quiz.updateOne(
    { _id: id, userId: user.id },
    {
      $push: {
        attempts: {
          $each: [{ score, total: questions.length, missed }],
          $slice: -20,
        },
      },
    }
  );

  return NextResponse.json({ score, total: questions.length, results });
}