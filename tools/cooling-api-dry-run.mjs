import fs from "node:fs/promises";

const config = await fs.readFile("api-config.js", "utf8");
const base = config.match(/AMOOT_API_BASE_URL\\s*=\\s*["']([^"']+)/)?.[1];
const key = config.match(/AMOOT_SUPABASE_ANON_KEY\\s*=\\s*["']([^"']+)/)?.[1];
if (!base || !key) throw Error("API config missing in api-config.js");

const headers = { apikey: key, authorization: "Bearer " + key };
const products = [], parts = [];
for (let page = 0; page <= 200; page++) {
  const url = new URL(base.replace(/\\/$/, "") + "/api/seo-catalog");
  url.searchParams.set("page", String(page));
  url.searchParams.set("pageSize", "300");
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error("API HTTP " + response.status);
  const data = await response.json();
  products.push(...(data.products || []));
  parts.push(...(data.parts || []));
  console.log("Page", page, "| products", products.length, "| parts", parts.length);
  if (!data.hasMore) break;
  if (page === 200) throw Error("Pagination limit reached");
}

const clean = v => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim();
const slug = v => clean(v).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
const unique = new Map();

for (const p of products) {
  const sku = clean(p.sku), name = clean(p.name), desc = clean(p.description);
  const hasImage = /^https?:\\/\\//i.test(String(p.imageUrl || ""));
  if (sku && name && (desc.length >= 120 ||
    (hasImage && clean(p.machineModel).length >= 2 &&
     clean(p.brand).length >= 2 && clean(p.category).length >= 3))) {
    unique.set(slug(sku), { ...p, sku });
  }
}
for (const p of parts) {
  const sku = clean(p.sku), name = clean(p.name), desc = clean(p.description);
  if (!sku || !name || p.verificationStatus !== "REFERENCE") continue;
  if (!(desc.length >= 110 ||
    (clean(p.machineModel).length > 0 &&
     Object.keys(p.specifications || {}).length >= 2))) continue;
  const id = slug(sku), old = unique.get(id);
  unique.set(id, old ? { ...p, ...old } : { ...p, sku });
}

const items = [...unique.values()];
const tests = {
  bearings: p => /bearing|یاتاقان|بلبرینگ|رولبرینگ/i.test(clean(p.name) + " " + clean(p.category)),
  filters: p => /filter|filtration|فیلتر/i.test(clean(p.name) + " " + clean(p.category)),
  turbo: p => /turbocharger|turbo assembly|turbo|توربوشارژ|توربو/i.test(clean(p.name) + " " + clean(p.category)),
  fuel: p => /injector|fuel pump|fuel filter|fuel rail|fuel line|fuel system|انژکتور|پمپ سوخت|سوخت.?رسانی/i.test(clean(p.name) + " " + clean(p.category)),
  hydraulic: p => /hydraulic|هیدرولیک/i.test(clean(p.name) + " " + clean(p.category)),
  cooling: p =>
    /water pump|oil cooler|heat exchanger|radiator|thermostat|coolant|cooling fan|واترپمپ|پمپ آب|رادیاتور|ترموستات|خنک.?کن|مبدل حرارتی|کولر روغن/i.test(clean(p.name)) ||
    /water pump|oil cooler|heat exchanger|radiator|thermostat|coolant system|cooling|خنک.?کن|سیستم خنک.?کاری|واترپمپ|پمپ آب|رادیاتور|ترموستات|مبدل حرارتی|کولر روغن/i.test(clean(p.category)),
  engine: p => !/pilot control valve|control valve|hydraulic valve/i.test(clean(p.name)) &&
    /piston|piston ring|cylinder liner|cylinder pack|camshaft|crankshaft|valve|پیستون|سیلندر|میل.?لنگ|میل.?بادامک|سوپاپ|رینگ موتور/i.test(clean(p.name) + " " + clean(p.category)),
  gasket: p => /gasket|seal|o-ring|oring|آب.?بند|اورینگ|sealing washer/i.test(clean(p.name) + " " + clean(p.category)),
  marine: p => /marine|دریایی|generator set|generator engine|ژنراتور/i.test(clean(p.name) + " " + clean(p.category))
};

const priority = ["bearings", "filters", "turbo", "fuel", "hydraulic"];
const assigned = new Set();
for (const category of priority) {
  for (const p of items) if (!assigned.has(p.sku) && tests[category](p)) assigned.add(p.sku);
}
const cooling = items.filter(p => !assigned.has(p.sku) && tests.cooling(p));
const overlap = cooling.filter(p => tests.engine(p) || tests.gasket(p) || tests.marine(p));

const csvCell = v => '"' + String(v ?? "").replaceAll('"', '""').replace(/[\\r\\n]+/g, " ") + '"';
const rows = [
  ["sku","name","api_category","cooling_name_match","cooling_category_match","later_category_overlap","overlap_type"],
  ...cooling.map(p => {
    const name = clean(p.name), category = clean(p.category);
    const types = [
      tests.engine(p) ? "engine-internals" : "",
      tests.gasket(p) ? "gaskets-seals" : "",
      tests.marine(p) ? "marine-engine" : ""
    ].filter(Boolean).join(";");
    return [
      p.sku, name, category,
      /water pump|oil cooler|heat exchanger|radiator|thermostat|coolant|cooling fan|واترپمپ|پمپ آب|رادیاتور|ترموستات|خنک.?کن|مبدل حرارتی|کولر روغن/i.test(name) ? "YES" : "NO",
      /water pump|oil cooler|heat exchanger|radiator|thermostat|coolant system|cooling|خنک.?کن|سیستم خنک.?کاری|واترپمپ|پمپ آب|رادیاتور|ترموستات|مبدل حرارتی|کولر روغن/i.test(category) ? "YES" : "NO",
      types ? "YES" : "NO", types
    ];
  })
];
await fs.writeFile("cooling-api-dry-run.csv",
  "\\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\\n") + "\\n");

console.log("\\n========== FINAL REPORT ==========");
console.log("API products:", products.length);
console.log("API reference parts:", parts.length);
console.log("Eligible unique SKUs:", items.length);
console.log("Cooling candidates:", cooling.length);
console.log("Overlap with later categories:", overlap.length);
console.log("CSV rows:", rows.length - 1);
console.log("Output: /root/Amoot-Machine/cooling-api-dry-run.csv");
console.log("\\n========== COOLING PRODUCTS ==========");
for (const p of cooling) console.log(p.sku, "|", clean(p.name), "|", clean(p.category));
console.log("\\n========== OVERLAPS ==========");
for (const p of overlap) console.log(p.sku, "|", clean(p.name), "|", clean(p.category));
console.log("\\nPASS: READ-ONLY DRY RUN COMPLETED");
