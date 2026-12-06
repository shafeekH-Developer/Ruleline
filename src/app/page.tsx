import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  CircleHelp,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/currentUser";

export const metadata = {
  title: { absolute: `${BRAND.name}: ${BRAND.tagline}` },
  description: BRAND.description,
};

type Feature = {
  title: string;
  text: string;
  icon: LucideIcon;
  tint: string; // background + icon colour
};

const FEATURES: Feature[] = [
  {
    title: "AI Teacher",
    text: "A short one-to-one lesson, one idea at a time, with a quick question after each part.",
    icon: GraduationCap,
    tint: "bg-teacher-soft text-teacher",
  },
  {
    title: "Doubt Solver",
    text: "Stuck on a question? Get the answer with every step explained.",
    icon: CircleHelp,
    tint: "bg-doubt-soft text-doubt",
  },
  {
    title: "Notes",
    text: "Turn any chapter into neat notes. Edit them, print them or save them as PDF.",
    icon: FileText,
    tint: "bg-notes-soft text-notes",
  },
  {
    title: "Quizzes",
    text: "Test yourself with multiple-choice questions and see exactly what you missed.",
    icon: ListChecks,
    tint: "bg-quiz-soft text-quiz",
  },
  {
    title: "Flashcards",
    text: "Cards that come back at the right time, so you remember more with less effort.",
    icon: Layers,
    tint: "bg-cards-soft text-cards",
  },
  {
    title: "Study Planner",
    text: "Plan what to study each day and tick it off when it is done.",
    icon: CalendarDays,
    tint: "bg-planner-soft text-planner",
  },
];

const STEPS = [
  {
    title: "Pick your class and language",
    text: "Class 8 to 12. Answers come in English, Malayalam or Hindi.",
  },
  {
    title: "Study with the tools",
    text: "Ask doubts, make notes, take quizzes and review flashcards.",
  },
  {
    title: "Watch yourself improve",
    text: "Keep a daily streak, earn badges and see which topics need practice.",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const primary =
    "inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition hover:opacity-90";
  const secondary =
    "inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-surface px-6 font-semibold transition hover:bg-surface-2";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <span className="text-lg font-bold">{BRAND.name}</span>
        <nav className="flex items-center gap-2" aria-label="Account">
          <ThemeToggle />
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium transition hover:bg-surface-2"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Sign up
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-16 pt-8 md:grid-cols-2 md:items-center md:pt-14">
          <div>
            <p className="mb-3 inline-block rounded-full bg-surface-2 px-3 py-1 text-sm font-medium">
              For Class 8 to 12 · English, മലയാളം, हिन्दी
            </p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              {BRAND.tagline}
            </h1>
            <p className="mt-4 text-lg text-muted">{BRAND.description}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={primary}>
                Start studying, it&apos;s free
              </Link>
              <Link href="/login" className={secondary}>
                I already have an account
              </Link>
            </div>
          </div>

          {/* A sample answer, so visitors see what they get */}
          <div
            className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
            aria-label="Example of a question and answer"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Example
            </p>
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
              Why is the sky blue?
            </div>
            <div className="mt-3 max-w-[92%] rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3 text-sm leading-relaxed">
              <p>
                Sunlight is made of many colours. When it passes through the
                air, the tiny gas particles scatter <strong>blue light</strong>{" "}
                much more than red light.
              </p>
              <p className="mt-2">
                That scattered blue light reaches your eyes from every
                direction, so the sky looks blue.
              </p>
              <p className="mt-2 font-medium">
                Quick check: why does the sky turn red at sunset?
              </p>
            </div>
          </div>
        </section>

        {/* Tools */}
        <section className="border-y border-border bg-surface">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Everything you need to study, in one place
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <li
                  key={f.title}
                  className="rounded-2xl border border-border bg-background p-5"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${f.tint}`}
                  >
                    <f.icon size={26} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted">{f.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-sm text-muted">
              <TrendingUp size={18} />
              Plus a progress page with your streak, badges and weak topics.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Final call to action */}
        <section className="mx-auto max-w-5xl px-4 pb-16">
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <h2 className="text-2xl font-bold">Ready to start?</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">
              Make a free account in a minute and ask your first question.
            </p>
            <div className="mt-6 flex justify-center">
              <Link href="/register" className={primary}>
                Create a free account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl space-y-1 px-4 py-6 text-sm text-muted">
          <p>
            AI can make mistakes. Check important points with your textbook or
            teacher.
          </p>
          <p>
            {BRAND.name} is a demo project. Please don&apos;t share personal
            details such as your phone number or address.
          </p>
          <p>
            <Link href="/privacy" className="font-medium underline">
              Privacy
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}