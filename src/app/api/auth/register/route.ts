import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/lib/password";
import { validatePassword } from "@/lib/validatePassword";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!name || name.length > 60) {
    return NextResponse.json(
      { error: "Please enter your name (up to 60 characters)." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  const passwordError = validatePassword(password, { email, name });
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  await connectDB();
  const passwordHash = await hashPassword(password);

  const existing = await User.findOne({ email });
  if (existing?.emailVerified) {
    return NextResponse.json(
      { error: "An account with this email already exists. Please log in." },
      { status: 409 }
    );
  }

  try {
    if (existing) {
      // Signed up before but never verified: let them start again.
      existing.name = name;
      existing.passwordHash = passwordHash;
      await existing.save();
    } else {
      await User.create({ name, email, passwordHash });
    }
  } catch (err: unknown) {
    // Two signups for the same email at the same moment.
    if ((err as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }
    throw err;
  }

  try {
    const code = await createOtp(email, "verify");
    await sendOtpEmail(email, name, code, "verify");
  } catch {
    return NextResponse.json(
      { error: "We couldn't send the verification email. Please try again." },
      { status: 502 }
    );
  }

  return NextResponse.json({ needsVerification: true, email }, { status: 201 });
}