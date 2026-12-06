import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/currentUser";
import { isRating, nextDue } from "@/lib/srs";
import { Deck } from "@/models/Deck";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const cardId = body?.cardId;
  const rating = body?.rating;

  if (
    !mongoose.isValidObjectId(id) ||
    typeof cardId !== "string" ||
    !mongoose.isValidObjectId(cardId) ||
    !isRating(rating)
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  await connectDB();
  const now = new Date();
  const result = await Deck.updateOne(
    { _id: id, userId: user.id, "cards._id": cardId },
    {
      $set: {
        "cards.$.status": rating,
        "cards.$.dueAt": nextDue(rating, now),
        "cards.$.lastReviewedAt": now,
      },
      $inc: { "cards.$.reviews": 1 },
    }
  );

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}