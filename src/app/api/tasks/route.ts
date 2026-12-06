import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { isValidDueDate, todayIst } from "@/lib/plannerDates";
import { StudyTask } from "@/models/StudyTask";

const MAX_TASKS = 200; // per student

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const title = clean(body?.title, 120);
  const subject = clean(body?.subject, 60) || "Other";
  const dueDate = body?.dueDate;

  let minutes: number | undefined;
  if (body?.minutes !== undefined && body?.minutes !== null && body?.minutes !== "") {
    const m = Number(body.minutes);
    if (!Number.isInteger(m) || m < 5 || m > 600) {
      return NextResponse.json(
        { error: "Minutes must be between 5 and 600." },
        { status: 400 }
      );
    }
    minutes = m;
  }

  if (!title) {
    return NextResponse.json(
      { error: "Please type what you want to study." },
      { status: 400 }
    );
  }
  if (!isValidDueDate(dueDate, todayIst())) {
    return NextResponse.json(
      { error: "Please choose a valid date." },
      { status: 400 }
    );
  }

  await connectDB();
  const count = await StudyTask.countDocuments({ userId: user.id });
  if (count >= MAX_TASKS) {
    return NextResponse.json(
      {
        error: `You have ${MAX_TASKS} tasks. Clear the finished ones to add more.`,
      },
      { status: 400 }
    );
  }

  const task = await StudyTask.create({
    userId: user.id,
    title,
    subject,
    dueDate,
    ...(minutes ? { minutes } : {}),
  });

  return NextResponse.json({ id: task._id.toString() });
}

// Remove every finished task.
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  await connectDB();
  const result = await StudyTask.deleteMany({ userId: user.id, done: true });
  return NextResponse.json({ removed: result.deletedCount });
}