"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const KEY = "ruleline-install-hint-dismissed";

export default function InstallApp() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    // The service worker only runs on the live site, not in `npm run dev`.
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    let dismissed = false;
    try {
      dismissed = localStorage.getItem(KEY) === "1";
    } catch {
      // storage can be blocked; the hint then simply shows again
    }
    const alreadyInstalled = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;
    if (dismissed || alreadyInstalled) return undefined;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
    };
    const onInstalled = () => setInstallEvent(null);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!installEvent) return null;

  const install = async () => {
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  const dismiss = () => {
    setInstallEvent(null);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 pr-2 sm:p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--highlight-bg)]">
        <Download size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Install Ruleline</p>
        <p className="text-sm text-muted">
          Open it from your home screen, like an app.
        </p>
      </div>
      <button
        type="button"
        onClick={install}
        className="btn-stamp !min-h-11 shrink-0 px-4 text-sm"
      >
        Install
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Not now"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface-2"
      >
        <X size={18} />
      </button>
    </div>
  );
}