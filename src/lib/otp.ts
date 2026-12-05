import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { Otp, type OtpPurpose } from "@/models/Otp";

const OTP_MINUTES = 10;
const MAX_ATTEMPTS = 5;

function hashCode(email: string, purpose: OtpPurpose, code: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing. Add it to .env.local");
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${purpose}:${code}`)
    .digest("hex");
}

// Creates a fresh 6-digit code (replacing any older one) and returns it
// so it can be emailed. Only the hash is stored.
export async function createOtp(
  email: string,
  purpose: OtpPurpose
): Promise<string> {
  await connectDB();
  const code = crypto.randomInt(100000, 1000000).toString();

  await Otp.findOneAndUpdate(
    { email, purpose },
    {
      codeHash: hashCode(email, purpose, code),
      attempts: 0,
      expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
    },
    { upsert: true }
  );

  return code;
}

// True only if the code is right, not expired and not guessed too often.
// A correct code is used up immediately.
export async function checkOtp(
  email: string,
  purpose: OtpPurpose,
  code: string
): Promise<boolean> {
  await connectDB();
  const otp = await Otp.findOne({ email, purpose });
  if (!otp) return false;

  if (otp.expiresAt.getTime() < Date.now() || otp.attempts >= MAX_ATTEMPTS) {
    await otp.deleteOne();
    return false;
  }

  const expected = Buffer.from(otp.codeHash);
  const given = Buffer.from(hashCode(email, purpose, code));
  const ok =
    expected.length === given.length && crypto.timingSafeEqual(expected, given);

  if (!ok) {
    await Otp.updateOne({ _id: otp._id }, { $inc: { attempts: 1 } });
    return false;
  }

  await otp.deleteOne();
  return true;
}