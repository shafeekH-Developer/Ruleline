import { notFound, redirect } from "next/navigation";
import NoteView from "@/components/NoteView";
import { getCurrentUser } from "@/lib/currentUser";
import { getNote } from "@/lib/notes";

export const metadata = { title: "Note" };

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const note = await getNote(user.id, id);
  if (!note) notFound();

  return (
    <div className="max-w-3xl">
      <NoteView note={note} language={user.language} />
    </div>
  );
}