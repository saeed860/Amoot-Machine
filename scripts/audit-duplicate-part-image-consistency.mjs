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
  for (const match of html.matchAll(/<img\b[^>]*?src=["']([^"']+)["'][^>]*>/gi)) {
    const url = decode(match[1]);
    if (/^https?:\/\//i.test(url)) urls.push(url);
  }
  return [...new Set(urls)];
}

function heroUrl(html) {
  const match = html.match(/<img\b[^>]*class=["'][^"']*hero-img[^"']*["'][^>]*src=["']([^"']+)["']/i)
    || html.match(/<img\b[^>]*src=["']([^"']+)["'][^>]*class=["'][^"']*hero-img[^"']*["']/i);
  return match ? decode(match[1]) : "";
}

function metaUrl(html, property) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  const tag = tags.find((item) => item.match(/(?:property|name)=["']([^"']+)["']/i)?.[1] === property);
  const value = tag?.match(/content=["']([^"']+)["']/i)?.[1] || "";
  return decode(value);
}

function jsonLdImages(html) {
  const output = [];
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(match[1]);
      const visit = (value) => {
        if (!value || typeof value !== "object") return;
        if (Array.isArray(value)) return value.forEach(visit);
        if (value.image) {
          const images = Array.isArray(value.image) ? value.image : [value.image];
          for (const image of images) if (typeof image === "string") output.push(decode(image));
        }
        Object.values(value).forEach(visit);
      };
      visit(data);
    } catch {}
  }
  return [...new Set(output.filter((url) => /^https?:\/\//i.test(url)))];
}

for (const [catalogName, catalogFile] of byName) {
  if (!catalogName.startsWith("CAT-")) continue;
  const partNumber = catalogName.slice(4);
  const productFile = byName.get(partNumber);
  if (!productFile) continue;

  const [productHtml, catalogHtml] = await Promise.all([
    readFile(join(itemDir, productFile), "utf8"),
    readFile(join(itemDir, catalogFile), "utf8")
  ]);

  const productHero = heroUrl(productHtml);
  const catalogHero = heroUrl(catalogHtml);
  const productImages = new Set([...allImageUrls(productHtml), ...jsonLdImages(productHtml)]);
  const catalogJsonLd = jsonLdImages(catalogHtml);
  const catalogHeroInProductGallery = Boolean(catalogHero && productImages.has(catalogHero));
  const productJsonLd = jsonLdImages(productHtml);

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
    partNumber,
    productPage: "parts/items/" + productFile,
    catalogPage: "parts/items/" + catalogFile,
    sameHero,
    galleryCompatible,
    metadataConsistent,
    status: galleryCompatible && metadataConsistent ? "PASS" : "MISMATCH",
    productHero,
    catalogHero,
    catalogHeroInProductGallery
  });
}

await mkdir(reportDir, { recursive: true });
const summary = {
  generatedAt: new Date().toISOString(),
  productPagesScanned: files.length,
  duplicatePartNumberPairs: pairs.length,
  pass: pairs.filter((pair) => pair.status === "PASS").length,
  mismatch: pairs.filter((pair) => pair.status !== "PASS").length,
  missingProductHero: pairs.filter((pair) => !pair.productHero).length,
  missingCatalogHero: pairs.filter((pair) => !pair.catalogHero).length,
  missingBothHeroes: pairs.filter((pair) => !pair.productHero && !pair.catalogHero).length,
  catalogHeroNotInProductGallery: pairs.filter((pair) => Boolean(pair.catalogHero) && !pair.galleryCompatible).length,
  metadataMismatch: pairs.filter((pair) => !pair.metadataConsistent).length,
  rule: "For each CAT-<part-number> page paired with <part-number>, catalog hero must equal product hero or appear in the product page image set; each page's OG/Twitter and Product JSON-LD image must agree with its own hero."
};

await writeFile(join(reportDir, "duplicate-part-image-consistency.json"), JSON.stringify({ summary, pairs }, null, 2) + "\n");
const fields = ["status", "partNumber", "productPage", "catalogPage", "sameHero", "galleryCompatible", "metadataConsistent", "productHero", "catalogHero"];
const csv = (value) => '"' + String(value ?? "").replaceAll('"', '""').replace(/[\r\n]+/g, " ").trim() + '"';
await writeFile(
  join(reportDir, "duplicate-part-image-consistency.csv"),
  "\uFEFF" + [fields, ...pairs.map((pair) => fields.map((field) => pair[field]))].map((row) => row.map(csv).join(",")).join("\n") + "\n"
);

console.log(JSON.stringify(summary, null, 2));
if (summary.mismatch > 0) console.warn(`AUDIT WARNING: ${summary.mismatch} of ${summary.duplicatePartNumberPairs} pairs need image review. Reports were written; audit remains non-blocking so CI can upload and retain the findings.`);
