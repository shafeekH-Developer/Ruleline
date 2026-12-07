import { redirect } from "next/navigation";
import TeacherClient from "@/components/TeacherClient";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";
import { getConversation, listConversations } from "@/lib/conversations";

export const metadata = { title: "AI Teacher" };

export default async function TeacherPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { c } = await searchParams;
  const [saved, recent] = await Promise.all([
    c ? getConversation(user.id, c, "teacher") : Promise.resolve(null),
    listConversations(user.id, "teacher"),
  ]);

  return (
    <div>
      <PageHeader
        href="/teacher"
        description="A step-by-step lesson with quick questions along the way."
      />

      <TeacherClient
        key={saved?.id ?? "new"}
        language={user.language}
        recent={recent}
        lesson={
          saved
            ? {
                id: saved.id,
                subject: saved.subject,
                topic: saved.title,
                messages: saved.messages,
              }
            : null
        }
      />
    </div>
  );
}