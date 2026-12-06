import { Schema, model, models } from "mongoose";

const cardSchema = new Schema({
  front: { type: String, required: true, maxlength: 300 },
  back: { type: String, required: true, maxlength: 600 },
  status: {
    type: String,
    enum: ["new", "learning", "confident"],
    default: "new",
  },
  dueAt: { type: Date, default: Date.now }, // new cards are due straight away
  reviews: { type: Number, default: 0 },
  lastReviewedAt: { type: Date },
});

const deckSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subject: { type: String, trim: true, maxlength: 60 },
    cards: { type: [cardSchema], default: [] },
  },
  { timestamps: true }
);

deckSchema.index({ userId: 1, createdAt: -1 });

export const Deck = models.Deck || model("Deck", deckSchema);