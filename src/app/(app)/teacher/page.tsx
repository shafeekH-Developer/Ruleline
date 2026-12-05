import { redirect } from "next/navigation";
import { Bot } from "lucide-react";
import TeacherClient from "@/components/TeacherClient";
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
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teacher-soft text-teacher">
          <Bot size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">AI Teacher</h1>
          <p className="text-sm text-muted">
            A step-by-step lesson with quick questions along the way.
          </p>
        </div>
      </div>

      <div className="mt-6">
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
    </div>
  );
}