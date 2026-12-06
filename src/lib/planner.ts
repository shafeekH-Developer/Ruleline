import { connectDB } from "@/lib/db";
import { StudyTask } from "@/models/StudyTask";

export type TaskItem = {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  minutes: number | null;
  done: boolean;
};

type TaskDoc = {
  _id: unknown;
  title: string;
  subject?: string;
  dueDate: string;
  minutes?: number;
  done: boolean;
};

export async function listTasks(userId: string): Promise<TaskItem[]> {
  await connectDB();
  const docs: TaskDoc[] = await StudyTask.find({ userId })
    .sort({ dueDate: 1, createdAt: 1 })
    .limit(200)
    .select("title subject dueDate minutes done")
    .lean();

  return docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    subject: d.subject ?? "",
    dueDate: d.dueDate,
    minutes: d.minutes ?? null,
    done: d.done,
  }));
}