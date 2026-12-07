import { redirect } from "next/navigation";
import NotesGenerator from "@/components/NotesGenerator";
import NoteList from "@/components/NoteList";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";
import { listNotes } from "@/lib/notes";

export const metadata = { title: "Notes" };

export default async function NotesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const notes = await listNotes(user.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        href="/notes"
        description="Turn any chapter into short, neat revision notes."
      />

      <NotesGenerator />

      <h2 className="mb-3 mt-10 text-xl font-extrabold">Your notes</h2>
      <NoteList items={notes} />
    </div>
  );
}