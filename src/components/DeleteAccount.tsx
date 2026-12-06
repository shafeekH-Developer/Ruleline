"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";

export default function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Couldn't delete the account. Try again.");
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-danger px-4 font-medium transition hover:bg-danger/10"
      >
        <Trash2 size={18} />
        Delete my account
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm">
        Type your password to confirm. Your account, lessons and saved doubts
        will be deleted for good.
      </p>
      <input
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        aria-label="Your password"
        className="block min-h-12 w-full max-w-sm rounded-xl border border-border bg-surface px-4 text-base text-foreground focus:border-danger"
      />
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
        >
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy || !password}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-danger px-4 font-semibold text-background transition hover:opacity-90 disabled:opacity-50"
        >
          {busy && <Loader2 size={18} className="animate-spin" />}
          Yes, delete everything
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setPassword("");
            setError("");
          }}
          className="min-h-11 rounded-xl border border-border px-4 font-medium hover:bg-surface-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}