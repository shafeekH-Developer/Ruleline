"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import ChatPanel from "@/components/ChatPanel";
import HistoryList from "@/components/HistoryList";
import type { HistoryItem } from "@/lib/conversations";

const SUBJECTS: Record<string, string[]> = {
  Maths: ["Quadratic equations", "Linear equations in two variables", "Mensuration"],
  Science: ["Photosynthesis", "Newton's laws of motion", "Chemical reactions"],
  "Social Science": ["The French Revolution", "Democracy and its features", "Rivers of India"],
  English: ["Tenses", "Active and passive voice", "Writing a formal letter"],
  "Computer Science": ["What is an algorithm", "HTML basics", "Binary numbers"],
};

type SavedLesson = {
  id: string;
  subject: string;
  topic: string;
  messages: { role: "user" | "assistant"; content: string }[];
};

type FreshLesson = { key: number; subject: string; topic: string };

function LessonBar({
  topic,
  subject,
  onNew,
}: {
  topic: string;
  subject: string;
  onNew: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
      <p className="min-w-0 text-sm">
        <span className="text-muted">Lesson: </span>
        <span className="font-semibold">{topic}</span>
        {subject && <span className="text-muted"> · {subject}</span>}
      </p>
      <button
        type="button"
        onClick={onNew}
        className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-border px-3 text-sm font-medium hover:bg-surface-2"
      >
        <RotateCcw size={16} />
        New lesson
      </button>
    </div>
  );
}

export default function TeacherClient({
  language,
  lesson,
  recent,
}: {
  language: string;
  lesson: SavedLesson | null; // a saved lesson opened from the list
  recent: HistoryItem[];
}) {
  const router = useRouter();
  const [subject, setSubject] = useState("Maths");
  const [topic, setTopic] = useState("");
  const [fresh, setFresh] = useState<FreshLesson | null>(null);

  function start(e: FormEvent) {
    e.preventDefault();
    const trimmed = topic.trim();
    if (!trimmed) return;
    setFresh({ key: Date.now(), subject, topic: trimmed });
  }

  function newLesson() {
    setFresh(null);
    setTopic("");
    router.push("/teacher");
  }

  // 1. A saved lesson: show all earlier messages and keep going.
  if (lesson) {
    return (
      <div>
        <LessonBar
          topic={lesson.topic}
          subject={lesson.subject}
          onNew={newLesson}
        />
        <div className="mt-4">
          <ChatPanel
            mode="teacher"
            language={language}
            conversationId={lesson.id}
            initialMessages={lesson.messages}
            basePath="/teacher"
            examples={[]}
            placeholder="Type your answer, or ask a question…"
            emptyTitle=""
            emptyText=""
            accentText="text-teacher"
            accentBg="bg-teacher-soft"
          />
        </div>
      </div>
    );
  }

  // 2. A lesson that was just started.
  if (fresh) {
    return (
      <div>
        <LessonBar
          topic={fresh.topic}
          subject={fresh.subject}
          onNew={newLesson}
        />
        <div className="mt-4">
          <ChatPanel
            key={fresh.key}
            mode="teacher"
            language={language}
            basePath="/teacher"
            meta={{ subject: fresh.subject, topic: fresh.topic }}
            startWith={`Please teach me "${fresh.topic}" (${fresh.subject}).`}
            examples={[]}
            placeholder="Type your answer, or ask a question…"
            emptyTitle=""
            emptyText=""
            accentText="text-teacher"
            accentBg="bg-teacher-soft"
          />
        </div>
      </div>
    );
  }

  // 3. The start screen: continue an old lesson or begin a new one.
  return (
    <div className="space-y-10">
      <HistoryList
        items={recent}
        basePath="/teacher"
        heading="Continue learning"
        noun="lesson"
      />

      <form onSubmit={start} className="space-y-7">
        <h2 className="font-semibold">Start a new lesson</h2>

        <fieldset>
          <legend className="mb-3 text-sm text-muted">Pick a subject</legend>
          <div className="flex flex-wrap gap-2">
            {Object.keys(SUBJECTS).map((s) => (
              <label
                key={s}
                className="flex min-h-11 cursor-pointer items-center rounded-full border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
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
          <label htmlFor="topic" className="mb-1.5 block text-sm text-muted">
            What do you want to learn?
          </label>
          <input
            id="topic"
            type="text"
            value={topic}
            maxLength={120}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Type a chapter or topic"
            className="block min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-base text-foreground placeholder:text-muted/70 focus:border-primary"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {SUBJECTS[subject].map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setTopic(idea)}
                className="min-h-10 rounded-full border border-border px-3.5 text-sm hover:bg-surface-2"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!topic.trim()}
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          Start lesson
        </button>
      </form>
    </div>
  );
}