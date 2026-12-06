import { redirect } from "next/navigation";
import { Layers } from "lucide-react";
import FlashcardGenerator from "@/components/FlashcardGenerator";
import DeckList from "@/components/DeckList";
import { getCurrentUser } from "@/lib/currentUser";
import { listDecks } from "@/lib/decks";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const decks = await listDecks(user.id);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cards-soft text-cards">
          <Layers size={26} />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Flashcards</h1>
          <p className="text-sm text-muted">
            Quick cards that come back just when you need to revise them.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <FlashcardGenerator />
      </div>

      <h2 className="mb-3 mt-10 font-semibold">Your decks</h2>
      <DeckList items={decks} />
    </div>
  );
}