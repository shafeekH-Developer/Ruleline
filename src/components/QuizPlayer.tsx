"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import MathMarkdown from "@/components/MathMarkdown";
import type { PlayQuiz } from "@/lib/quizzes";

type Outcome = {
  score: number;
  total: number;
  results: { chosen: number; correctIndex: number; explanation: string }[];
};

const LETTERS = ["A", "B", "C", "D"];

export default function QuizPlayer({
  quiz,
  language,
}: {
  quiz: PlayQuiz;
  language: string;
}) {
  const router = useRouter();
  const total = quiz.questions.length;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => Array(total).fill(-1));
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function choose(option: number) {
    setAnswers((prev) => prev.map((a, i) => (i === step ? option : a)));
  }

  function restart() {
    setStep(0);
    setAnswers(Array(total).fill(-1));
    setOutcome(null);
    setError("");
    window.scrollTo({ top: 0 });
  }

  async function submit() {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Couldn't check your answers. Please try again.");
        return;
      }
      setOutcome(data);
      window.scrollTo({ top: 0 });
      router.refresh(); // updates the best score in the quiz list
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const buttonClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium transition hover:bg-surface-2 disabled:opacity-50";
  const primaryClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";

  // ---------- Result ----------
  if (outcome) {
    const percent = Math.round((outcome.score / outcome.total) * 100);
    const message =
      percent >= 80
        ? "Excellent work!"
        : percent >= 50
          ? "Good effort. Read the ones you missed."
          : "Keep practising. Read the explanations and try again.";

    return (
      <div>
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <p className="text-sm text-muted">Your score</p>
          <p className="mt-1 text-5xl font-bold">
            {outcome.score} / {outcome.total}
          </p>
          <p className="mt-2 font-medium">{message}</p>
        </div>

        <h2 className="mb-3 mt-8 font-semibold">Review</h2>
        <ol className="space-y-4">
          {quiz.questions.map((q, i) => {
            const r = outcome.results[i];
            const right = r.chosen === r.correctIndex;
            const skipped = r.chosen === -1;
            return (
              <li
                key={i}
                className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
              >
                <p
                  className={`mb-2 flex items-center gap-1.5 text-sm font-semibold ${
                    right ? "text-success" : "text-danger"
                  }`}
                >
                  {right ? <Check size={16} /> : <X size={16} />}
                  Question {i + 1}:{" "}
                  {right ? "Correct" : skipped ? "Not answered" : "Not correct"}
                </p>
                <MathMarkdown lang={language}>{q.question}</MathMarkdown>

                {!right && !skipped && (
                  <div className="mt-3 text-sm">
                    <span className="font-medium">Your answer: </span>
                    <span className="inline-block align-top">
                      <MathMarkdown lang={language}>
                        {`${LETTERS[r.chosen]}. ${q.options[r.chosen]}`}
                      </MathMarkdown>
                    </span>
                  </div>
                )}
                <div className="mt-2 text-sm">
                  <span className="font-medium">Correct answer: </span>
                  <span className="inline-block align-top">
                    <MathMarkdown lang={language}>
                      {`${LETTERS[r.correctIndex]}. ${q.options[r.correctIndex]}`}
                    </MathMarkdown>
                  </span>
                </div>
                {r.explanation && (
                  <div className="mt-3 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm">
                    <MathMarkdown lang={language}>{r.explanation}</MathMarkdown>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={restart} className={primaryClass}>
            <RotateCcw size={16} />
            Try again
          </button>
          <Link href="/quiz" className={buttonClass}>
            All quizzes
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted">
          AI can make mistakes. If an answer looks wrong, check your textbook or
          teacher.
        </p>
      </div>
    );
  }

  // ---------- Taking the quiz ----------
  const q = quiz.questions[step];
  const isLast = step === total - 1;
  const allAnswered = answers.every((a) => a !== -1);

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">
          Question {step + 1} of {total}
        </span>
        <span className="text-muted">
          {answers.filter((a) => a !== -1).length} answered
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${((step + 1) / total) * 100}%` }}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
        <div id={`q-${step}`} className="text-lg font-medium">
          <MathMarkdown lang={language}>{q.question}</MathMarkdown>
        </div>

        <div
          role="radiogroup"
          aria-labelledby={`q-${step}`}
          className="mt-4 space-y-2"
        >
          {q.options.map((option, i) => (
            <label
              key={`${step}-${i}`}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border px-4 py-3 transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name={`question-${step}`}
                checked={answers[step] === i}
                onChange={() => choose(i)}
                className="sr-only"
              />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-sm font-semibold">
                {LETTERS[i]}
              </span>
              <span className="min-w-0 flex-1">
                <MathMarkdown lang={language}>{option}</MathMarkdown>
              </span>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
        >
          {error}
        </p>
      )}

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0 || submitting}
          className={buttonClass}
        >
          <ArrowLeft size={16} />
          Back
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={submit}
            disabled={!allAnswered || submitting}
            className={primaryClass}
          >
            {submitting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}
            {submitting ? "Checking…" : "Submit"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            disabled={answers[step] === -1}
            className={primaryClass}
          >
            Next
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {isLast && !allAnswered && (
        <p className="mt-2 text-right text-xs text-muted">
          Answer every question to submit. Use Back to find the ones you skipped.
        </p>
      )}
    </div>
  );
}