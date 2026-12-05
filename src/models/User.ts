import { Schema, model, models, type InferSchemaType } from "mongoose";

export const CLASS_LEVELS = [8, 9, 10, 11, 12] as const;
export const LANGUAGES = ["en", "ml", "hi"] as const; // English, Malayalam, Hindi

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },

    // Email must be verified with an OTP before the first login.
    emailVerified: { type: Boolean, default: false },

    // Login lockout (5 wrong passwords -> locked for 15 minutes).
    failedLogins: { type: Number, default: 0 },
    lockUntil: { type: Date },

    // Bumped when the password changes, which ends all old sessions.
    tokenVersion: { type: Number, default: 0 },

    // Chosen in onboarding, so optional at signup.
    classLevel: { type: Number, enum: CLASS_LEVELS },
    language: { type: String, enum: LANGUAGES, default: "en" },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;

// `models.User ||` avoids "model already compiled" errors in development.
export const User = models.User || model("User", userSchema);