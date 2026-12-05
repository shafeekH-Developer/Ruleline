"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2 } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { BRAND } from "@/lib/brand";
import { validatePassword, passwordStrength } from "@/lib/validatePassword";

type Mode = "login" | "register" | "verify" | "forgot" | "reset";

type ApiData = {
  error?: string;
  needsVerification?: boolean;
  email?: string;
  message?: string;
};

async function postJson(path: string, body: unknown) {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data: ApiData = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch {
    const data: ApiData = {
      error: "Can't reach the server. Check your internet and try again.",
    };
    return { ok: false, status: 0, data };
  }
}

const inputClass =
  "block w-full min-h-11 rounded-xl border border-border bg-surface px-3.5 text-base text-foreground placeholder:text-muted/70 focus:border-primary";

const BAR_COLORS = [
  "bg-danger",
  "bg-danger",
  "bg-doubt",
  "bg-primary",
  "bg-success",
];

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

function PasswordStrength({
  password,
  info,
}: {
  password: string;
  info: { email?: string; name?: string };
}) {
  if (!password) return null;
  const { score, label } = passwordStrength(password, info);
  const filled = Math.max(1, score);
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${
              i <= filled ? BAR_COLORS[score] : "bg-surface-2"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-sm text-muted">Password strength: {label}</p>
    </div>
  );
}

export default function AuthForm({
  initialMode = "login",
}: {
  initialMode?: "login" | "register";
}) {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // Counts down the "send a new code" wait, one second at a time.
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Switch screen, keeping the email but clearing everything sensitive.
  function go(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
    setCode("");
    setPassword("");
    setConfirm("");
    setShowPw(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setNotice("");

    if (mode === "register" || mode === "reset") {
      if (mode === "register" && !name.trim()) {
        setError("Please enter your name.");
        return;
      }
      const problem = validatePassword(password, { email, name });
      if (problem) {
        setError(problem);
        return;
      }
      if (password !== confirm) {
        setError("The two passwords don't match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const r = await postJson("/api/auth/login", { email, password });
        if (r.ok) {
          router.push("/dashboard");
          router.refresh();
          return;
        }
        if (r.data.needsVerification) {
          go("verify");
          setNotice("Please verify your email. We sent you a new code.");
          setCooldown(60);
          return;
        }
        setError(r.data.error ?? "Something went wrong. Please try again.");
      } else if (mode === "register") {
        const r = await postJson("/api/auth/register", {
          name: name.trim(),
          email,
          password,
        });
        if (r.ok) {
          go("verify");
          setNotice(`We sent a 6-digit code to ${email}.`);
          setCooldown(60);
          return;
        }
        setError(r.data.error ?? "Something went wrong. Please try again.");
      } else if (mode === "verify") {
        const r = await postJson("/api/auth/verify-email", { email, code });
        if (r.ok) {
          router.push("/dashboard");
          router.refresh();
          return;
        }
        setError(r.data.error ?? "Something went wrong. Please try again.");
      } else if (mode === "forgot") {
        const r = await postJson("/api/auth/forgot-password", { email });
        if (r.ok) {
          go("reset");
          setNotice(
            "If an account exists for that email, we've sent a 6-digit code."
          );
          setCooldown(60);
          return;
        }
        setError(r.data.error ?? "Something went wrong. Please try again.");
      } else {
        const r = await postJson("/api/auth/reset-password", {
          email,
          code,
          password,
        });
        if (r.ok) {
          go("login");
          setNotice("Password changed. Log in with your new password.");
          return;
        }
        setError(r.data.error ?? "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function resendCode() {
    if (cooldown > 0) return;
    setError("");
    const path =
      mode === "verify"
        ? "/api/auth/resend-verification"
        : "/api/auth/forgot-password";
    const r = await postJson(path, { email });
    if (r.ok) {
      setNotice("If that email is registered, a new code is on its way.");
      setCooldown(60);
    } else {
      setError(r.data.error ?? "Couldn't send a new code. Try again soon.");
    }
  }

  const titles: Record<Mode, { title: string; sub: string }> = {
    login: { title: "Welcome back", sub: "Log in to continue studying." },
    register: {
      title: "Create your account",
      sub: "Free for students from Class 8 to 12.",
    },
    verify: {
      title: "Check your email",
      sub: `Enter the 6-digit code we sent to ${email || "your email"}.`,
    },
    forgot: {
      title: "Forgot your password?",
      sub: "Enter your email and we'll send you a code.",
    },
    reset: {
      title: "Set a new password",
      sub: `Enter the code sent to ${email || "your email"} and choose a new password.`,
    },
  };

  const buttonText: Record<Mode, string> = {
    login: "Log in",
    register: "Create account",
    verify: "Verify email",
    forgot: "Send code",
    reset: "Change password",
  };

  const showEmail = mode === "login" || mode === "register" || mode === "forgot";
  const showPassword =
    mode === "login" || mode === "register" || mode === "reset";
  const needsConfirm = mode === "register" || mode === "reset";
  const showCode = mode === "verify" || mode === "reset";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6 sm:justify-center">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap size={22} />
          </span>
          <span className="text-lg font-bold">{BRAND.name}</span>
        </div>
        <ThemeToggle />
      </header>

      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <h1 className="text-2xl font-bold">{titles[mode].title}</h1>
        <p className="mt-1 text-muted">{titles[mode].sub}</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          {mode === "register" && (
            <Field id="name" label="Your name">
              <input
                id="name"
                type="text"
                autoComplete="name"
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
              />
            </Field>
          )}

          {showEmail && (
            <Field id="email" label="Email">
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                required
              />
            </Field>
          )}

          {showCode && (
            <Field id="code" label="6-digit code">
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className={`${inputClass} text-center text-xl font-semibold tracking-[0.4em]`}
                required
              />
            </Field>
          )}

          {showPassword && (
            <div>
              <Field
                id="password"
                label={mode === "reset" ? "New password" : "Password"}
              >
                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-16`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    aria-pressed={showPw}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-2 text-sm font-medium text-primary hover:bg-surface-2"
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>
              {needsConfirm && (
                <PasswordStrength password={password} info={{ email, name }} />
              )}
              {mode === "register" && !password && (
                <p className="mt-2 text-sm text-muted">
                  Use 8 or more characters with a mix of letters, numbers and
                  symbols.
                </p>
              )}
            </div>
          )}

          {needsConfirm && (
            <Field id="confirm" label="Confirm password">
              <input
                id="confirm"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                required
              />
            </Field>
          )}

          {mode === "login" && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => go("forgot")}
                className="rounded-lg px-1 py-1 text-sm font-medium text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-danger bg-danger/10 px-3.5 py-2.5 text-sm"
            >
              {error}
            </p>
          )}
          {notice && !error && (
            <p
              role="status"
              className="rounded-xl border border-success bg-success/10 px-3.5 py-2.5 text-sm"
            >
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {buttonText[mode]}
          </button>
        </form>

        <div className="mt-5 space-y-2 text-center text-sm">
          {(mode === "verify" || mode === "reset") && (
            <p>
              <button
                type="button"
                onClick={resendCode}
                disabled={cooldown > 0}
                className="rounded-lg px-1 py-1 font-medium text-primary hover:underline disabled:text-muted disabled:no-underline"
              >
                {cooldown > 0
                  ? `Send a new code in ${cooldown}s`
                  : "Send me a new code"}
              </button>
            </p>
          )}

          {mode === "login" && (
            <p className="text-muted">
              New here?{" "}
              <button
                type="button"
                onClick={() => go("register")}
                className="font-medium text-primary hover:underline"
              >
                Create an account
              </button>
            </p>
          )}
          {mode === "register" && (
            <p className="text-muted">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => go("login")}
                className="font-medium text-primary hover:underline"
              >
                Log in
              </button>
            </p>
          )}
          {(mode === "verify" || mode === "forgot" || mode === "reset") && (
            <p>
              <button
                type="button"
                onClick={() => go("login")}
                className="font-medium text-primary hover:underline"
              >
                Back to log in
              </button>
            </p>
          )}
        </div>
      </section>

      {mode === "register" && (
        <p className="mt-4 px-1 text-center text-xs text-muted">
          This is a student project. We only store your name, email and class,
          so please don&apos;t share any other personal details.
        </p>
      )}
    </main>
  );
}