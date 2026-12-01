const USER_AGENT = "Mozilla/5.0 (compatible; AmootResearchBot/1.0; +https://amootmachine.ir)";

function decodeHtml(value = "") {
  return value
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function stripTags(value = "") {
  return decodeHtml(value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

function unwrapDuckDuckGoUrl(href) {
  try {
    const url = new URL(decodeHtml(href), "https://html.duckduckgo.com");
    const wrapped = url.searchParams.get("uddg");
    return wrapped ? decodeURIComponent(wrapped) : url.href;
  } catch { return null; }
}

export function parseDuckDuckGo(html) {
  const results = [];
  const pattern = /<a[^>]+class=["'][^"']*result__a[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(pattern)) {
    const url = unwrapDuckDuckGoUrl(match[1]);
    if (!url || !/^https?:\/\//i.test(url)) continue;
    results.push({ title: stripTags(match[2]), url, snippet: "" });
  }
  return dedupe(results);
}

export function parseBing(html) {
  const results = [];
  const blocks = html.match(/<li class="b_algo"[\s\S]*?<\/li>/gi) || [];
  for (const block of blocks) {
    const match = block.match(/<h2[^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!match || !/^https?:\/\//i.test(match[1])) continue;
    const snippet = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || "";
    results.push({ title: stripTags(match[2]), url: decodeHtml(match[1]), snippet: stripTags(snippet) });
  }
  return dedupe(results);
}

function dedupe(items) {
  const seen = new Set();
  return items.filter(item => {
    try {
      const url = new URL(item.url);
      if (!["http:", "https:"].includes(url.protocol)) return false;
      url.hash = "";
      const key = url.href;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    } catch { return false; }
  });
}

async function request(url, fetchImpl) {
  const response = await fetchImpl(url, {
    headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

export async function searchWeb(query, { fetchImpl = globalThis.fetch } = {}) {
  const q = encodeURIComponent(query);
  const providers = [
    { name: "duckduckgo", url: `https://html.duckduckgo.com/html/?q=${q}`, parse: parseDuckDuckGo },
    { name: "bing", url: `https://www.bing.com/search?q=${q}`, parse: parseBing },
  ];
  const settled = await Promise.allSettled(providers.map(async provider => {
    const html = await request(provider.url, fetchImpl);
    return { provider: provider.name, results: provider.parse(html).slice(0, 8) };
  }));
  const available = settled.flatMap((item, index) => item.status === "fulfilled"
    ? [item.value]
    : [{ provider: providers[index].name, error: item.reason?.message || String(item.reason), results: [] }]);
  const all = dedupe(available.flatMap(item => item.results || []));
  return { query, providers: available, results: all.slice(0, 12) };
}
