import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import ThemeToggle from "@/components/ThemeToggle";
import LogoutButton from "@/components/LogoutButton";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const id = await getUserId();
  if (!id) redirect("/login");

  await connectDB();
  const user = await User.findById(id);
  if (!user) redirect("/login");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Hi, {user.name}!</h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
      <p className="mt-3 text-muted">
        Login works. The real dashboard is coming soon.
      </p>
    </main>
  );
}