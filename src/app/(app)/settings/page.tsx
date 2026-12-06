import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import SettingsForm from "@/components/SettingsForm";
import DeleteAccount from "@/components/DeleteAccount";
import { getCurrentUser } from "@/lib/currentUser";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user || !user.classLevel) redirect("/login");

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-primary">
          <Settings size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted">
            Your class, language and account.
          </p>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-semibold">Your account</h2>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex gap-2">
            <dt className="w-16 text-muted">Name</dt>
            <dd className="min-w-0 break-words font-medium">{user.name}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-16 text-muted">Email</dt>
            <dd className="min-w-0 break-all font-medium">{user.email}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6">
        <SettingsForm
          initialClass={user.classLevel}
          initialLanguage={user.language}
        />
      </section>

      <section className="mt-10 rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-semibold">Your data</h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          We only store your name, email, class and your saved lessons and
          doubts. You can delete any lesson from its list, or delete everything
          here.
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
}