"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const CLASSES = [8, 9, 10, 11, 12];

const LANGUAGES = [
  { code: "en", label: "English", sample: "Explain in English", lang: "en" },
  { code: "ml", label: "മലയാളം", sample: "മലയാളത്തിൽ വിശദീകരിക്കുക", lang: "ml" },
  { code: "hi", label: "हिन्दी", sample: "हिन्दी में समझाएं", lang: "hi" },
];

export default function OnboardingForm({
  initialClass,
  initialLanguage,
}: {
  initialClass: number | null;
  initialLanguage: string;
}) {
  const router = useRouter();
  const [classLevel, setClassLevel] = useState<number | null>(initialClass);
  const [language, setLanguage] = useState(initialLanguage);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!classLevel || saving) return;
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classLevel, language }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Couldn't save. Please try again.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Can't reach the server. Check your internet and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-6 space-y-7">
      <fieldset>
        <legend className="mb-3 font-semibold">Which class are you in?</legend>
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
        <legend className="mb-1 font-semibold">
          Which language should the AI explain in?
        </legend>
        <p className="mb-3 text-sm text-muted">
          You can change this any time.
        </p>
        <div className="space-y-2">
          {LANGUAGES.map((l) => (
            <label
              key={l.code}
              className="flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 transition hover:bg-surface-2 has-checked:border-primary has-checked:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <span>
                <span lang={l.lang} className="block text-lg font-semibold">
                  {l.label}
                </span>
                <span lang={l.lang} className="block text-sm text-muted">
                  {l.sample}
                </span>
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

      <button
        type="submit"
        disabled={!classLevel || saving}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        {saving && <Loader2 size={18} className="animate-spin" />}
        {classLevel ? "Start studying" : "Choose your class to continue"}
      </button>
    </form>
  );
}