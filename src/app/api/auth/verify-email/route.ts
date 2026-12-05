import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { checkOtp } from "@/lib/otp";
import { signToken, setAuthCookie } from "@/lib/auth";

const INVALID = "That code is wrong or has expired. Please try again.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  const ok = await checkOtp(email, "verify", code);
  if (!ok) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  user.emailVerified = true;
  await user.save();

  // Verified: log them in straight away.
  await setAuthCookie(signToken(user._id.toString(), user.tokenVersion ?? 0));

  return NextResponse.json({
    user: { id: user._id.toString(), name: user.name, email: user.email },
  });
}