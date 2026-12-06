"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { NOTE_SUBJECTS } from "@/lib/notesConfig";
import { dueLabel } from "@/lib/plannerDates";
import type { TaskItem } from "@/lib/planner";

const MINUTE_OPTIONS = [15, 30, 45, 60, 90, 120];

export default function StudyPlanner({
  tasks,
  today,
}: {
  tasks: TaskItem[];
  today: string;
}) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Maths");
  const [dueDate, setDueDate] = useState(today);
  const [minutes, setMinutes] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function add(e: FormEvent) {
    e.preventDefault();
    if (adding || !title.trim() || !dueDate) return;
    setAdding(true);
    setError("");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, subject, dueDate, minutes }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Couldn't add the task. Please try again.");
        return;
      }
      setTitle("");
      router.refresh();
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setAdding(false);
    }
  }

  async function toggle(task: TaskItem) {
    setBusyId(task.id);
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(task: TaskItem) {
    setBusyId(task.id);
    try {
      await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function clearDone() {
    if (!window.confirm("Remove all finished tasks?")) return;
    await fetch("/api/tasks", { method: "DELETE" });
    router.refresh();
  }

  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  const sections = [
    {
      key: "overdue",
      title: "Overdue",
      danger: true,
      items: open.filter((t) => t.dueDate < today),
    },
    {
      key: "today",
      title: "Today",
      danger: false,
      items: open.filter((t) => t.dueDate === today),
    },
    {
      key: "upcoming",
      title: "Upcoming",
      danger: false,
      items: open.filter((t) => t.dueDate > today),
    },
  ];

  const overdueCount = sections[0].items.length;
  const todayCount = sections[1].items.length;
  const todayDone = done.filter((t) => t.dueDate === today).length;

  const pill =
    "flex min-h-10 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-medium transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";
  const field =
    "block min-h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground placeholder:text-muted/70 focus:border-primary";

  function Row({ task }: { task: TaskItem }) {
    const meta = [
      task.subject,
      task.minutes ? `${task.minutes} min` : "",
      dueLabel(task.dueDate, today),
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <li className="flex items-center gap-1 rounded-2xl border border-border bg-surface pr-2">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 hover:bg-surface-2">
          <input
            type="checkbox"
            checked={task.done}
            disabled={busyId === task.id}
            onChange={() => toggle(task)}
            className="h-5 w-5 shrink-0 accent-[var(--primary)]"
          />
          <span className="min-w-0">
            <span
              className={`block truncate font-medium ${
                task.done ? "text-muted line-through" : ""
              }`}
            >
              {task.title}
            </span>
            <span className="block truncate text-xs text-muted">{meta}</span>
          </span>
        </label>
        <button
          type="button"
          onClick={() => remove(task)}
          disabled={busyId === task.id}
          aria-label={`Delete task: ${task.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-danger disabled:opacity-50"
        >
          <Trash2 size={18} />
        </button>
      </li>
    );
  }

  return (
    <div>
      <form
        onSubmit={add}
        className="space-y-5 rounded-2xl border border-border bg-surface p-5"
      >
        <div>
          <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium">
            What will you study?
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="For example: Revise Chapter 4 formulas"
            className={field}
          />
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-medium">Subject</legend>
          <div className="flex flex-wrap gap-2">
            {NOTE_SUBJECTS.map((s) => (
              <label key={s} className={pill}>
                <input
                  type="radio"
                  name="task-subject"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-date" className="mb-1.5 block text-sm font-medium">
              Date
            </label>
            <input
              id="task-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="task-minutes" className="mb-1.5 block text-sm font-medium">
              How long? (optional)
            </label>
            <select
              id="task-minutes"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className={field}
            >
              <option value="">Not sure</option>
              {MINUTE_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </div>
        </div>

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
          disabled={adding || !title.trim() || !dueDate}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
        >
          {adding ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Plus size={18} />
          )}
          Add task
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {tasks.length === 0
          ? "No tasks yet. Add your first one above."
          : `${todayCount} to do today · ${todayDone} done today${
              overdueCount ? ` · ${overdueCount} overdue` : ""
            }`}
      </p>

      {sections.map(
        (s) =>
          s.items.length > 0 && (
            <section key={s.key} className="mt-6">
              <h2
                className={`mb-3 font-semibold ${s.danger ? "text-danger" : ""}`}
              >
                {s.title} ({s.items.length})
              </h2>
              <ul className="space-y-2">
                {s.items.map((t) => (
                  <Row key={t.id} task={t} />
                ))}
              </ul>
            </section>
          )
      )}

      {done.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Done ({done.length})</h2>
            <button
              type="button"
              onClick={clearDone}
              className="min-h-10 rounded-full px-3 text-sm text-muted transition hover:bg-surface-2 hover:text-danger"
            >
              Clear finished
            </button>
          </div>
          <ul className="space-y-2">
            {[...done]
              .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
              .slice(0, 10)
              .map((t) => (
                <Row key={t.id} task={t} />
              ))}
          </ul>
          {done.length > 10 && (
            <p className="mt-2 text-xs text-muted">
              Showing the 10 most recent finished tasks.
            </p>
          )}
        </section>
      )}
    </div>
  );
}