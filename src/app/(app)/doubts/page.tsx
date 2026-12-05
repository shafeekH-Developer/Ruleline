import { redirect } from "next/navigation";
import { HelpCircle } from "lucide-react";
import ChatPanel from "@/components/ChatPanel";
import { getCurrentUser } from "@/lib/currentUser";

export const metadata = { title: "Doubt Solver" };

const EXAMPLES = [
  "Why do we see lightning before we hear thunder?",
  "How do I solve x² − 5x + 6 = 0?",
  "What is the difference between a mixture and a compound?",
  "Explain the causes of the French Revolution in simple words.",
];

export default async function DoubtsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-doubt-soft text-doubt">
          <HelpCircle size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Doubt Solver</h1>
          <p className="text-sm text-muted">
            Ask any school question and get a clear, step-by-step answer.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <ChatPanel
          language={user.language}
          examples={EXAMPLES}
          placeholder="Type your doubt here…"
          emptyTitle="What are you stuck on?"
          emptyText="Type a question from any subject, or pick one below."
          accentText="text-doubt"
          accentBg="bg-doubt-soft"
        />
      </div>
    </div>
  );
}