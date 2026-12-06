import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import QuizPlayer from "@/components/QuizPlayer";
import { getCurrentUser } from "@/lib/currentUser";
import { getQuizForPlay } from "@/lib/quizzes";

export const metadata = { title: "Quiz" };

export default async function QuizTakePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const quiz = await getQuizForPlay(user.id, id);
  if (!quiz) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/quiz"
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2"
      >
        <ArrowLeft size={16} />
        All quizzes
      </Link>

      <h1 className="mt-6 text-2xl font-bold">{quiz.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {quiz.subject ? `${quiz.subject} · ` : ""}
        {quiz.difficultyLabel} · {quiz.questionCount} questions
        {quiz.best !== null
          ? ` · Best score ${quiz.best} / ${quiz.questionCount}`
          : ""}
      </p>

      <div className="mt-6">
        <QuizPlayer quiz={quiz} language={user.language} />
      </div>
    </div>
  );
}