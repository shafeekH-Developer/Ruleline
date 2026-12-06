"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Printer, Trash2 } from "lucide-react";
import MathMarkdown from "@/components/MathMarkdown";
import type { FullNote } from "@/lib/notes";
import "./print.css";

export default function NoteView({
  note,
  language,
}: {
  note: FullNote;
  language: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(note.content);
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

  const buttonClass =
    "inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2 disabled:opacity-50";

  return (
    <div>
      <div className="no-print flex flex-wrap items-center gap-2">
        <Link href="/notes" className={buttonClass}>
          <ArrowLeft size={16} />
          All notes
        </Link>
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

      <h1 className="mt-6 text-2xl font-bold">{note.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {note.subject ? `${note.subject} · ` : ""}
        {note.styleLabel} · {note.dateLabel}
      </p>

      <article className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <MathMarkdown lang={language}>{note.content}</MathMarkdown>
      </article>

      <p className="no-print mt-4 text-center text-xs text-muted">
        AI can make mistakes. Check important points with your textbook or
        teacher.
      </p>
    </div>
  );
}