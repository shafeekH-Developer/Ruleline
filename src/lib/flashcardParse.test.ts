import { describe, expect, it } from "@jest/globals";
import { parseCards } from "@/lib/flashcardParse";

const cards = (list: { front?: unknown; back?: unknown }[]) =>
  JSON.stringify({ cards: list });

describe("parseCards", () => {
  it("accepts valid cards", () => {
    const result = parseCards(
      cards([
        { front: "What is H2O?", back: "Water" },
        { front: "What is NaCl?", back: "Salt" },
      ]),
      2
    );
    expect(result).toEqual([
      { front: "What is H2O?", back: "Water" },
      { front: "What is NaCl?", back: "Salt" },
    ]);
  });

  it("drops repeated questions, ignoring letter case", () => {
    const result = parseCards(
      cards([
        { front: "Capital of India?", back: "New Delhi" },
        { front: "capital of india?", back: "Delhi" },
        { front: "Capital of Kerala?", back: "Thiruvananthapuram" },
      ]),
      3
    );
    expect(result).toHaveLength(2);
  });

  it("drops cards with an empty front or back", () => {
    const result = parseCards(
      cards([
        { front: "Q1", back: "A1" },
        { front: "", back: "A2" },
        { front: "Q3", back: "   " },
        { front: 5, back: "A4" },
        { front: "Q5", back: "A5" },
      ]),
      2
    );
    expect(result?.map((c) => c.front)).toEqual(["Q1", "Q5"]);
  });

  it("returns only as many cards as asked for", () => {
    const list = Array.from({ length: 10 }, (_, i) => ({
      front: `Q${i}`,
      back: `A${i}`,
    }));
    expect(parseCards(cards(list), 8)).toHaveLength(8);
  });

  it("returns null when fewer than half of the wanted cards are usable", () => {
    expect(parseCards(cards([{ front: "Q", back: "A" }]), 8)).toBeNull();
    expect(parseCards(cards([]), 8)).toBeNull();
  });

  it("returns null for answers that are not flashcards", () => {
    expect(parseCards("Sorry, I can't help.", 8)).toBeNull();
    expect(parseCards('{"cards":"nope"}', 8)).toBeNull();
  });
});