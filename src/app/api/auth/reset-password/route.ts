import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { checkOtp } from "@/lib/otp";
import { hashPassword } from "@/lib/password";
import { validatePassword } from "@/lib/validatePassword";
import { sendPasswordChangedEmail } from "@/lib/mail";

const INVALID = "That code is wrong or has expired. Please try again.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").trim();
  const password = String(body?.password ?? "");

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  // Check the password rules first, so a weak password doesn't use up the code.
  const passwordError = validatePassword(password, { email, name: user.name });
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  const ok = await checkOtp(email, "reset", code);
  if (!ok) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);

  await User.findByIdAndUpdate(user._id, {
    $set: { passwordHash, failedLogins: 0 },
    $unset: { lockUntil: "" },
    // Ends every session that was logged in with the old password.
    $inc: { tokenVersion: 1 },
  });

  try {
    await sendPasswordChangedEmail(email, user.name);
  } catch {
    // The password is already changed; a failed notice shouldn't undo that.
  }

  return NextResponse.json({ ok: true });
}