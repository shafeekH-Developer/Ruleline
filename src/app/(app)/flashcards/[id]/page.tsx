import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import FlashcardPlayer from "@/components/FlashcardPlayer";
import { getCurrentUser } from "@/lib/currentUser";
import { getStudyDeck } from "@/lib/decks";

export const metadata = { title: "Flashcards" };

export default async function DeckPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ practise?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const { practise } = await searchParams;

  const deck = await getStudyDeck(user.id, id);
  if (!deck) notFound();

  const practiceMode = practise === "1";
  const cards = practiceMode ? deck.allCards : deck.dueCards;

  const linkClass =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium transition hover:bg-surface-2";

  return (
    <div className="max-w-3xl">
      <Link href="/flashcards" className={`${linkClass} min-h-10 px-4`}>
        <ArrowLeft size={16} />
        All decks
      </Link>

      <h1 className="mt-6 text-2xl font-bold">{deck.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {deck.subject ? `${deck.subject} · ` : ""}
        {deck.total} cards · {deck.confident} confident · {deck.due} due today
      </p>

      <div className="mt-6">
        {cards.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-6 text-center">
            <p className="text-xl font-bold">All caught up!</p>
            <p className="mt-2 text-sm text-muted">
              No cards are due right now
              {deck.nextDueLabel
                ? `. The next one comes back on ${deck.nextDueLabel}.`
                : "."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link
                href={`/flashcards/${deck.id}?practise=1`}
                className={linkClass}
              >
                Practise all cards anyway
              </Link>
            </div>
          </div>
        ) : (
          <FlashcardPlayer
            // A new key restarts the session when switching to practice mode.
            key={practiceMode ? "practice" : "due"}
            deckId={deck.id}
            cards={cards}
            track={!practiceMode}
            language={user.language}
          />
        )}
      </div>

      {!practiceMode && cards.length > 0 && (
        <p className="mt-6 text-center text-xs text-muted">
          AI can make mistakes. If a card looks wrong, check your textbook or
          teacher.
        </p>
      )}
    </div>
  );
}