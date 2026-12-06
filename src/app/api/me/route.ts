import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User, CLASS_LEVELS, LANGUAGES } from "@/models/User";
import { Conversation } from "@/models/Conversation";
import { Note } from "@/models/Note";
import { Quiz } from "@/models/Quiz";
import { Deck } from "@/models/Deck";
import { StudyTask } from "@/models/StudyTask";
import { Usage } from "@/models/Usage";
import { Otp } from "@/models/Otp";
import { clearAuthCookie, getUserId } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import {
  isLocked,
  lockMessage,
  newLockUntil,
  shouldLock,
} from "@/lib/lockout";

function publicUser(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  classLevel?: number | null;
  language?: string | null;
}) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    classLevel: user.classLevel ?? null,
    language: user.language ?? "en",
  };
}

// Who is logged in right now?
export async function GET() {
  const id = await getUserId();
  if (!id) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  return NextResponse.json({ user: publicUser(user) });
}

// Save the student's class (8-12) and explanation language (en / ml / hi).
export async function PATCH(req: Request) {
  const id = await getUserId();
  if (!id) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const updates: Record<string, unknown> = {};

  if (body?.classLevel !== undefined) {
    const classLevel = Number(body.classLevel);
    if (!(CLASS_LEVELS as readonly number[]).includes(classLevel)) {
      return NextResponse.json(
        { error: "Class must be between 8 and 12." },
        { status: 400 }
      );
    }
    updates.classLevel = classLevel;
  }

  if (body?.language !== undefined) {
    if (!(LANGUAGES as readonly string[]).includes(body.language)) {
      return NextResponse.json(
        { error: "Language must be English, Malayalam or Hindi." },
        { status: 400 }
      );
    }
    updates.language = body.language;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  await connectDB();
  const user = await User.findByIdAndUpdate(
    id,
    { $set: updates },
    { returnDocument: "after" }
  );
  if (!user) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  return NextResponse.json({ user: publicUser(user) });
}

// Permanently delete the account and everything saved with it.
// The password is required, so a phone left logged in can't be used to do this.
export async function DELETE(req: Request) {
  const id = await getUserId();
  if (!id) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const password = String(body?.password ?? "");
  if (!password) {
    return NextResponse.json(
      { error: "Please enter your password to confirm." },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  if (isLocked(user.lockUntil)) {
    return NextResponse.json(
      { error: lockMessage(user.lockUntil) },
      { status: 429 }
    );
  }

  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok) {
    // Wrong passwords here count toward the same lockout as logging in.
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
    return NextResponse.json(
      { error: "That password is not correct." },
      { status: 403 }
    );
  }

  // Everything this student saved goes with the account.
  await Promise.all([
    Conversation.deleteMany({ userId: user._id }),
    Note.deleteMany({ userId: user._id }),
    Quiz.deleteMany({ userId: user._id }),
    Deck.deleteMany({ userId: user._id }),
    StudyTask.deleteMany({ userId: user._id }),
    Usage.deleteMany({ key: { $regex: `^u:${id}:` } }),
    Otp.deleteMany({ email: user.email }),
  ]);
  await User.deleteOne({ _id: user._id });
  await clearAuthCookie();

  return NextResponse.json({ ok: true });
}