export const QUIZ_COUNTS = [5, 10] as const;

export const QUIZ_DIFFICULTIES = [
  { id: "easy", label: "Easy", description: "Basic facts and definitions" },
  {
    id: "medium",
    label: "Medium",
    description: "Understanding and simple problems",
  },
  { id: "hard", label: "Hard", description: "Tricky, multi-step questions" },
] as const;

export type Difficulty = (typeof QUIZ_DIFFICULTIES)[number]["id"];

export const DIFFICULTY_IDS: readonly string[] = QUIZ_DIFFICULTIES.map(
  (d) => d.id
);

export function difficultyLabel(id: string): string {
  return QUIZ_DIFFICULTIES.find((d) => d.id === id)?.label ?? "Medium";
}