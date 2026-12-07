import { redirect } from "next/navigation";
import FlashcardGenerator from "@/components/FlashcardGenerator";
import DeckList from "@/components/DeckList";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/currentUser";
import { listDecks } from "@/lib/decks";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const decks = await listDecks(user.id);

  return (
    <div className="max-w-3xl">
      <PageHeader
        href="/flashcards"
        description="Quick cards that come back just when you need to revise them."
      />

      <FlashcardGenerator />

      <h2 className="mb-3 mt-10 text-xl font-extrabold">Your decks</h2>
      <DeckList items={decks} />
    </div>
  );
}