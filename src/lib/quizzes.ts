import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Quiz } from "@/models/Quiz";
import { difficultyLabel } from "@/lib/quizConfig";

export type QuizItem = {
  id: string;
  title: string;
  subject: string;
  difficultyLabel: string;
  questionCount: number;
  attemptCount: number;
  best: number | null; // best score so far
  dateLabel: string;
};

export type PlayQuiz = QuizItem & {
  questions: { question: string; options: string[] }[];
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

type QuizDoc = {
  _id: unknown;
  title: string;
  subject?: string;
  difficulty: string;
  questionCount: number;
  attempts?: { score: number }[];
  questions?: { question: string; options: string[] }[];
  createdAt: Date;
};

function toItem(d: QuizDoc): QuizItem {
  const attempts = d.attempts ?? [];
  return {
    id: String(d._id),
    title: d.title,
    subject: d.subject ?? "",
    difficultyLabel: difficultyLabel(d.difficulty),
    questionCount: d.questionCount,
    attemptCount: attempts.length,
    best: attempts.length ? Math.max(...attempts.map((a) => a.score)) : null,
    dateLabel: dateFormat.format(new Date(d.createdAt)),
  };
}

export async function listQuizzes(
  userId: string,
  limit = 50
): Promise<QuizItem[]> {
  await connectDB();
  const docs: QuizDoc[] = await Quiz.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("title subject difficulty questionCount attempts.score createdAt")
    .lean();
  return docs.map(toItem);
}

// One quiz to play, only if it belongs to this student.
// The correct answers are NOT selected, so they never reach the browser.
export async function getQuizForPlay(
  userId: string,
  id: string
): Promise<PlayQuiz | null> {
  if (!mongoose.isValidObjectId(id)) return null;

  await connectDB();
  const doc: QuizDoc | null = await Quiz.findOne({ _id: id, userId })
    .select(
      "title subject difficulty questionCount attempts.score createdAt questions.question questions.options"
    )
    .lean();
  if (!doc) return null;

  return {
    ...toItem(doc),
    questions: (doc.questions ?? []).map((q) => ({
      question: q.question,
      options: q.options,
    })),
  };
}