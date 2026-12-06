import { extractJson } from "@/lib/aiJson";

export type ParsedCard = { front: string; back: string };

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Returns the valid cards, or null if too few are usable.
export function parseCards(raw: string, want: number): ParsedCard[] | null {
  const data = extractJson(raw) as { cards?: unknown } | null;
  if (!data || !Array.isArray(data.cards)) return null;

  const seen = new Set<string>();
  const valid: ParsedCard[] = [];

  for (const item of data.cards) {
    const c = item as Record<string, unknown>;
    const front = text(c?.front, 300);
    const back = text(c?.back, 600);
    if (!front || !back) continue;

    const key = front.toLowerCase();
    if (seen.has(key)) continue; // skip repeated questions
    seen.add(key);

    valid.push({ front, back });
  }

  if (valid.length < Math.ceil(want / 2)) return null;
  return valid.slice(0, want);
}