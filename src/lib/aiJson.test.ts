import { describe, expect, it } from "@jest/globals";
import { extractJson } from "@/lib/aiJson";

describe("extractJson", () => {
  it("reads plain JSON", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("removes code fences", () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("finds the JSON inside extra text", () => {
    expect(extractJson('Sure! Here it is: {"a":1} Hope it helps.')).toEqual({
      a: 1,
    });
  });

  it("returns null when there is no JSON", () => {
    expect(extractJson("no json here")).toBeNull();
    expect(extractJson("")).toBeNull();
    expect(extractJson("{ broken")).toBeNull();
    expect(extractJson('{"a": nope}')).toBeNull();
  });

  it("keeps LaTeX written with a doubled backslash", () => {
    const raw = String.raw`{"a":"$\\frac{1}{2}$"}`;
    expect(extractJson(raw)).toEqual({ a: String.raw`$\frac{1}{2}$` });
  });

  it("repairs LaTeX written with a single backslash", () => {
    // JSON would read \f and \t as control characters and silently break it.
    const frac = String.raw`{"a":"$\frac{1}{2}$"}`;
    const times = String.raw`{"a":"$3 \times 4$"}`;
    expect(extractJson(frac)).toEqual({ a: String.raw`$\frac{1}{2}$` });
    expect(extractJson(times)).toEqual({ a: String.raw`$3 \times 4$` });
  });

  it("repairs backslashes that JSON does not allow at all", () => {
    const raw = String.raw`{"a":"\(x\)"}`;
    expect(extractJson(raw)).toEqual({ a: String.raw`\(x\)` });
  });
});