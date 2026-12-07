import { redirect } from "next/navigation";
import DoubtsClient from "@/components/DoubtsClient";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";
import { getConversation, listConversations } from "@/lib/conversations";

export const metadata = { title: "Doubt Solver" };

const EXAMPLES = [
  "Why do we see lightning before we hear thunder?",
  "How do I solve x² − 5x + 6 = 0?",
  "What is the difference between a mixture and a compound?",
  "Explain the causes of the French Revolution in simple words.",
];

export default async function DoubtsPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { c } = await searchParams;
  const [saved, recent] = await Promise.all([
    c ? getConversation(user.id, c, "doubt") : Promise.resolve(null),
    listConversations(user.id, "doubt"),
  ]);

  return (
    <div>
      <PageHeader
        href="/doubts"
        description="Ask any school question and get a clear, step-by-step answer."
      />

      <DoubtsClient
        language={user.language}
        saved={saved ? { id: saved.id, messages: saved.messages } : null}
        recent={recent}
        examples={EXAMPLES}
      />
    </div>
  );
}