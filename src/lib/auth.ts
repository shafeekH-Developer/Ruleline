import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const COOKIE_NAME = "studymate_token";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing. Add it to .env.local");
  return secret;
}

type TokenPayload = { sub: string; v: number };

// `tokenVersion` goes inside the token, so changing a password
// (which bumps the version) makes every older token invalid.
export function signToken(userId: string, tokenVersion = 0): string {
  return jwt.sign({ sub: userId, v: tokenVersion }, getSecret(), {
    algorithm: "HS256",
    expiresIn: MAX_AGE_SECONDS,
  });
}

export async function setAuthCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true, // JavaScript in the browser can't read it
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// Returns the logged-in user's id, or null if not logged in / session ended.
export async function getUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, getSecret(), {
      algorithms: ["HS256"],
    }) as unknown as TokenPayload;
  } catch {
    return null;
  }

  if (!mongoose.isValidObjectId(payload.sub)) return null;

  await connectDB();
  const user = await User.findById(payload.sub).select("tokenVersion");
  if (!user) return null;
  if ((user.tokenVersion ?? 0) !== (payload.v ?? 0)) return null;

  return payload.sub;
}