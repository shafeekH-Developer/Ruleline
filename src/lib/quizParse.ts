import { extractJson } from "@/lib/aiJson";

export type ParsedQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  concept: string;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function shuffleOptions(q: ParsedQuestion): ParsedQuestion {
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    answerIndex: order.indexOf(q.answerIndex),
  };
}

// Returns the valid questions (options shuffled), or null if too few are usable.
export function parseQuiz(raw: string, want: number): ParsedQuestion[] | null {
  const data = extractJson(raw) as { questions?: unknown } | null;
  if (!data || !Array.isArray(data.questions)) return null;

  const valid: ParsedQuestion[] = [];

  for (const item of data.questions) {
    const q = item as Record<string, unknown>;
    const question = text(q?.question, 600);
    const explanation = text(q?.explanation, 600);
    const concept = text(q?.concept, 80);
    const answerIndex = q?.answerIndex;

    if (!question || !Array.isArray(q?.options) || q.options.length !== 4) {
      continue;
    }
    const options = q.options.map((o: unknown) => text(o, 300));
    if (options.some((o) => !o)) continue;
    if (new Set(options.map((o) => o.toLowerCase())).size !== 4) continue;
    if (
      typeof answerIndex !== "number" ||
      !Number.isInteger(answerIndex) ||
      answerIndex < 0 ||
      answerIndex > 3
    ) {
      continue;
    }

    valid.push(
      shuffleOptions({
        question,
        options,
        answerIndex,
        explanation: explanation || "No explanation given.",
        concept: concept || "General",
      })
    );
  }

  // Accept a few missing questions, but not a mostly broken answer.
  if (valid.length < Math.ceil(want / 2)) return null;
  return valid.slice(0, want);
}