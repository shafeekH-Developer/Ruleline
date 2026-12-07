import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  Check,
  CircleHelp,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  NotebookPen,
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

function Sticker({ icon: Icon, tone }: { icon: LucideIcon; tone: string }) {
  return (
    <span
      className={`flex h-14 w-14 -rotate-3 items-center justify-center rounded-2xl bg-surface shadow-sm transition-transform duration-200 group-hover:rotate-3 ${tone}`}
    >
      <Icon size={28} />
    </span>
  );
}

function Card({
  className,
  icon,
  tone,
  title,
  text,
  children,
}: {
  className: string; // colour and column span
  icon: LucideIcon;
  tone: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <li
      className={`lift group rounded-3xl border border-border p-6 ${className}`}
    >
      <Sticker icon={icon} tone={tone} />
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{text}</p>
      {children}
    </li>
  );
}

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* ---------- Hero ---------- */}
      <div className="relative overflow-hidden">
        <div aria-hidden className="bg-grid absolute inset-0" />

        <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <span className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[2px_2px_0_var(--stamp)]">
              <NotebookPen size={22} />
            </span>
            <span className="font-display text-lg font-bold">{BRAND.name}</span>
          </span>
          <nav className="flex items-center gap-2" aria-label="Account">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition hover:bg-surface-2"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="btn-stamp !min-h-10 !rounded-full !px-4 text-sm"
            >
              Sign up
            </Link>
          </nav>
        </header>

        <section className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-10 md:grid-cols-[1.1fr_1fr] md:items-center md:pt-16">
          <div>
            <h1 className="max-w-xl text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              {BRAND.tagline}
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              {BRAND.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="btn-stamp">
                Start studying, it&apos;s free
              </Link>
              <Link href="/login" className="btn-quiet">
                I already have an account
              </Link>
            </div>

            <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span>Class 8 to 12. Answers in</span>
              <span className="rounded-full border border-border bg-surface px-3 py-1 font-semibold text-foreground">
                English
              </span>
              <span
                lang="ml"
                className="rounded-full border border-border bg-surface px-3 py-1 font-semibold text-foreground"
              >
                മലയാളം
              </span>
              <span
                lang="hi"
                className="rounded-full border border-border bg-surface px-3 py-1 font-semibold text-foreground"
              >
                हिन्दी
              </span>
            </p>
          </div>

          {/* A notebook page with a sample question and answer */}
          <div
            className="relative mx-auto w-full max-w-md md:rotate-[1.5deg]"
            role="img"
            aria-label="A notebook page: the question 'Why is the sky blue?' and a short answer"
          >
            <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_28px_50px_-26px_var(--shadow)]">
              <div
                aria-hidden
                className="absolute left-3 top-0 flex h-full flex-col justify-around py-10"
              >
                <span className="h-3.5 w-3.5 rounded-full border border-border bg-background" />
                <span className="h-3.5 w-3.5 rounded-full border border-border bg-background" />
                <span className="h-3.5 w-3.5 rounded-full border border-border bg-background" />
              </div>
              <div
                aria-hidden
                className="absolute bottom-0 left-12 top-0 w-px bg-danger/40"
              />

              <div className="ruled py-6 pl-16 pr-6" aria-hidden>
                <div className="inline-flex h-16 -rotate-2 items-center rounded-md bg-highlight px-4 font-display text-lg font-bold text-[#0f1736] shadow-md">
                  Why is the sky blue?
                </div>
                <p className="text-[15px] leading-8">
                  Sunlight is made of many colours. As it passes through the
                  air, tiny gas particles scatter{" "}
                  <mark className="hl">blue light much more than red light</mark>
                  , so the sky looks blue.
                </p>
                <p className="mt-8 text-[15px] font-semibold leading-8">
                  Quick check: why does the sky turn red at sunset?
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Tools ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">
          Everything you need to study, in one place
        </h2>

        <ul className="mt-10 grid gap-4 lg:grid-cols-12">
          <Card
            className="bg-teacher-soft lg:col-span-7"
            icon={GraduationCap}
            tone="text-teacher"
            title="AI Teacher"
            text="A short one-to-one lesson, one idea at a time, with a quick question after each part."
          >
            <div
              className="mt-5 max-w-md rounded-2xl bg-surface px-4 py-3 text-sm"
              aria-hidden
            >
              <p className="font-semibold">Part 1 of 5</p>
              <p className="mt-1 text-muted">
                Plants make their own food using sunlight. What else do you
                think a plant needs?
              </p>
            </div>
          </Card>

          <Card
            className="bg-doubt-soft lg:col-span-5"
            icon={CircleHelp}
            tone="text-doubt"
            title="Doubt Solver"
            text="Stuck on a question? Get the answer with every step explained."
          >
            <div className="mt-5 rounded-2xl bg-surface px-4 py-3 text-sm" aria-hidden>
              <p className="font-semibold">x² − 5x + 6 = 0</p>
              <p className="mt-1 text-muted">
                (x − 2)(x − 3) = 0, so x = 2 or x = 3
              </p>
            </div>
          </Card>

          <Card
            className="bg-notes-soft lg:col-span-4"
            icon={FileText}
            tone="text-notes"
            title="Notes"
            text="Turn any chapter into neat notes in four styles."
          >
            <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold" aria-hidden>
              {["Edit", "Print", "Save as PDF"].map((t) => (
                <span key={t} className="rounded-full bg-surface px-3 py-1">
                  {t}
                </span>
              ))}
            </div>
          </Card>

          <Card
            className="bg-quiz-soft lg:col-span-4"
            icon={ListChecks}
            tone="text-quiz"
            title="Quizzes"
            text="Test yourself and see exactly what you missed."
          >
            <div className="mt-4 space-y-2" aria-hidden>
              <p className="text-sm font-semibold">
                Why does a pencil look bent in water?
              </p>
              {["Reflection", "Refraction", "Dispersion"].map((o, i) => (
                <div
                  key={o}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm ${
                    i === 1
                      ? "bg-highlight font-semibold text-[#0f1736]"
                      : "bg-surface"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs">
                    {"ABC"[i]}
                  </span>
                  {o}
                </div>
              ))}
            </div>
          </Card>

          <Card
            className="bg-cards-soft lg:col-span-4"
            icon={Layers}
            tone="text-cards"
            title="Flashcards"
            text="Cards come back at the right time, so you remember more."
          >
            <div className="relative mt-5 h-24" aria-hidden>
              <div className="absolute inset-x-4 top-0 h-20 rotate-3 rounded-2xl bg-surface/50" />
              <div className="absolute inset-x-2 top-1 h-20 -rotate-2 rounded-2xl bg-surface/75" />
              <div className="absolute inset-x-0 top-2 flex h-20 items-center justify-center rounded-2xl bg-surface px-4 text-center text-sm font-semibold">
                What is the chemical symbol for sodium?
              </div>
            </div>
          </Card>

          <Card
            className="bg-planner-soft lg:col-span-5"
            icon={CalendarDays}
            tone="text-planner"
            title="Study Planner"
            text="Plan what to study each day and tick it off when it is done."
          >
            <ul className="mt-5 space-y-2 text-sm" aria-hidden>
              <li className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-planner text-surface">
                  <Check size={14} />
                </span>
                <span className="text-muted line-through">
                  Revise Chapter 4 formulas
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-md border-2 border-planner" />
                Practise 10 sums
              </li>
            </ul>
          </Card>

          <Card
            className="bg-surface-2 lg:col-span-7"
            icon={TrendingUp}
            tone="text-primary"
            title="Progress"
            text="Keep a daily streak, earn badges and see which topics need practice."
          >
            <div className="mt-5 flex gap-2" aria-hidden>
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span
                  key={i}
                  className="flex flex-col items-center gap-1 text-xs text-muted"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                      i < 5
                        ? "border-transparent bg-primary text-primary-foreground"
                        : "border-border bg-surface"
                    }`}
                  >
                    {i < 5 && <Check size={16} />}
                  </span>
                  {d}
                </span>
              ))}
            </div>
          </Card>
        </ul>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-3xl font-extrabold sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-highlight font-display text-lg font-extrabold text-[#0f1736]">
                {i + 1}
              </span>
              <span>
                <span className="block text-lg font-bold">{s.title}</span>
                <span className="mt-1 block text-sm text-muted">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Final call to action ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12">
          <div
            aria-hidden
            className="bg-grid absolute inset-0 opacity-30 [--grid-line:rgba(255,255,255,0.35)]"
          />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Ready to start?
            </h2>
            <p className="mt-3 text-lg opacity-90">
              Make a free account in a minute and ask your first question.
            </p>
            <Link
              href="/register"
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-background px-6 font-bold text-foreground transition hover:-translate-y-0.5"
            >
              Create a free account
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-sm text-muted">
          <p>
            AI can make mistakes. Check important points with your textbook or
            teacher.
          </p>
          <p>
            {BRAND.name} is a demo project. Please don&apos;t share personal
            details such as your phone number or address.
          </p>
          <p>
            <Link href="/privacy" className="font-semibold underline">
              Privacy
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}