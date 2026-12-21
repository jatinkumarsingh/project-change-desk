import OpenAI from "openai";

// Groq exposes an OpenAI-compatible API at this base URL, so we reuse the
// OpenAI SDK and just swap the endpoint + key.
const apiKey = process.env.GROQ_API_KEY;
const baseURL = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";

export const ai = apiKey ? new OpenAI({ apiKey, baseURL }) : null;

export const AI_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
export const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 30_000);

export function assertAI(): OpenAI {
  if (!ai) {
    throw new Error(
      "GROQ_API_KEY is not set. Configure it in .env or your deployment environment.",
    );
  }
  return ai;
}
