import { Schema, model, models } from "mongoose";

const noteSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subject: { type: String, trim: true, maxlength: 60 },
    style: {
      type: String,
      enum: ["summary", "detailed", "formulas", "exam"],
      required: true,
    },
    content: { type: String, required: true, maxlength: 30000 },
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, updatedAt: -1 });

export const Note = models.Note || model("Note", noteSchema);