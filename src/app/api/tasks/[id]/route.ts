import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { StudyTask } from "@/models/StudyTask";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!mongoose.isValidObjectId(id) || typeof body?.done !== "boolean") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  // The userId in the filter means a student can only change their own tasks.
  const result = await StudyTask.updateOne(
    { _id: id, userId: user.id },
    { done: body.done, doneAt: body.done ? new Date() : null }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  await connectDB();
  await StudyTask.deleteOne({ _id: id, userId: user.id });

  return NextResponse.json({ ok: true });
}