import { Schema, model, models } from "mongoose";

const studyTaskSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subject: { type: String, trim: true, maxlength: 60 },
    dueDate: {
      type: String, // "YYYY-MM-DD" in India time
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    minutes: { type: Number, min: 5, max: 600 },
    done: { type: Boolean, default: false },
    doneAt: { type: Date },
  },
  { timestamps: true }
);

studyTaskSchema.index({ userId: 1, dueDate: 1 });

export const StudyTask = models.StudyTask || model("StudyTask", studyTaskSchema);