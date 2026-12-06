import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import NotesGenerator from "@/components/NotesGenerator";
import NoteList from "@/components/NoteList";
import { getCurrentUser } from "@/lib/currentUser";
import { listNotes } from "@/lib/notes";

export const metadata = { title: "Notes" };

export default async function NotesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const notes = await listNotes(user.id);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-notes-soft text-notes">
          <FileText size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Notes</h1>
          <p className="text-sm text-muted">
            Turn any chapter into short, neat revision notes.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <NotesGenerator />
      </div>

      <h2 className="mb-3 mt-10 font-semibold">Your notes</h2>
      <NoteList items={notes} />
    </div>
  );
}