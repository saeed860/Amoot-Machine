// Re-run exact-SKU official Caterpillar filter image recovery for the unresolved priority list.
import { readFile, writeFile } from "node:fs/promises";

const input = (await readFile("research/image-audit/cat-filter-image-unresolved.csv", "utf8")).replace(/^\uFEFF/, "");
const lines = input.trim().split(/\r?\n/);
const split = (line) => line.split(",").map(x => x.trim());
const targets = lines.slice(1).map(line => {
  const [sku, locales, reason] = split(line);
  return { sku, locales: locales.split(";"), reason };
});
const concurrency = 4;
const timeoutMs = 14000;
const queue = [];
for (const target of targets) {
  for (const locale of target.locales) {
    queue.push({ ...target, locale, urls: [
      "https://parts.cat.com/" + locale + "/catcorp/product/" + target.sku,
      "https://parts.cat.com/" + locale + "/catcorp/" + target.sku
    ] });
  }
}
let cursor = 0;
const results = [];
const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([:\w-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) out[m[1].toLowerCase()] = m[3] ?? m[4] ?? "";
  return out;
}
function extract(html, sku) {
  const found = new Map();
  const nsku = norm(sku);
  const sceneRe = /https?:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\/[A-Za-z0-9_.-]+(?:\?[A-Za-z0-9%&=._,-]+)?/gi;
  for (const m of html.matchAll(sceneRe)) {
    const url = m[0].replaceAll("&amp;", "&");
    const context = html.slice(Math.max(0, m.index - 500), Math.min(html.length, m.index + 500));
    if (norm(context).includes(nsku)) {
      found.set(url, { url, evidence: "SKU appears within 500 characters of Scene7 asset", alt: "" });
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const alt = a.alt || a.title || a["data-alt"] || "";
    const srcs = [a.src, a["data-src"], a["data-original"], ...(a.srcset || "").split(",").map(x => x.trim().split(/\s+/)[0])].filter(Boolean);
    if (!norm(alt + " " + m[0]).includes(nsku)) continue;
    for (const src of srcs) {
      const u = src.replaceAll("&amp;", "&");
      if (/^https?:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\//i.test(u)) {
        found.set(u, { url: u, evidence: "img alt/title includes exact part number", alt });
      }
    }
  }
  return [...found.values()];
}
async function fetchOne(url) {
  try {
    const r = await fetch(url, {
      redirect: "follow",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; AmootMachineCatImageAudit/1.0)",
        "accept": "text/html,application/xhtml+xml"
      },
      signal: AbortSignal.timeout(timeoutMs)
    });
    const type = r.headers.get("content-type") || "";
    const body = type.includes("text/html") ? await r.text() : "";
    return { url, status: r.status, finalUrl: r.url, contentType: type, html: body };
  } catch (e) {
    return { url, status: 0, finalUrl: "", contentType: "", html: "", error: String(e?.name || "Error") + ": " + String(e?.message || e) };
  }
}
async function worker() {
  while (true) {
    const i = cursor++;
    if (i >= queue.length) return;
    const item = queue[i];
    for (const url of item.urls) {
      const r = await fetchOne(url);
      const assets = r.html ? extract(r.html, item.sku) : [];
      results.push({
        sku: item.sku, locale: item.locale, requestedUrl: url, finalUrl: r.finalUrl,
        httpStatus: r.status, contentType: r.contentType, assets, error: r.error || "",
        reason: item.reason
      });
      if (assets.length) break;
      if (r.status === 403 || r.status === 429) break;
    }
    if ((i + 1) % 5 === 0 || i + 1 === queue.length) console.log("Cat page attempts: " + (i + 1) + "/" + queue.length);
  }
}
await Promise.all(Array.from({ length: concurrency }, () => worker()));
const bySku = {};
for (const r of results) {
  (bySku[r.sku] ||= []).push(r);
}
const summary = Object.fromEntries(Object.entries(bySku).map(([sku, rows]) => [sku, {
  attempts: rows.length,
  httpStatuses: rows.map(r => r.httpStatus),
  exactScene7Assets: [...new Set(rows.flatMap(r => r.assets.map(a => a.url)))],
  blocked: rows.some(r => r.httpStatus === 403 || r.httpStatus === 429),
  reason: rows[0]?.reason || ""
}]));
const report = { generatedAt: new Date().toISOString(), requestedSkus: targets.length, attempts: results.length, summary, raw: results };
await writeFile("cat-filter-image-candidates.json", JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(summary, null, 2));
