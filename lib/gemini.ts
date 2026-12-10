// lib/gemini.ts
// One place for all Gemini calls. If Google's servers are busy (503) or a
// rate limit is hit (429), it waits and retries, then falls back to a backup model.
import { GoogleGenerativeAI, GenerationConfig } from "@google/generative-ai";

// Models to try, in order. GEMINI_MODEL (optional, set in Vercel) goes first.
const MODELS = Array.from(
  new Set(
    [process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-flash-lite-latest"].filter(
      (m): m is string => Boolean(m)
    )
  )
);

const ATTEMPTS_PER_MODEL = 2;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Read the HTTP status from a Gemini error, e.g. "[503 ] This model is ..."
function getStatus(error: any): number | undefined {
  if (typeof error?.status === "number") return error.status;
  const match = /\[(\d{3})/.exec(error?.message || "");
  return match ? Number(match[1]) : undefined;
}

export async function generateText(prompt: string, generationConfig?: GenerationConfig): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing on the server.");

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: any;

  for (const modelName of MODELS) {
    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt++) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName, generationConfig });
        const result = await model.generateContent(prompt);
        return result.response.text();
      } catch (error: any) {
        lastError = error;
        const status = getStatus(error);
        console.warn(`Gemini ${modelName} attempt ${attempt} failed (status ${status}):`, error?.message);

        if (status === 404) break; // model not available for this key: try the next model
        const busy = status === 503 || status === 429 || status === 500;
        if (!busy) throw error; // e.g. invalid API key: other models won't help
        if (attempt < ATTEMPTS_PER_MODEL) await sleep(2000 * attempt);
      }
    }
  }

  throw lastError;
}
