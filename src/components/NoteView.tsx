"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import MathMarkdown from "@/components/MathMarkdown";
import type { FullNote } from "@/lib/notes";
import "./print.css";

const MAX_CONTENT = 30000;

export default function NoteView({
  note,
  language,
}: {
  note: FullNote;
  language: string;
}) {
  const router = useRouter();

  // What is shown on screen. Updated right after a successful save.
  const [shown, setShown] = useState({
    title: note.title,
    content: note.content,
  });

  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(shown.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: nothing to do.
    }
  }

  async function remove() {
    if (!window.confirm("Delete this note? This can't be undone.")) return;
    setDeleting(true);
    try {
      await fetch(`/api/notes/${note.id}`, { method: "DELETE" });
      router.push("/notes");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  function startEditing() {
    setDraftTitle(shown.title);
    setDraftContent(shown.content);
    setPreview(false);
    setError("");
    setEditing(true);
  }

  function cancelEditing() {
    const changed =
      draftTitle !== shown.title || draftContent !== shown.content;
    if (changed && !window.confirm("Discard your changes?")) return;
    setEditing(false);
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: draftTitle, content: draftContent }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Couldn't save. Please try again.");
        return;
      }
      setShown({ title: data.title, content: data.content });
      setEditing(false);
      router.refresh(); // keeps the notes list up to date
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setSaving(false);
    }
  }

  const buttonClass =
    "inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2 disabled:opacity-50";

  const tabClass = (active: boolean) =>
    `min-h-10 rounded-full px-4 text-sm font-medium transition ${
      active
        ? "bg-primary text-primary-foreground"
        : "border border-border hover:bg-surface-2"
    }`;

  // ---------- Edit mode ----------
  if (editing) {
    return (
      <div>
        <h1 className="text-xl font-bold">Edit note</h1>

        <div className="mt-4">
          <label htmlFor="edit-title" className="mb-1.5 block text-sm font-medium">
            Title
          </label>
          <input
            id="edit-title"
            type="text"
            value={draftTitle}
            maxLength={120}
            onChange={(e) => setDraftTitle(e.target.value)}
            className="block min-h-12 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground focus:border-primary"
          />
        </div>

        <div className="mt-4 flex gap-2" role="tablist" aria-label="Edit or preview">
          <button
            type="button"
            role="tab"
            aria-selected={!preview}
            onClick={() => setPreview(false)}
            className={tabClass(!preview)}
          >
            Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preview}
            onClick={() => setPreview(true)}
            className={tabClass(preview)}
          >
            Preview
          </button>
        </div>

        {preview ? (
          <article className="mt-3 min-h-64 rounded-2xl border border-border bg-surface p-5 sm:p-7">
            <MathMarkdown lang={language}>{draftContent}</MathMarkdown>
          </article>
        ) : (
          <>
            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              rows={18}
              aria-label="Note text"
              className="mt-3 block w-full resize-y rounded-2xl border border-border bg-background px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus:border-primary"
            />
            <p className="mt-1 text-xs text-muted">
              Tip: ## makes a heading, **bold** makes bold text, - starts a
              bullet, and $x^2$ writes maths.{" "}
              <span
                className={
                  draftContent.length > MAX_CONTENT ? "text-danger" : ""
                }
              >
                {draftContent.length} / {MAX_CONTENT}
              </span>
            </p>
          </>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={save}
            disabled={
              saving ||
              !draftTitle.trim() ||
              !draftContent.trim() ||
              draftContent.length > MAX_CONTENT
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Check size={18} />
            )}
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            disabled={saving}
            className={buttonClass}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // ---------- Reading mode ----------
  return (
    <div>
      <div className="no-print flex flex-wrap items-center gap-2">
        <Link href="/notes" className={buttonClass}>
          <ArrowLeft size={16} />
          All notes
        </Link>
        <button type="button" onClick={startEditing} className={buttonClass}>
          <Pencil size={16} />
          Edit
        </button>
        <button type="button" onClick={copy} className={buttonClass}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied" : "Copy"}
        </button>
        <button type="button" onClick={() => window.print()} className={buttonClass}>
          <Printer size={16} />
          Print or save as PDF
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={deleting}
          className={`${buttonClass} hover:text-danger`}
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>

      <h1 className="mt-6 text-2xl font-bold">{shown.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {note.subject ? `${note.subject} · ` : ""}
        {note.styleLabel} · {note.dateLabel}
      </p>

      <article className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <MathMarkdown lang={language}>{shown.content}</MathMarkdown>
      </article>

      <p className="no-print mt-4 text-center text-xs text-muted">
        AI can make mistakes. Check important points with your textbook or
        teacher.
      </p>
    </div>
  );
}