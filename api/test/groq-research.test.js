import test from "node:test";
import assert from "node:assert/strict";
import { extractJson, groqJson } from "../src/groq-client.js";
import { parseDuckDuckGo, parseBing } from "../src/free-search.js";
import { htmlToText } from "../src/page-extractor.js";

test("extractJson parses plain and fenced JSON", () => {
  assert.deepEqual(extractJson('{"ok":true}'), { ok: true });
  assert.deepEqual(extractJson('```json\n{"count":3}\n```'), { count: 3 });
});

test("extractJson rejects non-JSON content", () => {
  assert.throws(() => extractJson("no structured result"), /JSON object/);
});

test("DuckDuckGo parser unwraps redirect URLs and decodes title", () => {
  const html = '<a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fparts.cat.com%2Fitem">CAT &amp; Parts</a>';
  const rows = parseDuckDuckGo(html);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].url, "https://parts.cat.com/item");
  assert.equal(rows[0].title, "CAT & Parts");
});

test("Bing parser extracts result title, URL and snippet", () => {
  const html = '<li class="b_algo"><h2><a href="https://example.com/part">Part 195-0329</a></h2><p>Exact part listing</p></li>';
  const rows = parseBing(html);
  assert.equal(rows[0].url, "https://example.com/part");
  assert.equal(rows[0].snippet, "Exact part listing");
});

test("HTML extractor removes scripts and normalizes text", () => {
  const result = htmlToText('<html><head><title>CAT part</title></head><body><script>secret()</script><h1>195-0329</h1><p>Oil line &amp; fitting</p></body></html>');
  assert.equal(result.title, "CAT part");
  assert.match(result.text, /195-0329/);
  assert.match(result.text, /Oil line & fitting/);
  assert.doesNotMatch(result.text, /secret/);
});

test("Groq JSON client uses configured model and returns parsed data", async () => {
  process.env.GROQ_API_KEY = "test-key";
  let request;
  const fakeFetch = async (url, options) => {
    request = { url, options, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      model: "openai/gpt-oss-120b",
      choices: [{ message: { content: '{"part_number":"195-0329"}' } }],
      usage: { total_tokens: 25 },
    }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const result = await groqJson({
    messages: [{ role: "user", content: "test" }],
    fetchImpl: fakeFetch,
  });
  assert.equal(request.url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(request.options.headers.authorization, "Bearer test-key");
  assert.equal(request.body.model, "openai/gpt-oss-120b");
  assert.deepEqual(result.data, { part_number: "195-0329" });
});
