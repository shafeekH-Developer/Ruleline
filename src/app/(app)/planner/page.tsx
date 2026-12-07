import { redirect } from "next/navigation";
import StudyPlanner from "@/components/StudyPlanner";
import PageHeader from "@/components/PageHeader";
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
      <PageHeader
        href="/planner"
        description="Plan what to study and tick it off when it's done."
      />

      <StudyPlanner tasks={tasks} today={todayIst()} />
    </div>
  );
}