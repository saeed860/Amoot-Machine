import { setDefaultResultOrder } from "node:dns";

setDefaultResultOrder("ipv6first");

const API_URL = "https://api.groq.com/openai/v1/chat/completions";

export class GroqApiError extends Error {
  constructor(message, { status = 0, retryable = false, body = "" } = {}) {
    super(message);
    this.name = "GroqApiError";
    this.status = status;
    this.retryable = retryable;
    this.body = body;
  }
}

export function extractJson(text) {
  const source = String(text ?? "").trim();
  const fenced = source.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1] : source;
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first < 0 || last <= first) throw new Error("Groq response did not contain a JSON object");
  return JSON.parse(candidate.slice(first, last + 1));
}

export async function groqChat({
  messages,
  model = process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  temperature = 0.2,
  maxTokens = 5000,
  retries = 3,
  fetchImpl = globalThis.fetch,
} = {}) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not set");
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("messages must be a non-empty array");

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    let response;
    try {
      response = await fetchImpl(API_URL, {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(90_000),
      });
    } catch (error) {
      lastError = new GroqApiError(`Groq network error: ${error.message}`, { retryable: true });
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, Math.min(1000 * (2 ** attempt), 8000)));
        continue;
      }
      throw lastError;
    }

    const raw = await response.text();
    if (!response.ok) {
      const retryable = response.status === 429 || response.status >= 500;
      lastError = new GroqApiError(
        `Groq HTTP ${response.status}: ${raw.slice(0, 500)}`,
        { status: response.status, retryable, body: raw.slice(0, 2000) },
      );
      if (retryable && attempt < retries) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 30_000)
          : Math.min(1500 * (2 ** attempt), 12_000);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw lastError;
    }

    let payload;
    try { payload = JSON.parse(raw); }
    catch { throw new GroqApiError("Groq returned invalid JSON", { status: response.status, body: raw.slice(0, 2000) }); }
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new GroqApiError("Groq response has no message content", { status: response.status, body: raw.slice(0, 2000) });
    }
    return {
      content,
      model: payload.model || model,
      usage: payload.usage || null,
      raw: payload,
    };
  }
  throw lastError || new Error("Groq request failed");
}

export async function groqJson(options = {}) {
  const result = await groqChat(options);
  return { ...result, data: extractJson(result.content) };
}
