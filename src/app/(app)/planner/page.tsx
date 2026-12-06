import { redirect } from "next/navigation";
import { CalendarDays } from "lucide-react";
import StudyPlanner from "@/components/StudyPlanner";
import { getCurrentUser } from "@/lib/currentUser";
import { listTasks } from "@/lib/planner";
import { todayIst } from "@/lib/plannerDates";

export const metadata = { title: "Study Planner" };

export default async function PlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const tasks = await listTasks(user.id);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-planner-soft text-planner">
          <CalendarDays size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Study Planner</h1>
          <p className="text-sm text-muted">
            Plan what to study and tick it off when it&apos;s done.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <StudyPlanner tasks={tasks} today={todayIst()} />
      </div>
    </div>
  );
}