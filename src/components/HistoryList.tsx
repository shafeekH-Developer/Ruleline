"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { HistoryItem } from "@/lib/conversations";

export default function HistoryList({
  items,
  basePath,
  heading,
  noun,
  activeId,
}: {
  items: HistoryItem[];
  basePath: string; // "/teacher" or "/doubts"
  heading: string;
  noun: string; // "lesson" or "doubt", used in labels
  activeId?: string;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (items.length === 0) return null;

  async function remove(item: HistoryItem) {
    if (!window.confirm(`Delete this ${noun}? This can't be undone.`)) return;
    setBusyId(item.id);
    try {
      await fetch(`/api/conversations/${item.id}`, { method: "DELETE" });
      if (item.id === activeId) router.push(basePath);
      else router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-label={heading}>
      <h2 className="font-semibold">{heading}</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2 rounded-2xl border border-border bg-surface pr-2"
          >
            <Link
              href={`${basePath}?c=${item.id}`}
              className="min-w-0 flex-1 rounded-2xl px-4 py-3 hover:bg-surface-2"
            >
              <span className="block truncate font-medium">{item.title}</span>
              <span className="block truncate text-xs text-muted">
                {item.subject ? `${item.subject} · ` : ""}
                {item.dateLabel} · {item.count} messages
              </span>
            </Link>
            <button
              type="button"
              onClick={() => remove(item)}
              disabled={busyId === item.id}
              aria-label={`Delete ${noun}: ${item.title}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-danger disabled:opacity-50"
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}