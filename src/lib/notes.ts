import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Note } from "@/models/Note";
import { styleLabel } from "@/lib/notesConfig";

export type NoteItem = {
  id: string;
  title: string;
  subject: string;
  styleLabel: string;
  dateLabel: string; // already formatted, so the server and browser always agree
};

export type FullNote = NoteItem & { style: string; content: string };

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

type NoteDoc = {
  _id: unknown;
  title: string;
  subject?: string;
  style: string;
  content?: string;
  updatedAt: Date;
};

function toItem(d: NoteDoc): NoteItem {
  return {
    id: String(d._id),
    title: d.title,
    subject: d.subject ?? "",
    styleLabel: styleLabel(d.style),
    dateLabel: dateFormat.format(new Date(d.updatedAt)),
  };
}

export async function listNotes(userId: string, limit = 50): Promise<NoteItem[]> {
  await connectDB();
  const docs: NoteDoc[] = await Note.find({ userId })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .select("title subject style updatedAt")
    .lean();
  return docs.map(toItem);
}

// One note, only if it belongs to this student.
export async function getNote(
  userId: string,
  id: string
): Promise<FullNote | null> {
  if (!mongoose.isValidObjectId(id)) return null;

  await connectDB();
  const doc: NoteDoc | null = await Note.findOne({ _id: id, userId }).lean();
  if (!doc) return null;

  return { ...toItem(doc), style: doc.style, content: doc.content ?? "" };
}