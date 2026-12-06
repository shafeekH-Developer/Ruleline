"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { NOTE_STYLES, NOTE_SUBJECTS } from "@/lib/notesConfig";

export default function NotesGenerator() {
  const router = useRouter();
  const [subject, setSubject] = useState("Science");
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState<string>("detailed");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || !topic.trim()) return;
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/ai/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic, style, text }),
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
      router.push(`/notes/${data.id}`);
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-5"
    >
      <fieldset>
        <legend className="mb-3 text-sm font-medium">Subject</legend>
        <div className="flex flex-wrap gap-2">
          {NOTE_SUBJECTS.map((s) => (
            <label
              key={s}
              className="flex min-h-10 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-medium transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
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
        <label htmlFor="note-topic" className="mb-1.5 block text-sm font-medium">
          Chapter or topic
        </label>
        <input
          id="note-topic"
          type="text"
          value={topic}
          maxLength={120}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="For example: Photosynthesis, or Chapter 4 Quadratic Equations"
          className="block min-h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground placeholder:text-muted/70 focus:border-primary"
        />
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Style of notes</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {NOTE_STYLES.map((s) => (
            <label
              key={s.id}
              className="flex cursor-pointer flex-col rounded-xl border border-border px-4 py-3 transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="style"
                value={s.id}
                checked={style === s.id}
                onChange={() => setStyle(s.id)}
                className="sr-only"
              />
              <span className="font-semibold">{s.label}</span>
              <span className="text-sm text-muted">{s.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <details className="rounded-xl border border-border px-4 py-3">
        <summary className="min-h-6 cursor-pointer text-sm font-medium">
          Have your own text? Paste it here (optional)
        </summary>
        <textarea
          value={text}
          maxLength={4000}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="Paste a paragraph or a whole section from your textbook or class notes. The notes will be based on it."
          aria-label="Your own text"
          className="mt-3 block w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted/70 focus:border-primary"
        />
        <p className="mt-1 text-right text-xs text-muted">
          {text.length} / 4000
        </p>
      </details>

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
            Making your notes…
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Make notes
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