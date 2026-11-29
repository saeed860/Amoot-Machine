#!/usr/bin/env node
import "dotenv/config";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { DeepSeekClient } from "../src/deepseek-client.js";

const prisma = new PrismaClient();
const client = new DeepSeekClient();

function arg(name, fallback) {
  const i = process.argv.indexOf("--" + name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const limit = Math.max(1, Math.min(100, Number(arg("limit", "100"))));
const offset = Math.max(0, Number(arg("offset", "0")));
const outputPath = resolve(arg("output", "research/deepseek/batch-001.jsonl"));

const sleep = ms => new Promise(resolveSleep => setTimeout(resolveSleep, ms));
const fatal = error => [401, 402, 403].includes(error?.status) || error?.code === "MISSING_API_KEY";

async function withRetry(fn, label) {
  let last;
  for (let attempt = 0; attempt < 5; attempt++) {
    try { return await fn(); }
    catch (error) {
      last = error;
      if (fatal(error)) throw error;
      if (attempt === 4) break;
      const delay = Math.min(30000, 1500 * (2 ** attempt));
      console.log("RETRY " + label + " in " + delay + "ms: " + String(error.message).slice(0, 160));
      await sleep(delay);
    }
  }
  throw last;
}

function imageUrls(markdown) {
  const found = new Set();
  const patterns = [
    /!\\[[^\\]]*\\]\\((https?:\\/\\/[^)\\s]+)(?:\\s+"[^"]*")?\\)/gi,
    /<img\\b[^>]*?\\bsrc=["'](https?:\\/\\/[^"']+)["']/gi
  ];
  for (const pattern of patterns) {
    for (const match of String(markdown || "").matchAll(pattern)) {
      try {
        const url = new URL(match[1]);
        if (["http:", "https:"].includes(url.protocol)) found.add(url.toString());
      } catch {}
    }
  }
  return [...found].slice(0, 12);
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing in api/.env.");
  if (!process.env.DEEPSEEK_API_KEY) throw new Error("DEEPSEEK_API_KEY is missing in api/.env.");

  await mkdir(dirname(outputPath), { recursive: true });
  let completed = new Set();
  try {
    const old = await readFile(outputPath, "utf8");
    for (const line of old.split(/\\r?\\n/)) {
      if (!line.trim()) continue;
      try {
        const row = JSON.parse(line);
        if (row.status === "RESEARCH_ONLY_NOT_IMPORTED" && row.product?.sku) completed.add(row.product.sku);
      } catch {}
    }
  } catch {}

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      OR: [{ imageUrl: null }, { priceIrr: null }]
    },
    orderBy: { sku: "asc" },
    skip: offset,
    take: limit,
    select: { sku: true, name: true, brand: true, category: true, machineModel: true, description: true, imageUrl: true, priceIrr: true }
  });

  console.log("DEEPSEEK BATCH | requested=" + limit + " | selected=" + products.length + " | offset=" + offset);
  console.log("Already checkpointed: " + completed.size);
  let done = 0, failed = 0;

  for (const row of products) {
    if (completed.has(row.sku)) { done++; continue; }
    const product = {
      sku: row.sku, name: row.name, brand: row.brand || "Caterpillar",
      category: row.category, machineModel: row.machineModel || null,
      description: row.description || null,
      existingImageUrl: row.imageUrl || null,
      existingPriceIrr: row.priceIrr == null ? null : String(row.priceIrr)
    };

    try {
      console.log("[" + (done + failed + 1) + "/" + products.length + "] " + product.sku + " | " + product.name);
      const tasks = [
        { kind: "price", query: '"' + product.sku + '" Caterpillar genuine aftermarket spare part price supplier USD' },
        { kind: "image", query: '"' + product.sku + '" Caterpillar spare part exact product image photo' }
      ];
      const searches = await Promise.all(tasks.map(async task => ({
        kind: task.kind, query: task.query,
        ...(await withRetry(() => client.search(task.query, { count: 5, needContent: true, oriQuestion: product.sku }), task.kind + " search " + product.sku))
      })));

      const seen = new Set();
      const sources = [];
      for (const group of searches) {
        for (const item of (group.results || []).slice(0, 3)) {
          if (!item.url || seen.has(item.url)) continue;
          seen.add(item.url);
          sources.push({
            kind: group.kind, title: item.title || "", url: item.url,
            date: item.date || null, authority: item.authority ?? null,
            snippet: item.snippet || "", searchContent: item.content || ""
          });
        }
      }

      const fetched = await Promise.all(sources.slice(0, 6).map(async source => {
        try {
          const page = await withRetry(() => client.fetchPage(source.url), "fetch " + product.sku);
          return { ...source, pageTitle: page.title || source.title, pageContent: String(page.content || "").slice(0, 14000) };
        } catch (error) {
          if (fatal(error)) throw error;
          return { ...source, fetchError: error.message };
        }
      }));

      const candidates = [...new Set(fetched.flatMap(source => imageUrls(source.pageContent)))].slice(0, 8);
      const evidence = {
        product,
        searches: searches.map(group => ({
          kind: group.kind, query: group.query,
          results: (group.results || []).map(item => ({
            title: item.title, url: item.url, date: item.date,
            authority: item.authority, snippet: item.snippet, content: item.content
          }))
        })),
        pages: fetched.map(({ kind, title, url, date, authority, snippet, pageTitle, pageContent, fetchError }) =>
          ({ kind, title, url, date, authority, snippet, pageTitle, pageContent, fetchError }))
      };

      const content = [{
        type: "text",
        text: [
          "Research ONLY price offers and exact product-image sources for this industrial spare part. Return one valid JSON object only.",
          "Do not perform a broad technical inspection. Do not invent prices, currencies, sellers, availability, or image matches.",
          "For each price preserve amount, currency, unit, seller, availability, date and exact source URL. Keep OEM genuine and aftermarket offers separate.",
          "For images, only mark verified=true if the image is clearly the exact part, not a generic machine or category image. Otherwise keep verified=false.",
          "If no public price or exact image is found, return null/empty arrays. Do not reuse a different part's image.",
          "Required keys: product, price_offers, image_candidates, overall_confidence, requires_human_review.",
          "Product: " + JSON.stringify(product),
          "Direct image candidates extracted from fetched pages: " + JSON.stringify(candidates),
          "Source evidence: " + JSON.stringify(evidence)
        ].join("\\n")
      }];
      for (const url of candidates.slice(0, 3)) content.push({ type: "image_url", image_url: { url, detail: "low" } });

      const completion = await withRetry(() => client.chatCompletion([
        { role: "system", content: "You are a cautious industrial spare-parts price and image researcher. Evidence over plausibility. Never fabricate." },
        { role: "user", content }
      ], {
        response_format: { type: "json_object" },
        thinking: { type: "disabled" },
        temperature: 0.1,
        max_tokens: 4000
      }), "analysis " + product.sku);

      const raw = completion?.choices?.[0]?.message?.content;
      if (!raw) throw new Error("DeepSeek returned no analysis.");
      const analysis = JSON.parse(raw);
      const result = {
        status: "RESEARCH_ONLY_NOT_IMPORTED",
        generatedAt: new Date().toISOString(),
        provider: "DeepSeek API",
        model: completion.model || client.model,
        usage: completion.usage || null,
        product,
        analysis,
        evidence: fetched.map(source => ({
          kind: source.kind, title: source.pageTitle || source.title,
          url: source.url, date: source.date, authority: source.authority,
          fetchError: source.fetchError || null
        })),
        imageUrlsFoundInFetchedPages: candidates
      };
      await appendFile(outputPath, JSON.stringify(result) + "\\n", "utf8");
      completed.add(product.sku);
      done++;
      console.log("PASS " + product.sku + " | price offers=" + (analysis.price_offers?.length || 0) + " | image candidates=" + (analysis.image_candidates?.length || 0));
    } catch (error) {
      if (fatal(error)) throw error;
      failed++;
      const failure = {
        status: "RESEARCH_FAILED_CONTINUE",
        generatedAt: new Date().toISOString(),
        product,
        error: String(error.message || error).slice(0, 500)
      };
      await appendFile(outputPath, JSON.stringify(failure) + "\\n", "utf8");
      console.log("FAIL-CONTINUE " + product.sku + " | " + failure.error);
    }
  }

  console.log("BATCH RESULT | selected=" + products.length + " | completed=" + done + " | failed=" + failed + " | checkpoint=" + outputPath);
  console.log("Database: NOT MODIFIED");
  if (products.length < limit) console.log("NOTE: fewer than " + limit + " eligible ACTIVE products remain at this offset.");
}

main().catch(error => {
  console.error("BATCH STOPPED: " + String(error.message || error));
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect().catch(() => {});
});
