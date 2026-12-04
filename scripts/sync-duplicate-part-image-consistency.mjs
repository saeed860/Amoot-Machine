import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";

const dir = join(process.cwd(), "parts", "items");
const names = (await readdir(dir)).filter((n) => n.endsWith(".html"));
const byName = new Map(names.map((n) => [basename(n, ".html"), n]));
const report = { pairs: 0, catalogPagesUpdated: 0, productPagesUpdatedFromOfficialCatalog: 0, skippedNoProductImage: 0, bothMissing: 0 };
const heroRe = /<img\b[^>]*class=["'][^"']*hero-img[^"']*["'][^>]*src=["']([^"']+)["']/i;
const getHero = (html) => html.match(heroRe)?.[1]?.replaceAll("&amp;", "&") || "";

function catalogImageMatchesSku(url, sku) {
  try {
    const pathname = decodeURIComponent(new URL(url).pathname).toLowerCase();
    const normalizedPath = pathname.replace(/[^a-z0-9]/g, "");
    const normalizedSku = sku.toLowerCase().replace(/[^a-z0-9]/g, "");
    // A catalog image is eligible for reverse backfill only when its own URL path
    // contains the complete normalized part number (e.g. 144-5694 -> 1445694).
    // Generic/category images are never promoted into product pages.
    return normalizedSku.length >= 5 && normalizedPath.includes(normalizedSku);
  } catch {
    return false;
  }
}

function setHero(html, url, sku) {
  const tagRe = /<img\b[^>]*class=["'][^"']*hero-img[^"']*["'][^>]*>/i;
  if (tagRe.test(html)) return html.replace(tagRe, (tag) => tag.replace(/src=["'][^"']*["']/i, 'src="' + url + '"'));
  const tag = '<img class="hero-img" src="' + url + '" alt="تصویر قطعه با شماره فنی ' + sku + '" width="480" height="360" loading="eager" fetchpriority="high" decoding="async">';
  if (/<p\b[^>]*class=["'][^"']*muted[^"']*["'][^>]*>[\s\S]*?<\/p>/i.test(html)) return html.replace(/(<p\b[^>]*class=["'][^"']*muted[^"']*["'][^>]*>[\s\S]*?<\/p>)/i, "$1" + tag);
  return html.replace(/<\/h1>/i, "</h1>" + tag);
}
function setMeta(html, key, url, attr) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  const found = tags.find((t) => (t.match(/(?:property|name)=["']([^"']+)["']/i)?.[1]) === key);
  if (found) return html.replace(found, found.replace(/content=["'][^"']*["']/i, 'content="' + url + '"'));
  return html.replace(/<\/head>/i, '<meta ' + attr + '="' + key + '" content="' + url + '">\n</head>');
}
function setJsonLd(html, url) {
  return html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (all, a, body, z) => {
    try {
      const data = JSON.parse(body); let changed = false;
      const walk = (v) => {
        if (!v || typeof v !== "object") return;
        if (Array.isArray(v)) return v.forEach(walk);
        const t = Array.isArray(v["@type"]) ? v["@type"] : [v["@type"]];
        if (t.includes("Product")) { v.image = url; changed = true; }
        Object.values(v).forEach(walk);
      };
      walk(data); return changed ? a + "\n" + JSON.stringify(data) + "\n" + z : all;
    } catch { return all; }
  });
}
for (const catalog of names.filter((n) => n.startsWith("CAT-") && n.endsWith(".html"))) {
  const sku = catalog.slice(4, -5), product = byName.get(sku);
  if (!product) continue;
  report.pairs++;
  const pp = join(dir, product), cp = join(dir, catalog);
  let [p, c] = await Promise.all([readFile(pp, "utf8"), readFile(cp, "utf8")]);
  let url = getHero(p);
  const catalogUrl = getHero(c);
  if (!url) {
    // Backfill a missing product hero from its paired catalog page only when the
    // image URL itself contains this exact part number. This permits verified SKU-
    // keyed supplier images, while rejecting generic/category images.
    if (catalogUrl && catalogImageMatchesSku(catalogUrl, sku)) {
      url = catalogUrl;
      p = setMeta(setMeta(setJsonLd(setHero(p, url, sku), url), "og:image", url, "property"), "twitter:image", url, "name");
      await writeFile(pp, p);
      report.productPagesUpdatedFromOfficialCatalog++;
    } else {
      report.skippedNoProductImage++;
      if (!catalogUrl) report.bothMissing++;
      continue;
    }
  }
  const old = c;
  p = setMeta(setMeta(setJsonLd(setHero(p, url, sku), url), "og:image", url, "property"), "twitter:image", url, "name");
  c = setMeta(setMeta(setJsonLd(setHero(c, url, "CAT-" + sku), url), "og:image", url, "property"), "twitter:image", url, "name");
  await Promise.all([writeFile(pp, p), c !== old ? writeFile(cp, c) : Promise.resolve()]);
  if (c !== old) report.catalogPagesUpdated++;
}
console.log(JSON.stringify(report, null, 2));
