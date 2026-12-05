import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User, CLASS_LEVELS, LANGUAGES } from "@/models/User";
import { getUserId } from "@/lib/auth";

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