import test from "node:test";
import assert from "node:assert/strict";
import { DeepSeekClient } from "../src/deepseek-client.js";

test("refuses to call API without a key", async () => {
  const client = new DeepSeekClient({ apiKey: "", fetchImpl: async () => { throw new Error("must not run"); } });
  await assert.rejects(client.search("test"), error => error.code === "MISSING_API_KEY");
});

test("uses official Search endpoint and bearer authentication", async () => {
  let request;
  const client = new DeepSeekClient({
    apiKey: "test-secret",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({ results: [{ title: "part", url: "https://example.com" }] }), { status: 200 });
    }
  });
  const result = await client.search("195-0329 Caterpillar", { count: 3, needContent: true });
  assert.equal(request.url, "https://api.deepseek.com/v1/tools/search");
  assert.equal(request.options.headers.Authorization, "Bearer test-secret");
  assert.equal(JSON.parse(request.options.body).count, 3);
  assert.equal(result.results.length, 1);
});

test("rejects unsafe fetch URLs", async () => {
  const client = new DeepSeekClient({ apiKey: "test-secret" });
  await assert.rejects(client.fetchPage("file:///etc/passwd"), /public HTTP\(S\)/);
  await assert.rejects(client.fetchPage("https://user:pass@example.com"), /public HTTP\(S\)/);
});

test("posts chat completions to the OpenAI-compatible endpoint", async () => {
  let request;
  const client = new DeepSeekClient({
    apiKey: "test-secret",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({ model: "deepseek-flash", choices: [{ message: { content: "ok" } }] }), { status: 200 });
    }
  });
  const result = await client.chatCompletion([{ role: "user", content: "test" }]);
  assert.equal(request.url, "https://api.deepseek.com/chat/completions");
  assert.equal(result.choices[0].message.content, "ok");
});
