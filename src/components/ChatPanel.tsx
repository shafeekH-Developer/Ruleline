"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { Bot, Loader2, SendHorizontal } from "lucide-react";
import MathMarkdown from "@/components/MathMarkdown";

type Msg = { role: "user" | "assistant"; content: string };

type Props = {
  language: string; // en / ml / hi, used to set the text language of answers
  examples: string[];
  placeholder: string;
  emptyTitle: string;
  emptyText: string;
  accentText: string; // e.g. "text-doubt"
  accentBg: string; // e.g. "bg-doubt-soft"
};

const MAX_CHARS = 2000;

export default function ChatPanel({
  language,
  examples,
  placeholder,
  emptyTitle,
  emptyText,
  accentText,
  accentBg,
}: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Grow the text box as the student types (up to a limit).
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  // Keep the newest message in view.
  useEffect(() => {
    if (messages.length === 0 && !loading) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  // After 8 seconds, tell the student the answer is still coming.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const previous = messages;
    const next: Msg[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (typeof data.remaining === "number") setRemaining(data.remaining);

      if (!res.ok) {
        // Put the question back so nothing is lost.
        setMessages(previous);
        setInput(question);
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setMessages([...next, { role: "assistant", content: data.answer }]);
    } catch {
      setMessages(previous);
      setInput(question);
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter makes a new line.
    // isComposing: Malayalam and Hindi keyboards build letters in steps,
    // and Enter must not send while a letter is still being composed.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  }

  const empty = messages.length === 0 && !loading;

  return (
    <div className="flex flex-col">
      <div role="log" aria-live="polite" className="flex-1 space-y-4 pb-4">
        {empty && (
          <div className="mx-auto max-w-lg pt-6 text-center">
            <span
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${accentBg} ${accentText}`}
            >
              <Bot size={28} />
            </span>
            <h2 className="mt-4 text-xl font-bold">{emptyTitle}</h2>
            <p className="mt-1 text-muted">{emptyText}</p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setInput(example);
                    textareaRef.current?.focus();
                  }}
                  className="min-h-11 rounded-2xl border border-border bg-surface px-4 py-2 text-left text-sm transition hover:bg-surface-2"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div
              key={i}
              className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground"
            >
              {m.content}
            </div>
          ) : (
            <div key={i} className="flex items-start gap-3">
              <span
                aria-hidden
                className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentBg} ${accentText}`}
              >
                <Bot size={20} />
              </span>
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-border bg-surface px-4 py-3">
                <MathMarkdown lang={language}>{m.content}</MathMarkdown>
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentBg} ${accentText}`}
            >
              <Bot size={20} />
            </span>
            <div className="rounded-2xl rounded-tl-md border border-border bg-surface px-4 py-3">
              <div className="flex items-center gap-1.5" aria-label="Thinking">
                <span className="h-2 w-2 animate-pulse rounded-full bg-muted" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-muted [animation-delay:200ms]" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-muted [animation-delay:400ms]" />
              </div>
              {slow && (
                <p className="mt-2 text-sm text-muted">
                  Still working on it. This can take a little longer sometimes.
                </p>
              )}
            </div>
          </div>
        )}

        <div ref={bottomRef} className="scroll-mb-40" />
      </div>

      {/* Question box: stays just above the phone tab bar */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-4 border-t border-border bg-background px-4 pb-3 pt-3 md:bottom-0 md:mx-0 md:px-0">
        {error && (
          <p
            role="alert"
            className="mb-2 rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
          >
            {error}
          </p>
        )}

        <form onSubmit={onSubmit} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={MAX_CHARS}
            enterKeyHint="send"
            placeholder={placeholder}
            aria-label="Your question"
            className="block min-h-12 max-h-36 w-full resize-none rounded-2xl border border-border bg-surface px-4 py-3 text-base text-foreground placeholder:text-muted/70 focus:border-primary"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <SendHorizontal size={20} />
            )}
          </button>
        </form>

        <p className="mt-2 text-center text-xs text-muted">
          AI can make mistakes. Check important answers with your textbook or
          teacher.
          {remaining !== null && ` · ${remaining} questions left today`}
          {input.length > MAX_CHARS - 200 &&
            ` · ${MAX_CHARS - input.length} characters left`}
        </p>
      </div>
    </div>
  );
}