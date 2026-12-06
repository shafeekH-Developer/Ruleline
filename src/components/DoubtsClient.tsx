"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import ChatPanel from "@/components/ChatPanel";
import HistoryList from "@/components/HistoryList";
import type { HistoryItem } from "@/lib/conversations";

type Saved = {
  id: string;
  messages: { role: "user" | "assistant"; content: string }[];
};

export default function DoubtsClient({
  language,
  saved,
  recent,
  examples,
}: {
  language: string;
  saved: Saved | null; // a saved doubt opened from the list
  recent: HistoryItem[];
  examples: string[];
}) {
  const router = useRouter();
  const [chatKey, setChatKey] = useState(0);

  function newQuestion() {
    setChatKey((k) => k + 1); // starts a fresh, empty chat
    router.push("/doubts");
  }

  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={newQuestion}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium hover:bg-surface-2"
        >
          <Plus size={16} />
          New question
        </button>
      </div>

      {recent.length > 0 && (
        <details className="mt-3 rounded-2xl border border-border bg-surface px-4 py-3">
          <summary className="min-h-6 cursor-pointer text-sm font-medium">
            Show recent doubts
          </summary>
          <div className="mt-4">
            <HistoryList
              items={recent}
              basePath="/doubts"
              heading="Your latest doubts"
              noun="doubt"
              activeId={saved?.id}
            />
          </div>
        </details>
      )}

      <div className="mt-4">
        <ChatPanel
          key={saved?.id ?? `new-${chatKey}`}
          mode="doubt"
          language={language}
          conversationId={saved?.id}
          initialMessages={saved?.messages}
          basePath="/doubts"
          examples={examples}
          placeholder="Type your doubt here…"
          emptyTitle="What are you stuck on?"
          emptyText="Type a question from any subject, or pick one below."
          accentText="text-doubt"
          accentBg="bg-doubt-soft"
        />
      </div>
    </div>
  );
}