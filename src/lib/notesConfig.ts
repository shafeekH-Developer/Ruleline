export const NOTE_SUBJECTS = [
  "Maths",
  "Science",
  "Social Science",
  "English",
  "Computer Science",
  "Other",
];

export const NOTE_STYLES = [
  {
    id: "summary",
    label: "Short summary",
    description: "One page with the key ideas",
  },
  {
    id: "detailed",
    label: "Detailed notes",
    description: "Headings, definitions and examples",
  },
  {
    id: "formulas",
    label: "Formulas and key points",
    description: "A quick cheat sheet",
  },
  {
    id: "exam",
    label: "Exam revision",
    description: "Important points, likely questions and common mistakes",
  },
] as const;

export type NoteStyle = (typeof NOTE_STYLES)[number]["id"];

export const NOTE_STYLE_IDS: readonly string[] = NOTE_STYLES.map((s) => s.id);

export function styleLabel(id: string): string {
  return NOTE_STYLES.find((s) => s.id === id)?.label ?? "Notes";
}