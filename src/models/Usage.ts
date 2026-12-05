import { Schema, model, models } from "mongoose";

// One document per counter, for example "u:<userId>:d:2026-12-05".
const usageSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  // MongoDB deletes old counters automatically.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const Usage = models.Usage || model("Usage", usageSchema);