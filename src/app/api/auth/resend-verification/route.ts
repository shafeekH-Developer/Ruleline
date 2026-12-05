import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Otp } from "@/models/Otp";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mail";

const SAME_ANSWER = {
  ok: true,
  message: "If that email needs verifying, we've sent a new code.",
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

  if (user && !user.emailVerified) {
    // One code per minute at most.
    const recent = await Otp.findOne({ email, purpose: "verify" }).select(
      "expiresAt"
    );
    const justSent =
      recent && recent.expiresAt.getTime() - Date.now() > 9 * 60 * 1000;

    if (!justSent) {
      try {
        const code = await createOtp(email, "verify");
        await sendOtpEmail(email, user.name, code, "verify");
      } catch {
        // Don't reveal failures.
      }
    }
  }

  return NextResponse.json(SAME_ANSWER);
}