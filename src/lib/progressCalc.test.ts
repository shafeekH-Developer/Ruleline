import { describe, expect, it } from "@jest/globals";
import {
  averagePercent,
  computeBadges,
  computeStreaks,
  lastSevenDays,
  subjectScores,
  weakTopics,
  type BadgeStats,
  type LatestAttempt,
} from "@/lib/progressCalc";

const set = (...days: string[]) => new Set(days);

describe("computeStreaks", () => {
  it("counts days in a row ending today", () => {
    const s = computeStreaks(set("2026-12-04", "2026-12-05", "2026-12-06"), "2026-12-06");
    expect(s).toEqual({ current: 3, longest: 3, activeToday: true });
  });

  it("keeps the streak alive if you studied yesterday but not yet today", () => {
    const s = computeStreaks(set("2026-12-04", "2026-12-05"), "2026-12-06");
    expect(s).toEqual({ current: 2, longest: 2, activeToday: false });
  });

  it("resets the streak after a missed day", () => {
    const s = computeStreaks(set("2026-12-03"), "2026-12-06");
    expect(s.current).toBe(0);
    expect(s.longest).toBe(1);
  });

  it("remembers the longest streak even after a gap", () => {
    const s = computeStreaks(
      set("2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05", "2026-12-06"),
      "2026-12-06"
    );
    expect(s.current).toBe(2);
    expect(s.longest).toBe(3);
  });

  it("works across a month change", () => {
    const s = computeStreaks(set("2026-11-30", "2026-12-01"), "2026-12-01");
    expect(s.current).toBe(2);
  });

  it("handles no activity at all", () => {
    expect(computeStreaks(set(), "2026-12-06")).toEqual({
      current: 0,
      longest: 0,
      activeToday: false,
    });
  });
});

describe("lastSevenDays", () => {
  it("lists 7 days ending today and marks the active ones", () => {
    const week = lastSevenDays(set("2026-12-06", "2026-12-04"), "2026-12-06");
    expect(week).toHaveLength(7);
    expect(week[0].date).toBe("2026-11-30");
    expect(week[6].date).toBe("2026-12-06");
    expect(week[6].isToday).toBe(true);
    expect(week.map((d) => d.active)).toEqual([
      false, false, false, false, true, false, true,
    ]);
  });
});

const attempt = (
  subject: string,
  score: number,
  total: number,
  missed: string[] = []
): LatestAttempt => ({ subject, score, total, missed });

describe("averagePercent", () => {
  it("is null when there are no attempts", () => {
    expect(averagePercent([])).toBeNull();
  });

  it("averages the percentages and rounds", () => {
    expect(averagePercent([attempt("Maths", 8, 10), attempt("Maths", 5, 10)])).toBe(65);
    expect(averagePercent([attempt("Maths", 1, 3)])).toBe(33);
  });

  it("ignores quizzes with no questions", () => {
    expect(averagePercent([attempt("Maths", 0, 0), attempt("Maths", 10, 10)])).toBe(100);
  });
});

describe("subjectScores", () => {
  it("averages per subject and lists the weakest first", () => {
    const scores = subjectScores([
      attempt("Maths", 5, 10),
      attempt("Maths", 9, 10),
      attempt("Science", 10, 10),
    ]);
    expect(scores).toEqual([
      { subject: "Maths", percent: 70, quizzes: 2 },
      { subject: "Science", percent: 100, quizzes: 1 },
    ]);
  });
});

describe("weakTopics", () => {
  it("counts the same concept across quizzes, ignoring letter case", () => {
    const topics = weakTopics([
      attempt("Maths", 5, 10, ["Area of circle", "Pythagoras"]),
      attempt("Maths", 6, 10, ["area of circle"]),
    ]);
    expect(topics[0]).toMatchObject({ concept: "Area of circle", quizzes: 2 });
    expect(topics[1]).toMatchObject({ concept: "Pythagoras", quizzes: 1 });
  });

  it("skips empty names and respects the limit", () => {
    expect(weakTopics([attempt("Maths", 1, 2, ["  "])])).toEqual([]);
    const many = weakTopics([attempt("Maths", 0, 3, ["A", "B", "C"])], 2);
    expect(many).toHaveLength(2);
  });
});

describe("computeBadges", () => {
  const none: BadgeStats = {
    conversations: 0,
    notes: 0,
    quizAttempts: 0,
    perfectScore: false,
    confidentCards: 0,
    tasksDone: 0,
    longestStreak: 0,
  };
  const earnedIds = (s: BadgeStats) =>
    computeBadges(s)
      .filter((b) => b.earned)
      .map((b) => b.id);

  it("earns nothing at the start", () => {
    expect(earnedIds(none)).toEqual([]);
  });

  it("earns the first-step badges", () => {
    const ids = earnedIds({
      ...none,
      conversations: 1,
      notes: 1,
      quizAttempts: 1,
      perfectScore: true,
    });
    expect(ids).toEqual([
      "first-question",
      "note-taker",
      "quiz-starter",
      "perfect-score",
    ]);
  });

  it("needs 10 mastered cards and 5 finished tasks", () => {
    expect(earnedIds({ ...none, confidentCards: 9, tasksDone: 4 })).toEqual([]);
    expect(earnedIds({ ...none, confidentCards: 10, tasksDone: 5 })).toEqual([
      "card-collector",
      "planner-pro",
    ]);
  });

  it("unlocks streak badges by the longest streak", () => {
    expect(earnedIds({ ...none, longestStreak: 7 })).toEqual([
      "streak-3",
      "streak-7",
    ]);
    expect(earnedIds({ ...none, longestStreak: 30 })).toEqual([
      "streak-3",
      "streak-7",
      "streak-14",
      "streak-30",
    ]);
  });
});