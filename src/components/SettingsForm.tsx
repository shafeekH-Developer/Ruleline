"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

const CLASSES = [8, 9, 10, 11, 12];

const LANGUAGES = [
  { code: "en", label: "English", lang: "en" },
  { code: "ml", label: "മലയാളം", lang: "ml" },
  { code: "hi", label: "हिन्दी", lang: "hi" },
];

export default function SettingsForm({
  initialClass,
  initialLanguage,
}: {
  initialClass: number;
  initialLanguage: string;
}) {
  const router = useRouter();
  const [classLevel, setClassLevel] = useState(initialClass);
  const [language, setLanguage] = useState(initialLanguage);
  const [savedClass, setSavedClass] = useState(initialClass);
  const [savedLanguage, setSavedLanguage] = useState(initialLanguage);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const changed = classLevel !== savedClass || language !== savedLanguage;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!changed || saving) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classLevel, language }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Couldn't save. Please try again.");
        return;
      }
      setSavedClass(classLevel);
      setSavedLanguage(language);
      setMessage("Saved. New answers will use these settings.");
      router.refresh(); // updates the class shown in the menu
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-7">
      <fieldset>
        <legend className="mb-3 font-semibold">Your class</legend>
        <div className="grid grid-cols-5 gap-2">
          {CLASSES.map((c) => (
            <label
              key={c}
              className="flex min-h-14 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-lg font-semibold transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="classLevel"
                value={c}
                checked={classLevel === c}
                onChange={() => setClassLevel(c)}
                className="sr-only"
              />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-semibold">
          Language for AI explanations
        </legend>
        <div className="space-y-2">
          {LANGUAGES.map((l) => (
            <label
              key={l.code}
              className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-2 transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <span lang={l.lang} className="text-lg font-semibold">
                {l.label}
              </span>
              <input
                type="radio"
                name="language"
                value={l.code}
                checked={language === l.code}
                onChange={() => setLanguage(l.code)}
                className="h-5 w-5 accent-[var(--primary)]"
              />
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
        >
          {error}
        </p>
      )}
      {message && !error && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-success bg-success/10 px-3.5 py-2.5 text-sm"
        >
          <Check size={18} />
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={!changed || saving}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {saving && <Loader2 size={18} className="animate-spin" />}
        Save changes
      </button>
    </form>
  );
}