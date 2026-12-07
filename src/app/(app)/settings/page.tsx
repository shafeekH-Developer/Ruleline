import { redirect } from "next/navigation";
import SettingsForm from "@/components/SettingsForm";
import DeleteAccount from "@/components/DeleteAccount";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user || !user.classLevel) redirect("/login");

  return (
    <div className="max-w-xl">
      <PageHeader
        href="/settings"
        description="Your class, language and account."
      />

      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-extrabold">Your account</h2>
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
        <h2 className="text-lg font-extrabold">Your data</h2>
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