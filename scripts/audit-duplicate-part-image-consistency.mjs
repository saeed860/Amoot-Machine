import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";

const itemDir = join(process.cwd(), "parts", "items");
const reportDir = join(process.cwd(), "research", "image-audit");
const files = (await readdir(itemDir)).filter((name) => name.endsWith(".html"));
const byName = new Map(files.map((name) => [basename(name, ".html"), name]));
const pairs = [];

const decode = (value) => value.replaceAll("&amp;", "&").replaceAll("&#38;", "&").trim();

function allImageUrls(html) {
  const urls = [];
  for (const m of html.matchAll(/<img\b[^>]*?src=["']([^"']+)["'][^>]*>/gi)) {
    const url = decode(m[1]);
    if (/^https?:\/\//i.test(url)) urls.push(url);
  }
  return [...new Set(urls)];
}
function heroUrl(html) {
  const m = html.match(/<img\b[^>]*class=["'][^"']*hero-img[^"']*["'][^>]*src=["']([^"']+)["']/i)
    || html.match(/<img\b[^>]*src=["']([^"']+)["'][^>]*class=["'][^"']*hero-img[^"']*["']/i);
  return m ? decode(m[1]) : "";
}
function metaUrl(html, property) {
  const tags = html.match(/<meta\\b[^>]*>/gi) || [];
  const tag = tags.find((item) => {
    const key = item.match(/(?:property|name)=["']([^"']+)["']/i)?.[1];
    return key === property;
  });
  const value = tag?.match(/content=["']([^"']+)["']/i)?.[1] || "";
  return decode(value);
}
function jsonLdImages(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      const visit = (value) => {
        if (!value || typeof value !== "object") return;
        if (Array.isArray(value)) return value.forEach(visit);
        if (value.image) {
          const imgs = Array.isArray(value.image) ? value.image : [value.image];
          for (const img of imgs) if (typeof img === "string") out.push(decode(img));
        }
        Object.values(value).forEach(visit);
      };
      visit(data);
    } catch {}
  }
  return [...new Set(out.filter((x) => /^https?:\/\//i.test(x)))];
}

for (const [name, catalogFile] of byName) {
  if (!name.startsWith("CAT-")) continue;
  const baseName = name.slice(4);
  const productFile = byName.get(baseName);
  if (!productFile) continue;
  const [productHtml, catalogHtml] = await Promise.all([
    readFile(join(itemDir, productFile), "utf8"),
    readFile(join(itemDir, catalogFile), "utf8")
  ]);
  const productHero = heroUrl(productHtml);
  const catalogHero = heroUrl(catalogHtml);
  const productImages = new Set([...allImageUrls(productHtml), ...jsonLdImages(productHtml)]);
  const catalogImages = new Set([...allImageUrls(catalogHtml), ...jsonLdImages(catalogHtml)]);
  const catalogHeroInProductGallery = Boolean(catalogHero && productImages.has(catalogHero));
  const productHeroInCatalogGallery = Boolean(productHero && catalogImages.has(productHero));
  const productJsonLd = jsonLdImages(productHtml);
  const catalogJsonLd = jsonLdImages(catalogHtml);
  const metadataConsistent =
    Boolean(productHero && catalogHero) &&
    metaUrl(productHtml, "og:image") === productHero &&
    metaUrl(productHtml, "twitter:image") === productHero &&
    metaUrl(catalogHtml, "og:image") === catalogHero &&
    metaUrl(catalogHtml, "twitter:image") === catalogHero &&
    (!productJsonLd.length || productJsonLd.includes(productHero)) &&
    (!catalogJsonLd.length || catalogJsonLd.includes(catalogHero));
  const sameHero = productHero === catalogHero;
  const galleryCompatible = sameHero || catalogHeroInProductGallery;
  pairs.push({
    partNumber: baseName,
    productPage: "parts/items/" + productFile,
    catalogPage: "parts/items/" + catalogFile,
    sameHero,
    galleryCompatible,
    metadataConsistent,
    status: galleryCompatible && metadataConsistent ? "PASS" : "MISMATCH",
    productHero,
    catalogHero,
    catalogHeroInProductGallery,
    productHeroInCatalogGallery
  });
}

await mkdir(reportDir, { recursive: true });
const summary = {
  generatedAt: new Date().toISOString(),
  productPagesScanned: files.length,
  duplicatePartNumberPairs: pairs.length,
  pass: pairs.filter((p) => p.status === "PASS").length,
  mismatch: pairs.filter((p) => p.status !== "PASS").length,
  rule: "For each CAT-<part-number> page paired with <part-number>, the catalog hero must equal the product hero or appear in the product page image set; each page's OG/Twitter and Product JSON-LD image must agree with its own hero."
};
await writeFile(join(reportDir, "duplicate-part-image-consistency.json"), JSON.stringify({ summary, pairs }, null, 2) + "\n");
const fields = ["status", "partNumber", "productPage", "catalogPage", "sameHero", "galleryCompatible", "metadataConsistent", "productHero", "catalogHero"];
const csv = (v) => '"' + String(v ?? "").replaceAll('"', '""').replace(/[\r\n]+/g, " ").trim() + '"';
await writeFile(join(reportDir, "duplicate-part-image-consistency.csv"),
  "\uFEFF" + [fields, ...pairs.map((p) => fields.map((f) => p[f]))].map((row) => row.map(csv).join(",")).join("\n") + "\n");
console.log(JSON.stringify(summary, null, 2));
if (summary.mismatch > 0) process.exitCode = 1;
