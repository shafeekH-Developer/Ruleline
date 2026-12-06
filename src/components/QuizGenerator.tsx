"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { NOTE_SUBJECTS } from "@/lib/notesConfig";
import { QUIZ_COUNTS, QUIZ_DIFFICULTIES } from "@/lib/quizConfig";

export default function QuizGenerator() {
  const router = useRouter();
  const [subject, setSubject] = useState("Science");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<string>("medium");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || !topic.trim()) return;
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/ai/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic, count, difficulty }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.push(`/quiz/${data.id}`);
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  const pill =
    "flex min-h-10 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-medium transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-5"
    >
      <fieldset>
        <legend className="mb-3 text-sm font-medium">Subject</legend>
        <div className="flex flex-wrap gap-2">
          {NOTE_SUBJECTS.map((s) => (
            <label key={s} className={pill}>
              <input
                type="radio"
                name="subject"
                value={s}
                checked={subject === s}
                onChange={() => setSubject(s)}
                className="sr-only"
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="quiz-topic" className="mb-1.5 block text-sm font-medium">
          Chapter or topic
        </label>
        <input
          id="quiz-topic"
          type="text"
          value={topic}
          maxLength={120}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="For example: Light and reflection, or Linear equations"
          className="block min-h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground placeholder:text-muted/70 focus:border-primary"
        />
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Number of questions</legend>
        <div className="flex gap-2">
          {QUIZ_COUNTS.map((n) => (
            <label key={n} className={pill}>
              <input
                type="radio"
                name="count"
                value={n}
                checked={count === n}
                onChange={() => setCount(n)}
                className="sr-only"
              />
              {n} questions
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Difficulty</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {QUIZ_DIFFICULTIES.map((d) => (
            <label
              key={d.id}
              className="flex cursor-pointer flex-col rounded-xl border border-border px-4 py-3 transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="difficulty"
                value={d.id}
                checked={difficulty === d.id}
                onChange={() => setDifficulty(d.id)}
                className="sr-only"
              />
              <span className="font-semibold">{d.label}</span>
              <span className="text-sm text-muted">{d.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !topic.trim()}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
      >
        {busy ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Making your quiz…
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Make quiz
          </>
        )}
      </button>
      {busy && (
        <p className="text-sm text-muted">
          This usually takes 10 to 30 seconds. Please keep this page open.
        </p>
      )}
    </form>
  );
}