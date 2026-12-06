import { describe, expect, it } from "@jest/globals";
import { parseQuiz } from "@/lib/quizParse";

type Q = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
  concept?: string;
};

function quiz(questions: Q[]): string {
  return JSON.stringify({ questions });
}

const good = (n: number): Q => ({
  question: `Question ${n}?`,
  options: [`A${n}`, `B${n}`, `C${n}`, `D${n}`],
  answerIndex: 2, // C
  explanation: "Because C.",
  concept: "Concept",
});

describe("parseQuiz", () => {
  it("accepts valid questions", () => {
    const result = parseQuiz(quiz([good(1), good(2), good(3)]), 3);
    expect(result).toHaveLength(3);
    expect(result?.[0].question).toBe("Question 1?");
  });

  it("keeps the right answer pointing at the right option after shuffling", () => {
    for (let i = 0; i < 50; i++) {
      const result = parseQuiz(quiz([good(1)]), 1);
      const q = result?.[0];
      expect(q?.options).toHaveLength(4);
      expect(q?.options.slice().sort()).toEqual(["A1", "B1", "C1", "D1"]);
      expect(q?.options[q.answerIndex]).toBe("C1");
    }
  });

  it("reads fenced JSON with text around it", () => {
    const raw = "Here you go:\n```json\n" + quiz([good(1)]) + "\n```";
    expect(parseQuiz(raw, 1)).toHaveLength(1);
  });

  it("skips broken questions", () => {
    const result = parseQuiz(
      quiz([
        good(1),
        { ...good(2), options: ["A", "B", "C"] }, // only 3 options
        { ...good(3), options: ["Yes", "yes", "No", "Maybe"] }, // repeated option
        { ...good(4), answerIndex: 4 }, // answer out of range
        { ...good(5), options: ["A", "B", "", "D"] }, // empty option
        { ...good(6), question: "" }, // no question
        good(7),
      ]),
      2
    );
    expect(result?.map((q) => q.question)).toEqual(["Question 1?", "Question 7?"]);
  });

  it("returns only as many questions as asked for", () => {
    expect(parseQuiz(quiz([good(1), good(2), good(3)]), 2)).toHaveLength(2);
  });

  it("returns null when fewer than half of the wanted questions are usable", () => {
    expect(parseQuiz(quiz([good(1), { ...good(2), answerIndex: 9 }]), 4)).toBeNull();
    expect(parseQuiz(quiz([]), 5)).toBeNull();
  });

  it("returns null for answers that are not a quiz", () => {
    expect(parseQuiz("I cannot do that.", 5)).toBeNull();
    expect(parseQuiz('{"questions":"nope"}', 5)).toBeNull();
    expect(parseQuiz('{"other":[]}', 5)).toBeNull();
  });

  it("fills in a missing explanation and concept", () => {
    const { explanation, concept, ...bare } = good(1);
    void explanation;
    void concept;
    const result = parseQuiz(quiz([bare]), 1);
    expect(result?.[0].explanation).toBe("No explanation given.");
    expect(result?.[0].concept).toBe("General");
  });

  it("keeps LaTeX maths intact, even with a single backslash", () => {
    const raw = String.raw`{"questions":[{"question":"What is $\frac{1}{2}$ of 10?","options":["5","10","2","1"],"answerIndex":0,"explanation":"Half of 10 is 5.","concept":"Fractions"}]}`;
    const result = parseQuiz(raw, 1);
    expect(result?.[0].question).toBe(String.raw`What is $\frac{1}{2}$ of 10?`);
  });
});