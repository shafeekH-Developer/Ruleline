import { Schema, model, models } from "mongoose";

export type OtpPurpose = "verify" | "reset";

const otpSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  purpose: { type: String, enum: ["verify", "reset"], required: true },
  codeHash: { type: String, required: true }, // never the code itself
  attempts: { type: Number, default: 0 },
  // MongoDB deletes the document automatically once this time passes.
  expiresAt: { type: Date, required: true, expires: 0 },
});

// One active code per email and purpose.
otpSchema.index({ email: 1, purpose: 1 }, { unique: true });

export const Otp = models.Otp || model("Otp", otpSchema);