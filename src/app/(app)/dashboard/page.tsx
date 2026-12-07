import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, ChevronRight, Flame } from "lucide-react";
import InstallApp from "@/components/InstallApp";
import { getCurrentUser } from "@/lib/currentUser";
import { listDecks } from "@/lib/decks";
import { listTasks } from "@/lib/planner";
import { todayIst } from "@/lib/plannerDates";
import { getProgress } from "@/lib/progress";
import { listQuizzes } from "@/lib/quizzes";
import { TOOLS } from "@/lib/nav";

export const metadata = { title: "Home" };

// The hour in India decides the greeting.
function greeting(): string {
  const hour = new Date(Date.now() + 5.5 * 60 * 60 * 1000).getUTCHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 22) return "Good evening";
  return "Hi";
}

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

type Pickup = {
  href: string;
  title: string;
  text: string;
  bg: string;
  color: string;
  Icon: (typeof TOOLS)[number]["Icon"];
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [progress, decks, tasks, quizzes] = await Promise.all([
    getProgress(user.id),
    listDecks(user.id),
    listTasks(user.id),
    listQuizzes(user.id, 1),
  ]);

  const firstName = user.name.split(" ")[0];
  const today = todayIst();
  const tool = (href: string) => TOOLS.find((t) => t.href === href)!;

  // What is waiting for the student right now.
  const dueCards = decks.reduce((sum, d) => sum + d.due, 0);
  const deckWithDue = decks.find((d) => d.due > 0);
  const openTasks = tasks.filter((t) => !t.done && t.dueDate <= today);
  const latestQuiz = quizzes[0];

  const pickups: Pickup[] = [];
  if (deckWithDue) {
    const t = tool("/flashcards");
    pickups.push({
      href: `/flashcards/${deckWithDue.id}`,
      title: deckWithDue.title,
      text: `${plural(deckWithDue.due, "flashcard", "flashcards")} due today`,
      bg: t.bg,
      color: t.text,
      Icon: t.Icon,
    });
  }
  if (openTasks.length > 0) {
    const t = tool("/planner");
    pickups.push({
      href: "/planner",
      title: `${plural(openTasks.length, "task", "tasks")} to do`,
      text: `Next: ${openTasks[0].title}`,
      bg: t.bg,
      color: t.text,
      Icon: t.Icon,
    });
  }
  if (latestQuiz) {
    const t = tool("/quiz");
    pickups.push({
      href: `/quiz/${latestQuiz.id}`,
      title: latestQuiz.title,
      text:
        latestQuiz.best === null
          ? "Not attempted yet. Start now"
          : `Best score ${latestQuiz.best} / ${latestQuiz.questionCount} · Try again`,
      bg: t.bg,
      color: t.text,
      Icon: t.Icon,
    });
  }

  const subline =
    dueCards > 0 || openTasks.length > 0
      ? `You have ${[
          dueCards > 0 ? plural(dueCards, "flashcard", "flashcards") : "",
          openTasks.length > 0 ? plural(openTasks.length, "task", "tasks") : "",
        ]
          .filter(Boolean)
          .join(" and ")} waiting today.`
      : "Nothing is waiting. Ask a doubt, make notes or take a quiz.";

  const streakMessage = progress.streak.activeToday
    ? "You studied today. Come back tomorrow to keep it going."
    : progress.streak.current > 0
      ? "Study something today to keep your streak alive."
      : "Study something today to start a streak.";

  return (
    <div>
      <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
        {greeting()}, {firstName}
      </h1>
      <p className="mt-2 text-base text-muted sm:text-lg">{subline}</p>

      <InstallApp />

      <div className="mt-7 grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        {/* Streak */}
        <Link
          href="/progress"
          className="lift rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-2">
              <Flame
                size={30}
                className={
                  progress.streak.current > 0 ? "text-danger" : "text-muted"
                }
              />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">
                {plural(progress.streak.current, "day", "days")}
              </p>
              <p className="mt-1 text-sm text-muted">
                Current streak · Longest:{" "}
                {plural(progress.streak.longest, "day", "days")}
              </p>
            </div>
          </div>
          <p className="mt-4 text-[15px]">{streakMessage}</p>

          <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Last 7 days">
            {progress.week.map((d) => (
              <li key={d.date} className="flex flex-col items-center gap-1">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                    d.active
                      ? "border-transparent bg-primary text-primary-foreground"
                      : "border-border text-muted"
                  } ${
                    d.isToday
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : ""
                  }`}
                >
                  {d.active ? <Check size={16} /> : null}
                  <span className="sr-only">
                    {d.label}: {d.active ? "studied" : "no study"}
                  </span>
                </span>
                <span
                  className={`text-xs ${d.isToday ? "font-bold" : "text-muted"}`}
                >
                  {d.label}
                </span>
              </li>
            ))}
          </ol>
        </Link>

        {/* Pick up where you left off */}
        <section className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Pick up where you left off</h2>

          {pickups.length === 0 ? (
            <div className="mt-3">
              <p className="text-sm text-muted">
                Nothing yet. Ask your first doubt and it will show up here.
              </p>
              <Link
                href="/doubts"
                className="btn-stamp mt-4 !min-h-11 text-sm"
              >
                Ask a doubt
              </Link>
            </div>
          ) : (
            <ul className="mt-2">
              {pickups.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="-mx-2 flex items-center gap-3 rounded-2xl p-2 transition hover:bg-surface-2"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${p.bg} ${p.color}`}
                    >
                      <p.Icon size={22} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{p.title}</span>
                      <span className="block truncate text-sm text-muted">
                        {p.text}
                      </span>
                    </span>
                    <ChevronRight size={20} className="ml-auto shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <h2 className="mb-4 mt-10 text-2xl font-extrabold">Study tools</h2>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`lift group relative flex min-h-36 flex-col rounded-3xl border border-border p-4 sm:min-h-44 sm:p-5 ${t.bg}`}
          >
            <span
              className={`flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl bg-surface shadow-sm transition-transform duration-200 group-hover:rotate-3 sm:h-14 sm:w-14 ${t.text}`}
            >
              <t.Icon size={26} />
            </span>
            <span className="mt-3 block font-display text-lg font-extrabold sm:mt-4 sm:text-xl">
              {t.label}
            </span>
            <span className="mt-1 hidden pr-12 text-sm text-muted sm:block">
              {t.description}
            </span>
            <span
              aria-hidden
              className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface transition group-hover:bg-primary group-hover:text-primary-foreground sm:bottom-4 sm:right-4"
            >
              <ArrowRight size={18} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}