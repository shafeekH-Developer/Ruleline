import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/currentUser";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // New students choose their class and language first.
  if (!user.classLevel) redirect("/onboarding");

  return (
    <AppShell
      user={{
        name: user.name,
        classLevel: user.classLevel,
        language: user.language,
      }}
    >
      {children}
    </AppShell>
  );
}