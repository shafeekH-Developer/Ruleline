import { addDays } from "@/lib/plannerDates";

// ---------- Streaks ----------

export type Streak = { current: number; longest: number; activeToday: boolean };

// A streak survives until the end of today: if you studied yesterday but not
// yet today, it still counts, and you can keep it alive by studying today.
export function computeStreaks(days: Set<string>, today: string): Streak {
  const activeToday = days.has(today);

  let current = 0;
  let cursor = activeToday ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of [...days].sort()) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    if (run > longest) longest = run;
    prev = d;
  }

  return { current, longest, activeToday };
}

// ---------- Last 7 days ----------

export type WeekDay = {
  date: string;
  label: string;
  active: boolean;
  isToday: boolean;
};

const weekdayFormat = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  timeZone: "UTC", // the date is already a plain calendar date
});

export function lastSevenDays(days: Set<string>, today: string): WeekDay[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return {
      date,
      label: weekdayFormat.format(new Date(`${date}T00:00:00Z`)),
      active: days.has(date),
      isToday: date === today,
    };
  });
}

// ---------- Quizzes ----------

// The student's most recent attempt at one quiz.
export type LatestAttempt = {
  subject: string;
  score: number;
  total: number;
  missed: string[];
};

export type SubjectScore = { subject: string; percent: number; quizzes: number };
export type WeakTopic = { concept: string; quizzes: number; subject: string };

export function averagePercent(attempts: LatestAttempt[]): number | null {
  const valid = attempts.filter((a) => a.total > 0);
  if (valid.length === 0) return null;
  const sum = valid.reduce((s, a) => s + (a.score / a.total) * 100, 0);
  return Math.round(sum / valid.length);
}

export function subjectScores(attempts: LatestAttempt[]): SubjectScore[] {
  const groups = new Map<string, number[]>();
  for (const a of attempts) {
    if (a.total <= 0) continue;
    const list = groups.get(a.subject) ?? [];
    list.push((a.score / a.total) * 100);
    groups.set(a.subject, list);
  }
  return [...groups.entries()]
    .map(([subject, list]) => ({
      subject,
      percent: Math.round(list.reduce((s, p) => s + p, 0) / list.length),
      quizzes: list.length,
    }))
    .sort((a, b) => a.percent - b.percent); // weakest subject first
}

export function weakTopics(attempts: LatestAttempt[], limit = 6): WeakTopic[] {
  const map = new Map<string, WeakTopic>();
  for (const a of attempts) {
    for (const concept of a.missed) {
      const key = concept.trim().toLowerCase();
      if (!key) continue;
      const found = map.get(key);
      if (found) found.quizzes++;
      else map.set(key, { concept: concept.trim(), quizzes: 1, subject: a.subject });
    }
  }
  return [...map.values()]
    .sort((a, b) => b.quizzes - a.quizzes || a.concept.localeCompare(b.concept))
    .slice(0, limit);
}

// ---------- Badges ----------

export type BadgeStats = {
  conversations: number;
  notes: number;
  quizAttempts: number;
  perfectScore: boolean;
  confidentCards: number;
  tasksDone: number;
  longestStreak: number;
};

export type Badge = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
};

export function computeBadges(s: BadgeStats): Badge[] {
  return [
    {
      id: "first-question",
      title: "Curious mind",
      description: "Ask the AI your first question",
      earned: s.conversations >= 1,
    },
    {
      id: "note-taker",
      title: "Note taker",
      description: "Make your first note",
      earned: s.notes >= 1,
    },
    {
      id: "quiz-starter",
      title: "Quiz starter",
      description: "Finish your first quiz",
      earned: s.quizAttempts >= 1,
    },
    {
      id: "perfect-score",
      title: "Perfect score",
      description: "Get every answer right in a quiz",
      earned: s.perfectScore,
    },
    {
      id: "card-collector",
      title: "Card collector",
      description: "Mark 10 flashcards as “Got it”",
      earned: s.confidentCards >= 10,
    },
    {
      id: "planner-pro",
      title: "Planner pro",
      description: "Finish 5 study tasks",
      earned: s.tasksDone >= 5,
    },
    {
      id: "streak-3",
      title: "3-day streak",
      description: "Study 3 days in a row",
      earned: s.longestStreak >= 3,
    },
    {
      id: "streak-7",
      title: "7-day streak",
      description: "Study 7 days in a row",
      earned: s.longestStreak >= 7,
    },
    {
      id: "streak-14",
      title: "14-day streak",
      description: "Study 14 days in a row",
      earned: s.longestStreak >= 14,
    },
    {
      id: "streak-30",
      title: "30-day streak",
      description: "Study 30 days in a row",
      earned: s.longestStreak >= 30,
    },
  ];
}