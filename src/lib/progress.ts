import { connectDB } from "@/lib/db";
import { Conversation } from "@/models/Conversation";
import { Note } from "@/models/Note";
import { Quiz } from "@/models/Quiz";
import { Deck } from "@/models/Deck";
import { StudyTask } from "@/models/StudyTask";
import { todayIst } from "@/lib/plannerDates";
import {
  averagePercent,
  computeBadges,
  computeStreaks,
  lastSevenDays,
  subjectScores,
  weakTopics,
  type Badge,
  type LatestAttempt,
  type Streak,
  type SubjectScore,
  type WeakTopic,
  type WeekDay,
} from "@/lib/progressCalc";

export type ProgressData = {
  streak: Streak;
  week: WeekDay[];
  activeDays: number;
  conversations: number;
  notes: number;
  quizAttempts: number;
  averageScore: number | null;
  confidentCards: number;
  tasksDone: number;
  subjectScores: SubjectScore[];
  weakTopics: WeakTopic[];
  badges: Badge[];
};

type Stamped = { createdAt?: Date; updatedAt?: Date };
type QuizDoc = Stamped & {
  subject?: string;
  attempts?: {
    score: number;
    total: number;
    missed?: string[];
    takenAt: Date;
  }[];
};
type DeckDoc = Stamped & {
  cards?: { status: string; lastReviewedAt?: Date }[];
};
type TaskDoc = { doneAt?: Date };

export async function getProgress(userId: string): Promise<ProgressData> {
  await connectDB();

  const [convs, notes, quizzes, decks, tasks]: [
    Stamped[],
    Stamped[],
    QuizDoc[],
    DeckDoc[],
    TaskDoc[],
  ] = await Promise.all([
    Conversation.find({ userId }).select("createdAt updatedAt").lean(),
    Note.find({ userId }).select("createdAt updatedAt").lean(),
    Quiz.find({ userId })
      .select("subject createdAt attempts.score attempts.total attempts.missed attempts.takenAt")
      .lean(),
    Deck.find({ userId })
      .select("createdAt cards.status cards.lastReviewedAt")
      .lean(),
    StudyTask.find({ userId, done: true }).select("doneAt").lean(),
  ]);

  const today = todayIst();

  // Every day the student did something.
  const days = new Set<string>();
  const mark = (d?: Date) => {
    if (d) days.add(todayIst(new Date(d)));
  };

  for (const c of convs) {
    mark(c.createdAt);
    mark(c.updatedAt);
  }
  for (const n of notes) {
    mark(n.createdAt);
    mark(n.updatedAt);
  }
  for (const q of quizzes) {
    mark(q.createdAt);
    for (const a of q.attempts ?? []) mark(a.takenAt);
  }
  for (const d of decks) {
    mark(d.createdAt);
    for (const c of d.cards ?? []) mark(c.lastReviewedAt);
  }
  for (const t of tasks) mark(t.doneAt);

  // Quiz numbers
  let quizAttempts = 0;
  let perfectScore = false;
  const latest: LatestAttempt[] = [];

  for (const q of quizzes) {
    const attempts = q.attempts ?? [];
    quizAttempts += attempts.length;
    if (attempts.some((a) => a.total > 0 && a.score === a.total)) {
      perfectScore = true;
    }
    const last = attempts[attempts.length - 1];
    if (last) {
      latest.push({
        subject: q.subject || "Other",
        score: last.score,
        total: last.total,
        missed: last.missed ?? [],
      });
    }
  }

  const confidentCards = decks.reduce(
    (sum, d) =>
      sum + (d.cards ?? []).filter((c) => c.status === "confident").length,
    0
  );

  const streak = computeStreaks(days, today);

  return {
    streak,
    week: lastSevenDays(days, today),
    activeDays: days.size,
    conversations: convs.length,
    notes: notes.length,
    quizAttempts,
    averageScore: averagePercent(latest),
    confidentCards,
    tasksDone: tasks.length,
    subjectScores: subjectScores(latest),
    weakTopics: weakTopics(latest),
    badges: computeBadges({
      conversations: convs.length,
      notes: notes.length,
      quizAttempts,
      perfectScore,
      confidentCards,
      tasksDone: tasks.length,
      longestStreak: streak.longest,
    }),
  };
}