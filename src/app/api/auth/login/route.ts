import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { verifyPassword, burnPasswordCheck } from "@/lib/password";
import {
  isLocked,
  shouldLock,
  newLockUntil,
  lockMessage,
} from "@/lib/lockout";
import { signToken, setAuthCookie } from "@/lib/auth";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mail";

// Same message for "no such email" and "wrong password",
// so nobody can use the login form to find out who has an account.
const BAD_LOGIN = "Incorrect email or password.";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!email || !password) {
    return NextResponse.json(
      { error: "Please enter your email and password." },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findOne({ email });

  if (!user) {
    // Do the same slow work anyway, so timing doesn't reveal the email is unknown.
    await burnPasswordCheck(password);
    return NextResponse.json({ error: BAD_LOGIN }, { status: 401 });
  }

  if (isLocked(user.lockUntil)) {
    return NextResponse.json(
      { error: lockMessage(user.lockUntil) },
      { status: 429 }
    );
  }

  const ok = await verifyPassword(user.passwordHash, password);

  if (!ok) {
    // Atomic increment, so two quick wrong guesses can't both slip through.
    const updated = await User.findByIdAndUpdate(
      user._id,
      { $inc: { failedLogins: 1 } },
      { returnDocument: "after" }
    );

    if (updated && shouldLock(updated.failedLogins ?? 0)) {
      const lockUntil = newLockUntil();
      await User.findByIdAndUpdate(user._id, {
        $set: { lockUntil, failedLogins: 0 },
      });
      return NextResponse.json(
        { error: lockMessage(lockUntil) },
        { status: 429 }
      );
    }

    return NextResponse.json({ error: BAD_LOGIN }, { status: 401 });
  }

  // Correct password: clear any failed-attempt history.
  if ((user.failedLogins ?? 0) > 0 || user.lockUntil) {
    await User.findByIdAndUpdate(user._id, {
      $set: { failedLogins: 0 },
      $unset: { lockUntil: "" },
    });
  }

  // Email not verified yet: send a fresh code and ask for it.
  if (!user.emailVerified) {
    try {
      const code = await createOtp(email, "verify");
      await sendOtpEmail(email, user.name, code, "verify");
    } catch {
      // The verify screen also lets them request a new code.
    }
    return NextResponse.json(
      { error: "Please verify your email first.", needsVerification: true, email },
      { status: 403 }
    );
  }

  await setAuthCookie(signToken(user._id.toString(), user.tokenVersion ?? 0));

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      classLevel: user.classLevel ?? null,
      language: user.language ?? "en",
    },
  });
}