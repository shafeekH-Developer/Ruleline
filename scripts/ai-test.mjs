// Throwaway test: asks the same study questions to an AI model and saves the answers.
// Usage:
//   node --env-file=.env.local scripts/ai-test.mjs list
//   node --env-file=.env.local scripts/ai-test.mjs gemini <model-name>
//   node --env-file=.env.local scripts/ai-test.mjs groq <model-name>

import { mkdir, writeFile } from "node:fs/promises";

const [provider, model] = process.argv.slice(2);

const system = (lang) =>
  `You are a friendly, patient teacher for Indian school students in Class 9 to 10 (CBSE and Kerala State syllabus).
Explain in ${lang}. Use simple words and short numbered steps. Keep technical terms in English in brackets the first time you use them. If you are not sure about a fact, say so instead of guessing.`;

const TESTS = [
  {
    label: "1. English - science",
    lang: "English",
    q: "Explain photosynthesis for a Class 9 student.",
  },
  {
    label: "2. Malayalam - science (question typed in Malayalam)",
    lang: "Malayalam",
    q: "ഒമ്പതാം ക്ലാസ് വിദ്യാർത്ഥിക്ക് പ്രകാശസംശ്ലേഷണം വിശദീകരിക്കുക.",
  },
  {
    label: "3. Hindi - science (question typed in Hindi)",
    lang: "Hindi",
    q: "नौवीं कक्षा के छात्र को प्रकाश संश्लेषण समझाइए।",
  },
  {
    label: "4. Malayalam - maths",
    lang: "Malayalam",
    q: "Solve x² − 5x + 6 = 0 step by step for a Class 10 student.",
  },
  {
    label: "5. Hindi - maths",
    lang: "Hindi",
    q: "Solve x² − 5x + 6 = 0 step by step for a Class 10 student.",
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function listGemini() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return console.log("GEMINI_API_KEY is missing in .env.local");
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
    { headers: { "x-goog-api-key": key } }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return console.log("Error", res.status, data?.error?.message ?? "");
  }
  const names = (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace("models/", ""))
    .filter((n) => /gemini|gemma/.test(n));
  console.log(names.join("\n"));
}

async function askGemini(lang, question) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system(lang) }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 2500 },
      }),
      signal: AbortSignal.timeout(90000),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: `${res.status} ${data?.error?.message ?? ""}` };
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");
  const note = cand?.finishReason && cand.finishReason !== "STOP" ? `finishReason: ${cand.finishReason}` : "";
  return { text, note };
}

async function askGroq(lang, question) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 2500,
      messages: [
        { role: "system", content: system(lang) },
        { role: "user", content: question },
      ],
    }),
    signal: AbortSignal.timeout(90000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: `${res.status} ${data?.error?.message ?? ""}` };
  const choice = data?.choices?.[0];
  const note = choice?.finish_reason && choice.finish_reason !== "stop" ? `finish_reason: ${choice.finish_reason}` : "";
  return { text: choice?.message?.content ?? "", note };
}

async function main() {
  if (provider === "list") return listGemini();

  if (!["gemini", "groq"].includes(provider) || !model) {
    return console.log("Usage: node --env-file=.env.local scripts/ai-test.mjs <list | gemini | groq> [model]");
  }
  const keyName = provider === "gemini" ? "GEMINI_API_KEY" : "GROQ_API_KEY";
  if (!process.env[keyName]) {
    return console.log(`${keyName} is empty in .env.local, skipping ${provider}.`);
  }

  const ask = provider === "gemini" ? askGemini : askGroq;
  let out = `Provider: ${provider}\nModel: ${model}\n`;

  for (const t of TESTS) {
    const start = Date.now();
    let r;
    try {
      r = await ask(t.lang, t.q);
    } catch (e) {
      r = { error: String(e?.message ?? e) };
    }
    const secs = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`${t.label}: ${r.error ? "ERROR " + r.error : "ok"} (${secs}s)`);
    out += `\n==============================\n${t.label}  [${secs}s]\nQUESTION: ${t.q}\n------------------------------\n`;
    out += r.error ? `ERROR: ${r.error}\n` : `${r.text}\n${r.note ? `(${r.note})\n` : ""}`;
    await sleep(2500); // stay under free-tier per-minute limits
  }

  await mkdir("scripts/results", { recursive: true });
  const file = `scripts/results/${provider}-${model.replace(/[^\w.-]/g, "_")}.txt`;
  await writeFile(file, out, "utf8");
  console.log(`\nSaved to ${file}`);
}

main();