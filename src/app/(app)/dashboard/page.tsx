import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";
import { LANGUAGE_NAMES, TOOLS } from "@/lib/nav";

export const metadata = { title: "Home" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const firstName = user.name.split(" ")[0];

  return (
    <div>
      <h1 className="text-2xl font-bold sm:text-3xl">Hi, {firstName}! 👋</h1>
      <p className="mt-1 text-muted">
        Class {user.classLevel} · Explanations in{" "}
        {LANGUAGE_NAMES[user.language] ?? "English"}
      </p>

      <h2 className="mt-8 text-lg font-semibold">What do you want to do?</h2>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-4 transition hover:border-primary"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tool.bg} ${tool.text}`}
            >
              <tool.Icon size={24} />
            </span>
            <span>
              <span className="block font-semibold">{tool.label}</span>
              <span className="mt-0.5 block text-sm text-muted">
                {tool.description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}