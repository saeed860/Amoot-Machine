#!/usr/bin/env node
/**
 * Amoot Machine internal-link and sitemap SEO audit.
 *
 * Usage:
 *   node scripts/crawl-internal-seo-graph.mjs
 *
 * Optional environment:
 *   SEO_ORIGIN=https://amootmachine.ir
 *   SEO_MAX_PAGES=15000
 *   SEO_CONCURRENCY=6
 *   SEO_TIMEOUT_MS=20000
 *   SEO_REQUEST_GAP_MS=250
 *   SEO_LOW_INLINK_THRESHOLD=1
 *   SEO_OUTPUT_DIR=seo-link-audit-output
 *
 * The crawler starts at the homepage, follows same-origin HTML links, and
 * compares homepage-reachable pages with the XML sitemap. Sitemap-only
 * pages are fetched separately; their outbound links contribute to sitewide
 * inlink counts, but they are not recursively followed. Homepage reachability
 * remains a separate orphan signal.
 */
import { mkdir, writeFile } from "node:fs/promises";

const ORIGIN = new URL(process.env.SEO_ORIGIN || "https://amootmachine.ir").origin;
const HOME = ORIGIN + "/";
const OUT = process.env.SEO_OUTPUT_DIR || "seo-link-audit-output";
const MAX_PAGES = Math.max(1, Number(process.env.SEO_MAX_PAGES || 15000));
const CONCURRENCY = Math.max(1, Math.min(12, Number(process.env.SEO_CONCURRENCY || 6)));
const TIMEOUT_MS = Math.max(1000, Number(process.env.SEO_TIMEOUT_MS || 20000));
let requestGapMs = Math.max(0, Number(process.env.SEO_REQUEST_GAP_MS || 250));
const LOW_INLINK_THRESHOLD = Math.max(0, Number(process.env.SEO_LOW_INLINK_THRESHOLD || 1));
const USER_AGENT = "AmootMachineInternalSEOCrawler/1.0";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const decodeEntities = value => String(value || "")
  .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const cleanText = value => decodeEntities(String(value || "")
  .replace(/<!--[\s\S]*?-->/g, " ").replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " "))
  .replace(/\s+/g, " ").trim();
const csv = rows => rows.map(row => row.map(value =>
  '"' + String(value ?? "").replaceAll('"', '""').replace(/[\r\n]+/g, " ") + '"'
).join(",")).join("\n") + "\n";
const pathType = pathname => pathname === "/" ? "home"
  : pathname.startsWith("/guides/") ? "guide"
  : pathname.startsWith("/parts/items/") ? "product"
  : pathname.startsWith("/parts/categories/") ? "category"
  : pathname.startsWith("/parts/") ? "catalog" : "static";
const isHtmlCandidate = pathname => {
  if (pathname === "/" || /\.html?$/i.test(pathname)) return true;
  if (/\.[a-z0-9]{1,8}$/i.test(pathname)) return false;
  return true;
};
const canonicalize = (input, base = HOME) => {
  try {
    const u = new URL(input, base);
    if (!["http:", "https:"].includes(u.protocol) || u.origin !== ORIGIN) return null;
    u.hash = "";
    u.username = ""; u.password = "";
    if (u.pathname.length > 1 && !/\.[a-z0-9]{1,8}$/i.test(u.pathname)) {
      u.pathname = u.pathname.replace(/\/+$/, "") || "/";
    }
    return u.href;
  } catch { return null; }
};
const attr = (tag, name) => {
  const hit = tag.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*(['\"])(.*?)\\1", "i"));
  return hit ? decodeEntities(hit[2]) : "";
};
const metaContent = (html, key) => {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const name = attr(tag, "name") || attr(tag, "property");
    if (name.toLowerCase() === key.toLowerCase()) return attr(tag, "content");
  }
  return "";
};
const firstTagContent = (html, tagName) => {
  const match = html.match(new RegExp("<" + tagName + "\\b[^>]*>([\\s\\S]*?)<\\/" + tagName + ">", "i"));
  return match ? cleanText(match[1]) : "";
};
const extractLinks = (html, pageUrl) => {
  const links = [];
  const tags = html.match(/<(?:a|area)\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const href = attr(tag, "href").trim();
    if (!href || href.startsWith("#") || /^(?:mailto:|tel:|javascript:|data:|blob:)/i.test(href)) continue;
    const rel = attr(tag, "rel").toLowerCase().split(/\s+/);
    const target = canonicalize(href, pageUrl);
    if (!target) continue;
    const parsed = new URL(target);
    if (!isHtmlCandidate(parsed.pathname) || parsed.search) continue;
    links.push({ target, relNofollow: rel.includes("nofollow") });
  }
  return links;
};

let requestGate = Promise.resolve();
let nextRequestAt = 0;
async function paceRequest() {
  const turn = requestGate.then(async () => {
    const wait = Math.max(0, nextRequestAt - Date.now());
    if (wait) await sleep(wait);
    nextRequestAt = Date.now() + requestGapMs;
  });
  requestGate = turn.catch(() => {});
  await turn;
}
async function fetchText(url, retries = 1) {
  let lastError = "";
  for (let attempt = 0; attempt <= retries; attempt++) {
    await paceRequest();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        signal: controller.signal, redirect: "follow",
        headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5" }
      });
      const body = await response.text();
      if ((response.status === 429 || response.status >= 500) && attempt < retries) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
      return {
        status: response.status, finalUrl: response.url || url,
        contentType: response.headers.get("content-type") || "",
        body, error: ""
      };
    } catch (error) {
      lastError = String(error?.name || error?.message || error);
      if (attempt < retries) await sleep(800 * (attempt + 1));
    } finally { clearTimeout(timer); }
  }
  return { status: 0, finalUrl: url, contentType: "", body: "", error: lastError };
}

function parseRobots(text) {
  const groups = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line || !line.includes(":")) continue;
    const split = line.indexOf(":");
    const key = line.slice(0, split).trim().toLowerCase();
    const value = line.slice(split + 1).trim();
    if (key === "user-agent") {
      if (!current || current.hasRules) { current = { agents: [], rules: [], crawlDelay: 0, hasRules: false }; groups.push(current); }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === "allow" || key === "disallow")) {
      current.hasRules = true;
      if (value) current.rules.push({ type: key, path: value });
    } else if (current && key === "crawl-delay") {
      const seconds = Number(value);
      if (Number.isFinite(seconds) && seconds >= 0) current.crawlDelay = seconds * 1000;
    }
  }
  const matching = groups.filter(g => g.agents.includes("*") || g.agents.some(a => USER_AGENT.toLowerCase().includes(a)));
  const rules = matching.flatMap(g => g.rules);
  const crawlDelay = Math.max(requestGapMs, ...matching.map(g => g.crawlDelay));
  return { rules, crawlDelay };
}
function robotsDecision(pathname, robots) {
  let best = null;
  for (const rule of robots.rules) {
    if (!pathname.startsWith(rule.path)) continue;
    if (!best || rule.path.length > best.path.length ||
      (rule.path.length === best.path.length && rule.type === "allow")) best = rule;
  }
  return best?.type === "disallow" ? "blocked_by_robots" : "allowed";
}
async function loadSitemaps(robotsText) {
  const found = new Set();
  const queue = [ORIGIN + "/sitemap.xml"];
  for (const match of robotsText.matchAll(/^\s*Sitemap:\s*(\S+)/gim)) queue.push(match[1]);
  const visited = new Set();
  while (queue.length) {
    const sitemapUrl = queue.shift();
    if (visited.has(sitemapUrl) || visited.size >= 30) continue;
    visited.add(sitemapUrl);
    const result = await fetchText(sitemapUrl, 1);
    if (result.status !== 200) {
      console.warn("Sitemap fetch failed:", sitemapUrl, result.status, result.error);
      continue;
    }
    const locs = [...result.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m => decodeEntities(m[1].trim()));
    if (/<sitemapindex\b/i.test(result.body)) {
      for (const loc of locs) if (new URL(loc).origin === ORIGIN) queue.push(loc);
    } else {
      for (const loc of locs) {
        const normalized = canonicalize(loc);
        if (normalized && isHtmlCandidate(new URL(normalized).pathname) && !new URL(normalized).search) found.add(normalized);
      }
    }
  }
  return [...found].sort();
}
function pageRecord(url, result, html, reachable, inlinks, robotsState) {
  const title = firstTagContent(html, "title");
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => cleanText(m[1])).filter(Boolean);
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) || []).find(t => attr(t, "rel").toLowerCase().split(/\s+/).includes("canonical"));
  const canonicalRaw = canonicalTag ? attr(canonicalTag, "href") : "";
  const canonical = canonicalRaw ? canonicalize(canonicalRaw, url) : "";
  const robotsMeta = metaContent(html, "robots");
  return {
    url, path: new URL(url).pathname, type: pathType(new URL(url).pathname),
    status: result.status, finalUrl: canonicalize(result.finalUrl) || result.finalUrl,
    contentType: result.contentType, title, h1: h1.join(" | "),
    canonical, robots: robotsMeta, noindex: /\bnoindex\b/i.test(robotsMeta),
    reachableFromHome: reachable, inlinks, robotsState, error: result.error
  };
}

console.log("Origin:", ORIGIN);
const robotsResult = await fetchText(ORIGIN + "/robots.txt", 1);
const robotsText = robotsResult.status === 200 ? robotsResult.body : "";
const robots = parseRobots(robotsText);
if (robots.crawlDelay > requestGapMs) requestGapMs = robots.crawlDelay;


const sitemapUrls = await loadSitemaps(robotsText);
console.log("Sitemap HTML URLs:", sitemapUrls.length);
await mkdir(OUT, { recursive: true });

const queue = [HOME];
const queued = new Set(queue);
const processed = new Set();
const reachable = new Set();
const inlinks = new Map();
const pages = new Map();
const links = [];
const redirects = [];
const blocked = [];
const broken = [];
let cursor = 0;
let truncated = false;

async function processReachablePage(url) {
  if (processed.has(url)) return;
  processed.add(url);
  const path = new URL(url).pathname;
  const robotsState = robotsDecision(path, robots);
  if (robotsState !== "allowed") {
    blocked.push({ url, reason: robotsState, source: "discovered_internal_link" });
    return;
  }
  const result = await fetchText(url);
  if (result.finalUrl && result.finalUrl !== url) redirects.push({ source: url, destination: result.finalUrl, status: result.status });
  const htmlPage = /text\/html|application\/xhtml\+xml/i.test(result.contentType) ||
    (result.status === 200 && /<html\b/i.test(result.body.slice(0, 1000)));
  const pageLinks = result.status === 200 && htmlPage ? extractLinks(result.body, result.finalUrl) : [];
  reachable.add(url);
  const record = pageRecord(url, result, result.body, true, inlinks.get(url) || 0, robotsState);
  pages.set(url, record);
  if (result.status !== 200) broken.push({ source: "homepage_reachable_crawl", url, status: result.status, error: result.error });
  for (const link of pageLinks) {
    links.push({ source: url, target: link.target, nofollow: link.relNofollow });
    inlinks.set(link.target, (inlinks.get(link.target) || 0) + 1);
    if (link.relNofollow) continue;
    if (!queued.has(link.target) && !processed.has(link.target)) {
      if (queued.size < MAX_PAGES) {
        queued.add(link.target);
        queue.push(link.target);
      } else truncated = true;
    }
  }
}

// Process breadth-first batches. This keeps the worker pool busy while still
// allowing newly discovered links to be added for the next batch.
while (cursor < queue.length) {
  const batch = queue.slice(cursor, cursor + CONCURRENCY);
  cursor += batch.length;
  await Promise.all(batch.map(processReachablePage));
}
// Fetch sitemap-only URLs for indexability/status reporting. Count their
// outbound internal links in the sitewide inlink graph, but do not enqueue them;
// homepage reachability remains separate from the inlink count.
const auditOnly = sitemapUrls.filter(url => !pages.has(url));
let auditCursor = 0;
let sitemapOnlyOutboundLinkEdges = 0;
async function auditWorker() {
  while (true) {
    const url = auditOnly[auditCursor++];
    if (!url) return;
    const path = new URL(url).pathname;
    const robotsState = robotsDecision(path, robots);
    if (robotsState !== "allowed") {
      blocked.push({ url, reason: robotsState, source: "sitemap" });
      pages.set(url, {
        url, path, type: pathType(path), status: null, finalUrl: url,
        contentType: "", title: "", h1: "", canonical: "", robots: "",
        noindex: null, reachableFromHome: false, inlinks: inlinks.get(url) || 0,
        robotsState, error: ""
      });
      continue;
    }
    const result = await fetchText(url);
    if (result.finalUrl && result.finalUrl !== url) redirects.push({ source: url, destination: result.finalUrl, status: result.status });
    const htmlPage = /text\/html|application\/xhtml\+xml/i.test(result.contentType) ||
      (result.status === 200 && /<html\b/i.test(result.body.slice(0, 1000)));
    const pageLinks = result.status === 200 && htmlPage ? extractLinks(result.body, result.finalUrl) : [];
    sitemapOnlyOutboundLinkEdges += pageLinks.length;
    const record = pageRecord(url, result, result.body, false, inlinks.get(url) || 0, robotsState);
    pages.set(url, record);
    for (const link of pageLinks) {
      links.push({ source: url, target: link.target, nofollow: link.relNofollow });
      inlinks.set(link.target, (inlinks.get(link.target) || 0) + 1);
    }
    if (result.status !== 200) broken.push({ source: "sitemap_audit_only", url, status: result.status, error: result.error });
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, () => auditWorker()));

// Refresh final inlink counts after all parallel batches have completed.
for (const page of pages.values()) page.inlinks = inlinks.get(page.url) || 0;

const sitemapSet = new Set(sitemapUrls);
const pageRows = [...pages.values()].sort((a,b) => a.url.localeCompare(b.url));
const orphanRows = pageRows.filter(p => sitemapSet.has(p.url) && !p.reachableFromHome);
const lowInlinkRows = pageRows.filter(p => sitemapSet.has(p.url) && p.inlinks <= LOW_INLINK_THRESHOLD);
const canonicalMismatchRows = pageRows.filter(p => p.canonical && p.canonical !== p.url);
const noindexRows = pageRows.filter(p => p.noindex);
const duplicateCanonicalGroups = new Map();
for (const p of pageRows) if (p.canonical) duplicateCanonicalGroups.set(p.canonical, [...(duplicateCanonicalGroups.get(p.canonical) || []), p.url]);
const duplicateCanonicals = [...duplicateCanonicalGroups].filter(([, urls]) => urls.length > 1).map(([canonical, urls]) => ({ canonical, urls }));
const linkRows = links.map(x => [x.source, x.target, x.nofollow]);
const pageColumns = ["url","path","type","status","finalUrl","contentType","title","h1","canonical","robots","noindex","reachableFromHome","inlinks","robotsState","error"];
const summary = {
  generatedAt: new Date().toISOString(), origin: ORIGIN, sitemapHtmlUrls: sitemapUrls.length,
  homepageReachablePages: reachable.size, pagesAudited: pages.size,
  sitemapOnlyPageCandidates: auditOnly.length, sitemapOnlyOutboundLinkEdges,
  sitemapOrphanCandidates: orphanRows.length, sitemapLowInlinkPages: lowInlinkRows.length,
  internalLinksFound: links.length, uniqueInternalTargets: inlinks.size,
  brokenOrUnreachableTargets: broken.length, redirects: redirects.length,
  canonicalMismatches: canonicalMismatchRows.length, duplicateCanonicalGroups: duplicateCanonicals.length,
  noindexPages: noindexRows.length, robotsBlocked: blocked.length,
  crawlTruncated: truncated, maxPages: MAX_PAGES, concurrency: CONCURRENCY,
  robotsHttpStatus: robotsResult.status,
  definitions: {
    orphan: "A sitemap HTML URL not discovered by following crawlable same-origin HTML links from the homepage. Sitemap-only pages are audited and their outbound links are counted, but they are not recursively followed.",
    lowInlinks: "A sitemap HTML URL with internal inlink count at or below SEO_LOW_INLINK_THRESHOLD; count includes links found in homepage-reachable pages and fetched sitemap-only HTML pages.",
    broken: "An HTTP error or fetch failure for a homepage-reachable page or a sitemap audit-only page; robots-blocked URLs are reported separately and are not classified as broken."
  },
  limitations: [
    "Static HTML only; JavaScript-rendered links and client-side navigation are not executed.",
    "Robots.txt matching implements common Allow/Disallow and Crawl-delay behavior, not every edge case in the full standard.",
    "Query-string URLs and non-HTML assets are excluded from the crawl graph to avoid parameter traps.",
    "A sitemap page may be reachable through search, forms, or JS but still appear as an orphan in this static-link audit.",
    "Run from a network location representative of the target audience; regional firewall/CDN behavior may affect HTTP results."
  ]
};

await writeFile(OUT + "/summary.json", JSON.stringify(summary, null, 2) + "\n");
await writeFile(OUT + "/pages.csv", csv([pageColumns, ...pageRows.map(p => pageColumns.map(k => p[k]))]));
await writeFile(OUT + "/links.csv", csv([["source","target","nofollow"], ...linkRows]));
await writeFile(OUT + "/orphans.csv", csv([pageColumns, ...orphanRows.map(p => pageColumns.map(k => p[k]))]));
await writeFile(OUT + "/low-inlinks.csv", csv([pageColumns, ...lowInlinkRows.map(p => pageColumns.map(k => p[k]))]));
await writeFile(OUT + "/broken-links.csv", csv([["source","url","status","error"], ...broken.map(x => [x.source,x.url,x.status,x.error])]));
await writeFile(OUT + "/redirects.csv", csv([["source","destination","status"], ...redirects.map(x => [x.source,x.destination,x.status])]));
await writeFile(OUT + "/canonical-mismatches.csv", csv([["url","canonical"], ...canonicalMismatchRows.map(x => [x.url,x.canonical])]));
await writeFile(OUT + "/duplicate-canonicals.json", JSON.stringify(duplicateCanonicals, null, 2) + "\n");
await writeFile(OUT + "/noindex.csv", csv([["url","robots","status"], ...noindexRows.map(x => [x.url,x.robots,x.status])]));
await writeFile(OUT + "/robots-blocked.csv", csv([["url","reason","source"], ...blocked.map(x => [x.url,x.reason,x.source])]));
console.log("SEO_LINK_AUDIT_SUMMARY " + JSON.stringify(summary));
