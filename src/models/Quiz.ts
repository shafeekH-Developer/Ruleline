import { Schema, model, models } from "mongoose";

const questionSchema = new Schema(
  {
    question: { type: String, required: true, maxlength: 600 },
    options: { type: [String], required: true },
    answerIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, maxlength: 600 },
    concept: { type: String, maxlength: 80 },
  },
  { _id: false }
);

const attemptSchema = new Schema(
  {
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    missed: { type: [String], default: [] }, // concepts the student got wrong
    takenAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const quizSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subject: { type: String, trim: true, maxlength: 60 },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    questionCount: { type: Number, required: true },
    questions: { type: [questionSchema], required: true },
    attempts: { type: [attemptSchema], default: [] }, // newest 20 kept
  },
  { timestamps: true }
);

quizSchema.index({ userId: 1, createdAt: -1 });

export const Quiz = models.Quiz || model("Quiz", quizSchema);