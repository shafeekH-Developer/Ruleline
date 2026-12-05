import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Conversation } from "@/models/Conversation";

export type Kind = "doubt" | "teacher";

export type StoredMessage = { role: "user" | "assistant"; content: string };

export type HistoryItem = {
  id: string;
  title: string;
  subject: string;
  dateLabel: string; // already formatted, so the server and browser always agree
  count: number;
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

// A student's most recent conversations, newest first.
export async function listConversations(
  userId: string,
  kind: Kind,
  limit = 10
): Promise<HistoryItem[]> {
  await connectDB();

  const docs = await Conversation.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), kind } },
    { $sort: { updatedAt: -1 } },
    { $limit: limit },
    {
      $project: {
        title: 1,
        subject: 1,
        updatedAt: 1,
        count: { $size: "$messages" },
      },
    },
  ]);

  return docs.map(
    (d: {
      _id: unknown;
      title: string;
      subject?: string;
      updatedAt: Date;
      count: number;
    }) => ({
      id: String(d._id),
      title: d.title,
      subject: d.subject ?? "",
      dateLabel: dateFormat.format(new Date(d.updatedAt)),
      count: d.count,
    })
  );
}

// One conversation with all its messages, only if it belongs to this student.
export async function getConversation(userId: string, id: string, kind: Kind) {
  if (!mongoose.isValidObjectId(id)) return null;

  await connectDB();
  const doc = await Conversation.findOne({ _id: id, userId, kind }).lean();
  if (!doc) return null;

  const messages = (doc.messages as StoredMessage[]).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  return {
    id: String(doc._id),
    title: String(doc.title),
    subject: doc.subject ? String(doc.subject) : "",
    messages,
  };
}