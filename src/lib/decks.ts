import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Deck } from "@/models/Deck";

export type DeckItem = {
  id: string;
  title: string;
  subject: string;
  total: number;
  due: number;
  confident: number;
  dateLabel: string;
};

export type StudyCard = { id: string; front: string; back: string };

export type StudyDeck = {
  id: string;
  title: string;
  subject: string;
  total: number;
  due: number;
  confident: number;
  nextDueLabel: string | null; // when the next card comes back, if none is due
  dueCards: StudyCard[];
  allCards: StudyCard[];
};

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

type CardDoc = {
  _id: unknown;
  front: string;
  back: string;
  status: string;
  dueAt: Date;
};

type DeckDoc = {
  _id: unknown;
  title: string;
  subject?: string;
  cards?: CardDoc[];
  createdAt: Date;
};

export async function listDecks(userId: string, limit = 50): Promise<DeckItem[]> {
  await connectDB();
  const docs: DeckDoc[] = await Deck.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("title subject cards.status cards.dueAt createdAt")
    .lean();

  const now = new Date();
  return docs.map((d) => {
    const cards = d.cards ?? [];
    return {
      id: String(d._id),
      title: d.title,
      subject: d.subject ?? "",
      total: cards.length,
      due: cards.filter((c) => new Date(c.dueAt) <= now).length,
      confident: cards.filter((c) => c.status === "confident").length,
      dateLabel: dateFormat.format(new Date(d.createdAt)),
    };
  });
}

// One deck for studying, only if it belongs to this student.
export async function getStudyDeck(
  userId: string,
  id: string
): Promise<StudyDeck | null> {
  if (!mongoose.isValidObjectId(id)) return null;

  await connectDB();
  const doc: DeckDoc | null = await Deck.findOne({ _id: id, userId }).lean();
  if (!doc) return null;

  const now = new Date();
  const cards = doc.cards ?? [];
  const toStudy = (c: CardDoc): StudyCard => ({
    id: String(c._id),
    front: c.front,
    back: c.back,
  });

  const due = cards.filter((c) => new Date(c.dueAt) <= now);
  const upcoming = cards
    .filter((c) => new Date(c.dueAt) > now)
    .map((c) => new Date(c.dueAt).getTime());

  return {
    id: String(doc._id),
    title: doc.title,
    subject: doc.subject ?? "",
    total: cards.length,
    due: due.length,
    confident: cards.filter((c) => c.status === "confident").length,
    nextDueLabel: upcoming.length
      ? dateFormat.format(new Date(Math.min(...upcoming)))
      : null,
    dueCards: due.map(toStudy),
    allCards: cards.map(toStudy),
  };
}