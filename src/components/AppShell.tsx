"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal, NotebookPen, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import LogoutButton from "@/components/LogoutButton";
import { BRAND } from "@/lib/brand";
import {
  ALL_NAV,
  EXTRA,
  HOME,
  LANGUAGE_NAMES,
  TOOLS,
  type NavItem,
} from "@/lib/nav";

type ShellUser = { name: string; classLevel: number; language: string };

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[2px_2px_0_var(--stamp)]">
        <NotebookPen size={22} />
      </span>
      <span className="font-display text-lg font-bold">{BRAND.name}</span>
    </Link>
  );
}

export default function AppShell({
  user,
  children,
}: {
  user: ShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const moreRef = useRef<HTMLDialogElement>(null);

  // Phone bottom bar: Home, AI Teacher, Doubt Solver, Quiz, then "More".
  const bottomItems: NavItem[] = [HOME, TOOLS[0], TOOLS[1], TOOLS[3]];
  const moreItems: NavItem[] = [TOOLS[2], TOOLS[4], TOOLS[5], ...EXTRA];
  const moreActive = moreItems.some((i) => isActive(pathname, i.href));

  const closeMore = () => moreRef.current?.close();

  return (
    <div className="min-h-dvh md:flex">
      {/* ---------- Sidebar (laptops) ---------- */}
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col border-r border-border bg-surface px-3.5 py-5 md:flex">
        <div className="px-2 pb-5">
          <Brand />
        </div>

        <nav aria-label="Main" className="flex-1 space-y-0.5 overflow-y-auto">
          {ALL_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <div key={item.href}>
                {/* a thin line between the study tools and Progress / Settings */}
                {item.href === EXTRA[0].href && (
                  <hr className="mx-2 my-2.5 border-border" />
                )}
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-2.5 text-[15px] transition ${
                    active
                      ? "bg-[var(--highlight-bg)] font-bold text-foreground"
                      : "font-semibold text-foreground hover:bg-surface-2"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${item.bg} ${item.text}`}
                  >
                    <item.Icon size={18} />
                  </span>
                  {item.label}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="mt-4 rounded-2xl border border-border bg-background p-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-display font-extrabold text-primary-foreground"
            >
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <p className="truncate whitespace-nowrap text-xs text-muted">
                Class {user.classLevel} ·{" "}
                {LANGUAGE_NAMES[user.language] ?? "English"}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* ---------- Main column ---------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (phones) */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
          <Brand />
          <ThemeToggle />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-28 md:px-10 md:py-9 md:pb-10">
          {children}
        </main>
      </div>

      {/* ---------- Bottom tab bar (phones) ---------- */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {bottomItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${
                active ? "text-foreground" : "text-muted"
              }`}
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition ${
                  active ? "bg-[var(--highlight-bg)]" : ""
                }`}
              >
                <item.Icon size={21} />
              </span>
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => moreRef.current?.showModal()}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${
            moreActive ? "text-foreground" : "text-muted"
          }`}
        >
          <span
            className={`flex h-8 w-14 items-center justify-center rounded-full transition ${
              moreActive ? "bg-[var(--highlight-bg)]" : ""
            }`}
          >
            <MoreHorizontal size={21} />
          </span>
          More
        </button>
      </nav>

      {/* ---------- "More" sheet (phones) ---------- */}
      <dialog
        ref={moreRef}
        aria-label="More"
        onClick={(e) => {
          if (e.target === moreRef.current) closeMore();
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-3xl border border-border bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-foreground backdrop:bg-black/50 md:hidden"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">More</h2>
          <button
            type="button"
            onClick={closeMore}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {moreItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMore}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border p-3 text-sm font-bold ${
                isActive(pathname, item.href)
                  ? "border-transparent bg-[var(--highlight-bg)]"
                  : "border-border"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.text}`}
              >
                <item.Icon size={20} />
              </span>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="text-xs text-muted">
              Class {user.classLevel} ·{" "}
              {LANGUAGE_NAMES[user.language] ?? "English"}
            </p>
          </div>
          <LogoutButton />
        </div>
      </dialog>
    </div>
  );
}