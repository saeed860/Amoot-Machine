const DEFAULT_BASE_URL = "https://api.deepseek.com";

export class DeepSeekApiError extends Error {
  constructor(message, status = 0, code = "DEEPSEEK_ERROR") {
    super(message);
    this.name = "DeepSeekApiError";
    this.status = status;
    this.code = code;
  }
}

export class DeepSeekClient {
  constructor({
    apiKey = process.env.DEEPSEEK_API_KEY,
    baseUrl = process.env.DEEPSEEK_BASE_URL || DEFAULT_BASE_URL,
    model = process.env.DEEPSEEK_MODEL || "deepseek-flash",
    timeoutMs = 60000,
    fetchImpl = globalThis.fetch
  } = {}) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.model = model;
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
  }

  async post(path, payload) {
    if (!this.apiKey) {
      throw new DeepSeekApiError("DEEPSEEK_API_KEY is not set.", 0, "MISSING_API_KEY");
    }
    if (typeof this.fetchImpl !== "function") {
      throw new DeepSeekApiError("This Node.js runtime does not provide fetch().", 0, "FETCH_UNAVAILABLE");
    }

    let response;
    try {
      response = await this.fetchImpl(this.baseUrl + path, {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + this.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      const code = error?.name === "TimeoutError" || error?.name === "AbortError" ? "TIMEOUT" : "NETWORK_ERROR";
      throw new DeepSeekApiError("DeepSeek request failed: " + code, 0, code);
    }

    const raw = await response.text();
    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch {
      throw new DeepSeekApiError("DeepSeek returned a non-JSON response.", response.status, "INVALID_RESPONSE");
    }
    if (!response.ok) {
      const message = data?.error?.message || data?.message || ("HTTP " + response.status);
      throw new DeepSeekApiError(String(message).slice(0, 500), response.status, data?.error?.code || "HTTP_ERROR");
    }
    return data;
  }

  chatCompletion(messages, options = {}) {
    return this.post("/chat/completions", {
      model: options.model || this.model,
      messages,
      stream: false,
      ...options
    });
  }

  search(query, { count = 5, needContent = true, oriQuestion } = {}) {
    if (typeof query !== "string" || !query.trim() || [...query].length > 128) {
      throw new TypeError("Search query must contain 1 to 128 characters.");
    }
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      throw new TypeError("Search count must be an integer from 1 to 50.");
    }
    return this.post("/v1/tools/search", {
      query: query.trim(),
      count,
      need_content: Boolean(needContent),
      ...(oriQuestion ? { ori_question: String(oriQuestion).slice(0, 128) } : {})
    });
  }

  fetchPage(url) {
    let parsed;
    try { parsed = new URL(url); } catch { throw new TypeError("A valid source URL is required."); }
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
      throw new TypeError("Only public HTTP(S) URLs without embedded credentials are allowed.");
    }
    return this.post("/v1/tools/fetch", { url: parsed.toString() });
  }
}
