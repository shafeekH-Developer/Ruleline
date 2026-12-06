import { redirect } from "next/navigation";
import { ListChecks } from "lucide-react";
import QuizGenerator from "@/components/QuizGenerator";
import QuizList from "@/components/QuizList";
import { getCurrentUser } from "@/lib/currentUser";
import { listQuizzes } from "@/lib/quizzes";

export const metadata = { title: "Quiz" };

export default async function QuizPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const quizzes = await listQuizzes(user.id);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-quiz-soft text-quiz">
          <ListChecks size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Quiz</h1>
          <p className="text-sm text-muted">
            Test yourself on any chapter and see where you need practice.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <QuizGenerator />
      </div>

      <h2 className="mb-3 mt-10 font-semibold">Your quizzes</h2>
      <QuizList items={quizzes} />
    </div>
  );
}