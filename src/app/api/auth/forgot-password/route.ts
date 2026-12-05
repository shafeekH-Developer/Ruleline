import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Otp } from "@/models/Otp";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mail";

// Always the same answer, so nobody can use this form to find out
// which emails have an account.
const SAME_ANSWER = {
  ok: true,
  message: "If an account exists for that email, we've sent a reset code.",
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();

  if (!email) {
    return NextResponse.json(
      { error: "Please enter your email." },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findOne({ email });

  if (user && user.emailVerified) {
    // One code per minute at most (stops email spamming).
    const recent = await Otp.findOne({ email, purpose: "reset" }).select(
      "expiresAt"
    );
    const justSent =
      recent && recent.expiresAt.getTime() - Date.now() > 9 * 60 * 1000;

    if (!justSent) {
      try {
        const code = await createOtp(email, "reset");
        await sendOtpEmail(email, user.name, code, "reset");
      } catch {
        // Don't reveal failures either.
      }
    }
  }

  return NextResponse.json(SAME_ANSWER);
}