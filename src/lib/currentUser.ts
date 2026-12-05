import { cache } from "react";
import { getUserId } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

// `cache` means the layout and the page share one database lookup per request.
export const getCurrentUser = cache(async () => {
  const id = await getUserId();
  if (!id) return null;

  await connectDB();
  const user = await User.findById(id);
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: String(user.name),
    email: String(user.email),
    classLevel: (user.classLevel ?? null) as number | null,
    language: String(user.language ?? "en"),
  };
});