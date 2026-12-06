"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { DeckItem } from "@/lib/decks";

export default function DeckList({ items }: { items: DeckItem[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
        No decks yet. Make your first one above.
      </p>
    );
  }

  async function remove(item: DeckItem) {
    if (!window.confirm("Delete this deck and its progress? This can't be undone."))
      return;
    setBusyId(item.id);
    try {
      await fetch(`/api/decks/${item.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-2 rounded-2xl border border-border bg-surface pr-2"
        >
          <Link
            href={`/flashcards/${item.id}`}
            className="min-w-0 flex-1 rounded-2xl px-4 py-3 hover:bg-surface-2"
          >
            <span className="block truncate font-medium">{item.title}</span>
            <span className="block truncate text-xs text-muted">
              {item.subject ? `${item.subject} · ` : ""}
              {item.total} cards · {item.confident} confident · {item.dateLabel}
            </span>
            <span className="mt-1 block text-xs font-semibold">
              {item.due > 0 ? `${item.due} due today` : "All caught up"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => remove(item)}
            disabled={busyId === item.id}
            aria-label={`Delete deck: ${item.title}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-danger disabled:opacity-50"
          >
            <Trash2 size={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}