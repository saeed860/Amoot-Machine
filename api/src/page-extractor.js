const USER_AGENT = "Mozilla/5.0 (compatible; AmootResearchBot/1.0; +https://amootmachine.ir)";
const MAX_BYTES = 1_500_000;

function decodeEntities(text = "") {
  return text.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

export function htmlToText(html, maxChars = 12_000) {
  const title = decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const text = decodeEntities(html
    .replace(/<(script|style|noscript|svg|iframe)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6])\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t\r]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
  ).trim();
  return { title, text: text.slice(0, maxChars) };
}

export async function extractPage(url, { fetchImpl = globalThis.fetch, maxChars = 12_000 } = {}) {
  let parsed;
  try { parsed = new URL(url); } catch { throw new Error("Invalid source URL"); }
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP(S) sources are allowed");
  if (parsed.username || parsed.password) throw new Error("Credential-bearing URLs are not allowed");
  const response = await fetchImpl(parsed.href, {
    headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml,text/plain;q=0.8" },
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = response.headers.get("content-type") || "";
  if (!/text\/html|application\/xhtml\+xml|text\/plain/i.test(type)) {
    throw new Error(`Unsupported content type: ${type || "unknown"}`);
  }
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > MAX_BYTES) throw new Error("Source exceeds 1.5 MB limit");
  const body = await response.text();
  if (Buffer.byteLength(body, "utf8") > MAX_BYTES) throw new Error("Source exceeds 1.5 MB limit");
  const extracted = htmlToText(body, maxChars);
  return {
    url: response.url || parsed.href,
    status: response.status,
    contentType: type,
    title: extracted.title,
    text: extracted.text,
  };
}
