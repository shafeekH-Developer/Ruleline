import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  CalendarCheck,
  Check,
  FileText,
  Flame,
  Layers,
  ListChecks,
  Lock,
  MessageCircle,
  Star,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { getCurrentUser } from "@/lib/currentUser";
import { getProgress } from "@/lib/progress";

export const metadata = { title: "Progress" };

const BADGE_ICONS: Record<string, LucideIcon> = {
  "first-question": MessageCircle,
  "note-taker": FileText,
  "quiz-starter": ListChecks,
  "perfect-score": Star,
  "card-collector": Layers,
  "planner-pro": CalendarCheck,
  "streak-3": Flame,
  "streak-7": Flame,
  "streak-14": Flame,
  "streak-30": Flame,
};

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const p = await getProgress(user.id);

  const streakMessage = p.streak.activeToday
    ? "You studied today. Come back tomorrow to keep it going."
    : p.streak.current > 0
      ? "Study something today to keep your streak alive."
      : "Study something today to start a streak.";

  const stats = [
    { label: "Days studied", value: p.activeDays },
    { label: "Notes made", value: p.notes },
    { label: "Quiz attempts", value: p.quizAttempts },
    {
      label: "Average quiz score",
      value: p.averageScore === null ? "–" : `${p.averageScore}%`,
    },
    { label: "Flashcards mastered", value: p.confidentCards },
    { label: "Tasks finished", value: p.tasksDone },
  ];

  const earned = p.badges.filter((b) => b.earned).length;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-primary">
          <TrendingUp size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Progress</h1>
          <p className="text-sm text-muted">
            See how you are doing and what to practise next.
          </p>
        </div>
      </div>

      {/* Streak */}
      <section className="mt-6 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-2">
            <Flame
              size={30}
              className={p.streak.current > 0 ? "text-danger" : "text-muted"}
            />
          </span>
          <div>
            <p className="text-3xl font-bold">
              {p.streak.current} {p.streak.current === 1 ? "day" : "days"}
            </p>
            <p className="text-sm text-muted">
              Current streak · Longest: {p.streak.longest}{" "}
              {p.streak.longest === 1 ? "day" : "days"}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm">{streakMessage}</p>

        <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Last 7 days">
          {p.week.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm ${
                  d.active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted"
                } ${d.isToday ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : ""}`}
              >
                {d.active ? <Check size={16} /> : null}
                <span className="sr-only">
                  {d.label}: {d.active ? "studied" : "no study"}
                </span>
              </span>
              <span
                className={`text-xs ${d.isToday ? "font-semibold" : "text-muted"}`}
              >
                {d.label}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Numbers */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="mt-0.5 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Subject scores */}
      <section className="mt-8">
        <h2 className="mb-3 font-semibold">Quiz scores by subject</h2>
        {p.subjectScores.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            Finish a quiz to see your scores here.{" "}
            <Link href="/quiz" className="font-medium underline">
              Take a quiz
            </Link>
          </p>
        ) : (
          <ul className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            {p.subjectScores.map((s) => (
              <li key={s.subject}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-muted">
                    {s.percent}% · {s.quizzes}{" "}
                    {s.quizzes === 1 ? "quiz" : "quizzes"}
                  </span>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-surface-2"
                  role="img"
                  aria-label={`${s.subject}: ${s.percent} percent`}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${s.percent}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Weak topics */}
      <section className="mt-8">
        <h2 className="mb-1 font-semibold">Topics to practise</h2>
        <p className="mb-3 text-sm text-muted">
          Ideas you got wrong in your latest attempt at a quiz. Retake the quiz
          and get them right to clear them.
        </p>
        {p.weakTopics.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            {p.quizAttempts === 0
              ? "Nothing yet. Finish a quiz and your weak topics will show up here."
              : "Nothing to practise. You got everything right in your latest quizzes."}
          </p>
        ) : (
          <ul className="space-y-2">
            {p.weakTopics.map((t) => (
              <li
                key={t.concept}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{t.concept}</span>
                  <span className="block text-xs text-muted">{t.subject}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">
                  missed in {t.quizzes} {t.quizzes === 1 ? "quiz" : "quizzes"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Badges */}
      <section className="mt-8">
        <h2 className="mb-3 font-semibold">
          Badges ({earned} of {p.badges.length})
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {p.badges.map((b) => {
            const Icon = BADGE_ICONS[b.id] ?? Award;
            return (
              <li
                key={b.id}
                className={`flex items-center gap-3 rounded-2xl border p-4 ${
                  b.earned
                    ? "border-primary bg-surface"
                    : "border-border bg-surface opacity-70"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    b.earned
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-2 text-muted"
                  }`}
                >
                  {b.earned ? <Icon size={22} /> : <Lock size={20} />}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{b.title}</span>
                  <span className="block text-sm text-muted">
                    {b.description}
                  </span>
                  <span className="mt-0.5 block text-xs font-medium">
                    {b.earned ? "Earned" : "Locked"}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}