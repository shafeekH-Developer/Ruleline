import "server-only";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type GenerateOptions = {
  system: string;
  messages: ChatMessage[];
  maxOutputTokens?: number;
  temperature?: number;
};

export type GenerateResult = { text: string; model: string };

export type AiErrorCode = "busy" | "quota" | "blocked" | "config";

export class AiError extends Error {
  code: AiErrorCode;
  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.name = "AiError";
    this.code = code;
  }
}

// What to show a student for each kind of failure.
export function friendlyAiMessage(code: AiErrorCode): string {
  switch (code) {
    case "quota":
      return "Today's free AI limit has been reached. Please come back tomorrow.";
    case "blocked":
      return "I can't help with that one. Try asking a study question in a different way.";
    case "config":
      return "The AI helper isn't set up properly right now. Please try again later.";
    default:
      return "The AI helper is very busy right now. Please try again in a minute.";
  }
}

const DEFAULT_MODELS = ["gemini-3.1-flash-lite", "gemma-4-31b-it"];
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const TIMEOUT_MS = 25_000;

// Models are tried in this order. Change them in .env.local (AI_MODELS).
function getModels(): string[] {
  const fromEnv = process.env.AI_MODELS?.split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_MODELS;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type GeminiPart = { text?: string; thought?: boolean };
type GeminiResponse = {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

// "retry" = try the same model once more, "skip" = go to the next model.
type Attempt =
  | { ok: true; text: string }
  | { ok: false; kind: "retry" | "skip" | "blocked" | "config"; detail: string };

async function callGemini(
  model: string,
  opts: GenerateOptions
): Promise<Attempt> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return { ok: false, kind: "config", detail: "GEMINI_API_KEY is missing" };
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.system }] },
        contents: opts.messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: opts.temperature ?? 0.4,
          maxOutputTokens: opts.maxOutputTokens ?? 2000,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "TimeoutError";
    return {
      ok: false,
      kind: timedOut ? "skip" : "retry",
      detail: timedOut ? "timed out" : "network error",
    };
  }

  const data: GeminiResponse | null = await res.json().catch(() => null);

  if (res.ok) {
    const cand = data?.candidates?.[0];
    const text = (cand?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("")
      .trim();
    if (text) return { ok: true, text };
    if (cand?.finishReason === "SAFETY" || data?.promptFeedback?.blockReason) {
      return { ok: false, kind: "blocked", detail: "blocked by safety filter" };
    }
    return { ok: false, kind: "retry", detail: "empty answer" };
  }

  const message = data?.error?.message?.slice(0, 120) ?? "";
  if (res.status === 429) {
    return { ok: false, kind: "skip", detail: `429 limit reached. ${message}` };
  }
  if (res.status === 404) {
    return { ok: false, kind: "skip", detail: `404 model not found. ${message}` };
  }
  if (res.status >= 500) {
    return { ok: false, kind: "retry", detail: `${res.status} ${message}` };
  }
  return { ok: false, kind: "config", detail: `${res.status} ${message}` };
}

// Asks the AI. Tries each model in order, retrying once on a busy server,
// and moves to the next model when one is out of quota or too slow.
export async function generateText(
  opts: GenerateOptions
): Promise<GenerateResult> {
  let sawBusy = false;
  let sawQuota = false;
  let sawConfig = false;

  for (const model of getModels()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await callGemini(model, opts);
      if (r.ok) return { text: r.text, model };

      // Never log the student's question or the API key, only what went wrong.
      console.warn(`[ai] ${model} attempt ${attempt + 1}: ${r.detail}`);

      if (r.kind === "blocked") {
        throw new AiError("blocked", "The request was blocked by the safety filter.");
      }
      if (r.kind === "retry") {
        sawBusy = true;
        if (attempt === 0) {
          await sleep(800);
          continue;
        }
        break;
      }
      if (r.kind === "skip") {
        sawQuota = true;
        break;
      }
      sawConfig = true;
      break;
    }
  }

  if (sawConfig && !sawBusy && !sawQuota) {
    throw new AiError("config", "The AI service is not configured correctly.");
  }
  if (sawQuota && !sawBusy) {
    throw new AiError("quota", "All AI models have reached their free limit.");
  }
  throw new AiError("busy", "The AI service is busy.");
}