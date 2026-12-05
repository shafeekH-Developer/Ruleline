import {
  Bot,
  HelpCircle,
  FileText,
  ListChecks,
  Layers,
  CalendarDays,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { BRAND } from "@/lib/brand";

const tools = [
  { name: "AI Teacher", Icon: Bot, text: "text-teacher", bg: "bg-teacher-soft" },
  { name: "Doubt Solver", Icon: HelpCircle, text: "text-doubt", bg: "bg-doubt-soft" },
  { name: "Notes", Icon: FileText, text: "text-notes", bg: "bg-notes-soft" },
  { name: "Quiz", Icon: ListChecks, text: "text-quiz", bg: "bg-quiz-soft" },
  { name: "Flashcards", Icon: Layers, text: "text-cards", bg: "bg-cards-soft" },
  { name: "Planner", Icon: CalendarDays, text: "text-planner", bg: "bg-planner-soft" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{BRAND.name}</h1>
        <ThemeToggle />
      </header>

      <p className="mt-2 text-muted">{BRAND.tagline}</p>

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tools.map(({ name, Icon, text, bg }) => (
          <div
            key={name}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${text}`}
            >
              <Icon size={22} />
            </div>
            <p className="mt-3 font-semibold">{name}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-semibold">Font test</h2>
        <p className="mt-3">English: Study smarter, in your own language.</p>
        <p lang="ml" className="mt-3">
          മലയാളം: പഠനം എളുപ്പമാക്കാം
        </p>
        <p lang="hi" className="mt-3">
          हिन्दी: पढ़ाई को आसान बनाएं
        </p>
      </section>

      <button className="mt-8 min-h-11 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90">
        Primary button
      </button>
    </main>
  );
}