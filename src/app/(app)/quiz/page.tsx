import { redirect } from "next/navigation";
import QuizGenerator from "@/components/QuizGenerator";
import QuizList from "@/components/QuizList";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";
import { listQuizzes } from "@/lib/quizzes";

export const metadata = { title: "Quiz" };

export default async function QuizPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const quizzes = await listQuizzes(user.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        href="/quiz"
        description="Test yourself on any chapter and see where you need practice."
      />

      <QuizGenerator />

      <h2 className="mb-3 mt-10 text-xl font-extrabold">Your quizzes</h2>
      <QuizList items={quizzes} />
    </div>
  );
}