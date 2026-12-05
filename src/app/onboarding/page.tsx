import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { getUserId } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { BRAND } from "@/lib/brand";
import ThemeToggle from "@/components/ThemeToggle";
import OnboardingForm from "@/components/OnboardingForm";

export const metadata = { title: "Set up your study space" };

export default async function OnboardingPage() {
  const id = await getUserId();
  if (!id) redirect("/login");

  await connectDB();
  const user = await User.findById(id);
  if (!user) redirect("/login");

  const firstName = String(user.name).split(" ")[0];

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
        <h1 className="text-2xl font-bold">Hi {firstName}! 👋</h1>
        <p className="mt-1 text-muted">
          Two quick questions so we can tailor everything to you.
        </p>
        <OnboardingForm
          initialClass={user.classLevel ?? null}
          initialLanguage={user.language ?? "en"}
        />
      </section>
    </main>
  );
}