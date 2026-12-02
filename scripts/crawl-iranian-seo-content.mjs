import { mkdir, writeFile } from "node:fs/promises";

const ORIGIN = "https://amootmachine.ir";
const SITEMAP = ORIGIN + "/sitemap.xml";
const OUT = "seo-crawl-output";
const CONCURRENCY = Number(process.env.CRAWL_CONCURRENCY || 10);
const TIMEOUT_MS = Number(process.env.CRAWL_TIMEOUT_MS || 18000);
const MAX_RETRIES = 1;
const USER_AGENT = "AmootIranianSEOCrawler/1.0 (+https://amootmachine.ir/)";

const STOP = new Set(("از به با در برای که و یا را این آن یک است هستند بود شد شود می های ها بر تا اگر اما همچنین بیشتر کمتر بدون درباره روی زیر پس هر همه آموت ماشین قطعات قطعه شماره فنی گروه راهنمای تخصصی اطلاعات ثبت شده استعلام قیمت موجودی تطبیق پیش سفارش صفحه کاتالوگ پارت نامبر مدل سازگار بررسی روز".split(/\s+/)));
const decode = s => String(s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const strip = s => decode(String(s || "").replace(/<!--[\s\S]*?-->/g, " ").replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<nav\b[\s\S]*?<\/nav>/gi, " ").replace(/<header\b[\s\S]*?<\/header>/gi, " ").replace(/<footer\b[\s\S]*?<\/footer>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (html, tag, name) => {
  const re = new RegExp("<" + tag + "\\b([^>]*)>", "i");
  const hit = html.match(re);
  if (!hit) return "";
  const a = hit[1].match(new RegExp("\\b" + name + "\\s*=\\s*(['\"])(.*?)\\1", "i"));
  return a ? decode(a[2]) : "";
};
const meta = (html, name) => {
  const re = new RegExp("<meta\\b(?=[^>]*\\bname\\s*=\\s*(['\"])" + name + "\\1)[^>]*\\bcontent\\s*=\\s*(['\"])(.*?)\\2[^>]*>", "i");
  const hit = html.match(re);
  return hit ? decode(hit[3]) : "";
};
const heading = (html, n) => [...html.matchAll(new RegExp("<h" + n + "\\b[^>]*>([\\s\\S]*?)<\\/h" + n + ">", "gi"))].map(m => strip(m[1])).filter(Boolean);
const countWords = s => (s.match(/[\p{L}\p{N}]+/gu) || []).length;
const typeOf = path => path.startsWith("/parts/items/") ? "product" : path.startsWith("/parts/categories/") ? "category" : path.startsWith("/parts/") ? "catalog" : path.startsWith("/guides/") ? "guide" : path === "/" ? "home" : "static";
const csv = rows => rows.map(row => row.map(v => '"' + String(v ?? "").replaceAll('"', '""').replace(/[\r\n]+/g, " ") + '"').join(",")).join("\n") + "\n";

async function fetchText(url, retries = MAX_RETRIES) {
  let last = "";
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, { signal: controller.signal, redirect: "follow", headers: { "user-agent": USER_AGENT, "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5" } });
      const body = await response.text();
      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        last = "HTTP " + response.status;
        await new Promise(resolve => setTimeout(resolve, 900 * (attempt + 1)));
        continue;
      }
      return { status: response.status, finalUrl: response.url, contentType: response.headers.get("content-type") || "", body, error: "" };
    } catch (error) {
      last = String(error?.name || error?.message || error);
      if (attempt < retries) await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  return { status: 0, finalUrl: url, contentType: "", body: "", error: last };
}

console.log("Fetching sitemap: " + SITEMAP);
const sitemapResult = await fetchText(SITEMAP, 2);
if (sitemapResult.status !== 200) throw new Error("Sitemap HTTP " + sitemapResult.status + " " + sitemapResult.error);
const locs = [...sitemapResult.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m => decode(m[1].trim()));
const urls = [...new Set(locs.filter(url => {
  try { const u = new URL(url); return u.origin === ORIGIN && !/\/sitemap-images?\.xml$/i.test(u.pathname) && (u.pathname === "/" || /\.html$/i.test(u.pathname)); } catch { return false; }
}))];
console.log("Unique HTML sitemap URLs: " + urls.length);
await mkdir(OUT, { recursive: true });
const records = new Array(urls.length);
let cursor = 0, completed = 0, failed = 0;
const workers = Array.from({ length: CONCURRENCY }, async (_, workerId) => {
  while (true) {
    const index = cursor++;
    if (index >= urls.length) return;
    const url = urls[index];
    const result = await fetchText(url);
    const path = new URL(url).pathname;
    const html = result.body;
    const title = strip(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
    const description = meta(html, "description");
    const canonical = attr(html, "link", "href");
    const canonicalTag = html.match(/<link\b(?=[^>]*\brel\s*=\s*(['"])canonical\1)[^>]*>/i)?.[0] || "";
    const canonicalUrl = canonicalTag ? (canonicalTag.match(/\bhref\s*=\s*(['"])(.*?)\1/i)?.[2] || "") : "";
    const robots = meta(html, "robots");
    const lang = attr(html, "html", "lang");
    const h1 = heading(html, 1);
    const h2 = heading(html, 2);
    const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    const text = strip(bodyMatch ? bodyMatch[1] : html);
    const words = countWords(text);
    const faChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const letters = (text.match(/[\p{L}]/gu) || []).length;
    const faRatio = letters ? faChars / letters : 0;
    const flags = [];
    if (result.status !== 200) flags.push(result.status === 0 ? "fetch_failed" : "http_" + result.status);
    if (!title) flags.push("missing_title");
    if (!description) flags.push("missing_meta_description");
    if (!h1.length) flags.push("missing_h1");
    if (!canonicalUrl) flags.push("missing_canonical");
    if (/\bnoindex\b/i.test(robots)) flags.push("noindex");
    if (words < 80) flags.push("thin_content_under_80_words");
    if (faRatio < 0.12) flags.push("low_persian_text_ratio");
    if (title.length > 65) flags.push("title_over_65_chars");
    if (description.length > 160) flags.push("description_over_160_chars");
    const record = { url, path, type: typeOf(path), status: result.status, finalUrl: result.finalUrl, contentType: result.contentType, title, titleLength: title.length, description, descriptionLength: description.length, canonical: canonicalUrl, robots, lang, h1: h1.join(" | "), h2: h2.slice(0, 8).join(" | "), wordCount: words, persianCharCount: faChars, persianTextRatio: Number(faRatio.toFixed(3)), flags, error: result.error };
    records[index] = record;
    if (result.status !== 200) failed++;
    completed++;
    if (completed % 100 === 0 || completed === urls.length) console.log("Progress " + completed + "/" + urls.length + " | failed=" + failed + " | worker=" + workerId);
  }
});
await Promise.all(workers);

const titleGroups = new Map(), descGroups = new Map(), keywordDocs = new Map();
for (const r of records) {
  if (r.status === 200 && r.title) titleGroups.set(r.title, [...(titleGroups.get(r.title) || []), r.url]);
  if (r.status === 200 && r.description) descGroups.set(r.description, [...(descGroups.get(r.description) || []), r.url]);
  if (r.status !== 200) continue;
  const text = [r.title, r.h1].join(" ").toLocaleLowerCase("fa").normalize("NFKC");
  const tokens = (text.match(/[\u0600-\u06FF]+|[A-Za-z]+|[0-9]+/gu) || []).filter(x => !STOP.has(x)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
  const seen = new Set();
  for (let n = 2; n <= 4; n++) for (let i = 0; i <= tokens.length - n; i++) {
    const phrase = tokens.slice(i, i + n).join(" ");
    if (phrase.length < 5 || seen.has(phrase) || !/[\u0600-\u06FF]/u.test(phrase)) continue;
    seen.add(phrase);
    const key = r.type + "|" + phrase;
    const entry = keywordDocs.get(key) || { type: r.type, phrase, pageCount: 0, examples: [] };
    entry.pageCount++;
    if (entry.examples.length < 3) entry.examples.push(r.url);
    keywordDocs.set(key, entry);
  }
}
const duplicateTitles = [...titleGroups].filter(([, urls]) => urls.length > 1).map(([title, urls]) => ({ title, count: urls.length, urls }));
const duplicateDescriptions = [...descGroups].filter(([, urls]) => urls.length > 1).map(([description, urls]) => ({ description, count: urls.length, urls }));
const keywordRows = [...keywordDocs.values()].filter(x => {
  const typeTotal = records.filter(r => r.type === x.type && r.status === 200).length;
  return x.pageCount >= 2 && x.pageCount <= typeTotal * 0.8;
}).sort((a,b) => a.type.localeCompare(b.type) || b.pageCount-a.pageCount || a.phrase.localeCompare(b.phrase, "fa")).slice(0, 2000);
const summary = {
  generatedAt: new Date().toISOString(),
  source: SITEMAP,
  sitemapHttpStatus: sitemapResult.status,
  sitemapUrlEntries: locs.length,
  uniqueHtmlUrls: urls.length,
  crawled: completed,
  http200: records.filter(x => x.status === 200).length,
  non200OrFetchFailed: failed,
  byType: Object.fromEntries([...new Set(records.map(x => x.type))].map(type => [type, records.filter(x => x.type === type).length])),
  persianRatioAtLeast12Percent: records.filter(x => x.status === 200 && x.persianTextRatio >= 0.12).length,
  missingTitle: records.filter(x => x.status === 200 && x.flags.includes("missing_title")).length,
  missingDescription: records.filter(x => x.status === 200 && x.flags.includes("missing_meta_description")).length,
  missingH1: records.filter(x => x.status === 200 && x.flags.includes("missing_h1")).length,
  missingCanonical: records.filter(x => x.status === 200 && x.flags.includes("missing_canonical")).length,
  noindex: records.filter(x => x.status === 200 && x.flags.includes("noindex")).length,
  thinContentUnder80Words: records.filter(x => x.status === 200 && x.flags.includes("thin_content_under_80_words")).length,
  duplicateTitleGroups: duplicateTitles.length,
  duplicateDescriptionGroups: duplicateDescriptions.length,
  keywordCandidatePhrases: keywordRows.length,
  scope: "Persian-language SEO content and indexability signals for the Iran market. No product images, image URLs, prices, inventory, internal-link graph, orphan-page analysis, or sitemap integrity repairs are performed.",
  limitations: "Sitemap-seeded crawl only; not a Google index report, Search Console substitute, ranking report, or competitor analysis. HTTP responses reflect the crawler network and may differ by region."
};
await writeFile(OUT + "/pages.ndjson", records.map(x => JSON.stringify(x)).join("\n") + "\n", "utf8");
const columns = ["url","type","status","finalUrl","title","titleLength","description","descriptionLength","canonical","robots","lang","h1","h2","wordCount","persianCharCount","persianTextRatio","flags","error"];
await writeFile(OUT + "/pages.csv", csv([columns, ...records.map(r => columns.map(k => Array.isArray(r[k]) ? r[k].join(";") : r[k]))]), "utf8");
await writeFile(OUT + "/duplicate-titles.json", JSON.stringify(duplicateTitles, null, 2) + "\n", "utf8");
await writeFile(OUT + "/duplicate-descriptions.json", JSON.stringify(duplicateDescriptions, null, 2) + "\n", "utf8");
await writeFile(OUT + "/keyword-candidates.csv", csv([["page_type","phrase","page_count","example_urls"], ...keywordRows.map(x => [x.type, x.phrase, x.pageCount, x.examples.join(";")])]), "utf8");
await writeFile(OUT + "/summary.json", JSON.stringify(summary, null, 2) + "\n", "utf8");
console.log("CRAWL_SUMMARY " + JSON.stringify(summary));
