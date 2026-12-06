// Pulls a JSON object out of an AI reply, even if the AI added code fences
// or text around it, or wrote LaTeX backslashes badly. Returns null if it fails.
export function extractJson(text: string): unknown {
  let t = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  t = t.slice(start, end + 1);

  // LaTeX like \frac or \times written with ONE backslash would be read by
  // JSON as a control character (\f, \t) and silently break. Double any
  // single backslash that is followed by two or more letters.
  const fixed = t.replace(/(?<!\\)\\(?=[a-zA-Z]{2,})/g, "\\\\");
  try {
    return JSON.parse(fixed);
  } catch {
    // Last try: double any backslash that JSON does not allow at all.
    try {
      return JSON.parse(fixed.replace(/\\(?!["\\/bfnrtu])/g, "\\\\"));
    } catch {
      return null;
    }
  }
}