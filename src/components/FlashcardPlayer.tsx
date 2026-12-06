"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, Loader2, RotateCcw } from "lucide-react";
import MathMarkdown from "@/components/MathMarkdown";
import type { StudyCard } from "@/lib/decks";

export default function FlashcardPlayer({
  deckId,
  cards,
  track,
  language,
}: {
  deckId: string;
  cards: StudyCard[];
  track: boolean; // false = practice mode: the schedule is not changed
  language: string;
}) {
  const router = useRouter();

  const [queue, setQueue] = useState<StudyCard[]>(cards);
  const [tracking, setTracking] = useState(track);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gotIt, setGotIt] = useState(0);
  const [missed, setMissed] = useState<StudyCard[]>([]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function rate(rating: "learning" | "confident") {
    if (busy) return;
    const card = queue[index];
    setBusy(true);
    setError("");

    try {
      if (tracking) {
        const res = await fetch(`/api/decks/${deckId}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cardId: card.id, rating }),
        });
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (!res.ok) {
          setError("Couldn't save that. Please try again.");
          return;
        }
      }
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
      return;
    } finally {
      setBusy(false);
    }

    if (rating === "confident") setGotIt((n) => n + 1);
    else setMissed((m) => [...m, card]);

    if (index + 1 >= queue.length) {
      setDone(true);
      router.refresh(); // updates the due counts in the deck list
    } else {
      setIndex(index + 1);
      setRevealed(false);
    }
  }

  function practiseMissed() {
    setQueue(missed);
    setTracking(false);
    setIndex(0);
    setRevealed(false);
    setGotIt(0);
    setMissed([]);
    setDone(false);
    setError("");
  }

  const buttonClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium transition hover:bg-surface-2";
  const primaryClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50";

  // ---------- Finished ----------
  if (done) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-center">
        <p className="text-sm text-muted">Session complete</p>
        <p className="mt-1 text-3xl font-bold">
          {gotIt} of {queue.length} got it
        </p>
        <p className="mt-2 text-sm text-muted">
          {tracking
            ? "Cards you marked “Still learning” come back tomorrow. “Got it” cards come back in 7 days."
            : "This was practice, so your schedule was not changed."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {missed.length > 0 && (
            <button type="button" onClick={practiseMissed} className={primaryClass}>
              <RotateCcw size={16} />
              Practise the {missed.length} missed
            </button>
          )}
          <Link href="/flashcards" className={buttonClass}>
            All decks
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Studying ----------
  const card = queue[index];

  return (
    <div>
      {!tracking && (
        <p className="mb-3 rounded-xl bg-surface-2 px-3.5 py-2 text-sm">
          Practice mode: your review schedule won&apos;t change.
        </p>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">
          Card {index + 1} of {queue.length}
        </span>
        <span className="text-muted">{gotIt} got it</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${(index / queue.length) * 100}%` }}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
          Question
        </p>
        <div className="text-lg font-medium">
          <MathMarkdown lang={language}>{card.front}</MathMarkdown>
        </div>

        {revealed && (
          <div className="mt-5 border-t border-border pt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Answer
            </p>
            <MathMarkdown lang={language}>{card.back}</MathMarkdown>
          </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
        >
          {error}
        </p>
      )}

      <div className="mt-5">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className={`${primaryClass} w-full justify-center sm:w-auto`}
          >
            <Eye size={16} />
            Show answer
          </button>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => rate("learning")}
              disabled={busy}
              className={`${buttonClass} justify-center disabled:opacity-50`}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
              Still learning
            </button>
            <button
              type="button"
              onClick={() => rate("confident")}
              disabled={busy}
              className={`${primaryClass} justify-center`}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Got it
            </button>
          </div>
        )}
      </div>
    </div>
  );
}