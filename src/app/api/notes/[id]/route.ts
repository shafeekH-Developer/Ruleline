import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { Note } from "@/models/Note";

const MAX_CONTENT = 30000;

export async function PATCH(
  req: Request,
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

  const body = await req.json().catch(() => null);
  const title =
    typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
  const content = typeof body?.content === "string" ? body.content.trim() : "";

  if (!title) {
    return NextResponse.json(
      { error: "The title can't be empty." },
      { status: 400 }
    );
  }
  if (!content) {
    return NextResponse.json(
      { error: "The note can't be empty." },
      { status: 400 }
    );
  }
  if (content.length > MAX_CONTENT) {
    return NextResponse.json(
      { error: `The note is too long. The limit is ${MAX_CONTENT} characters.` },
      { status: 400 }
    );
  }

  await connectDB();
  // The userId in the filter means a student can only edit their own notes.
  const updated = await Note.findOneAndUpdate(
    { _id: id, userId: user.id },
    { title, content },
    { returnDocument: "after" }
  );

  if (!updated) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, title, content });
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
  // The userId in the filter means a student can only delete their own notes.
  await Note.deleteOne({ _id: id, userId: user.id });

  return NextResponse.json({ ok: true });
}