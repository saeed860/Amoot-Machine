#!/usr/bin/env node
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { DeepSeekClient } from "../src/deepseek-client.js";

function arg(name, fallback) {
  const index = process.argv.indexOf("--" + name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const product = {
  sku: arg("sku", "195-0329"),
  name: arg("name", "LINES GP-ENGINE OIL"),
  machineModel: arg("model", "C9 Marine Auxiliary / Gen Set"),
  brand: arg("brand", "Caterpillar")
};
const outputPath = resolve(arg("output", "research/deepseek/pilot-" + product.sku.replace(/[^a-zA-Z0-9_-]/g, "_") + ".json"));
const client = new DeepSeekClient();

function extractImageUrls(markdown) {
  const found = new Set();
  const patterns = [
    /!\[[^\]]*\]\((https?:\/\/[^)\s]+)(?:\s+"[^"]*")?\)/gi,
    /<img\b[^>]*?\bsrc=["'](https?:\/\/[^"']+)["']/gi
  ];
  for (const pattern of patterns) {
    for (const match of markdown.matchAll(pattern)) {
      try {
        const url = new URL(match[1]);
        if (["http:", "https:"].includes(url.protocol)) found.add(url.toString());
      } catch {}
    }
  }
  return [...found].slice(0, 12);
}

async function main() {
  if (!process.env.DEEPSEEK_API_KEY) {
    console.error("SETUP_REQUIRED: Create a DeepSeek API key and set DEEPSEEK_API_KEY. Never paste the key into source code or chat.");
    process.exitCode = 2;
    return;
  }

  const searchTasks = [
    {
      kind: "technical_specs",
      query: '"' + product.sku + '" "' + product.name + '" ' + product.brand + " " + product.machineModel
    },
    {
      kind: "current_prices",
      query: '"' + product.sku + '" price supplier China OR aftermarket'
    },
    {
      kind: "product_images",
      query: '"' + product.sku + '" ' + product.brand + " part product image"
    }
  ];

  console.log("DEEPSEEK PILOT | " + product.sku);
  const searches = await Promise.all(searchTasks.map(async task => ({
    kind: task.kind,
    query: task.query,
    ...(await client.search(task.query, { count: 5, needContent: true, oriQuestion: product.sku }))
  })));

  const seen = new Set();
  const sourceList = [];
  for (const group of searches) {
    for (const item of (group.results || []).slice(0, 3)) {
      if (!item.url || seen.has(item.url)) continue;
      seen.add(item.url);
      sourceList.push({
        kind: group.kind,
        title: item.title || "",
        url: item.url,
        date: item.date || null,
        authority: item.authority ?? null,
        snippet: item.snippet || "",
        searchContent: item.content || ""
      });
    }
  }

  const fetched = await Promise.all(sourceList.slice(0, 7).map(async source => {
    try {
      const page = await client.fetchPage(source.url);
      return { ...source, pageTitle: page.title || source.title, pageContent: String(page.content || "").slice(0, 18000) };
    } catch (error) {
      return { ...source, fetchError: error.message };
    }
  }));

  const imageCandidates = [...new Set(fetched.flatMap(source => extractImageUrls(source.pageContent || "")))].slice(0, 5);
  const evidenceText = JSON.stringify({
    product,
    searchResults: searches.map(group => ({
      kind: group.kind,
      query: group.query,
      results: (group.results || []).map(item => ({
        title: item.title, url: item.url, date: item.date, authority: item.authority,
        snippet: item.snippet, summary: item.summary, content: item.content
      }))
    })),
    fetchedPages: fetched.map(({ kind, title, url, date, authority, snippet, pageTitle, pageContent, fetchError }) =>
      ({ kind, title, url, date, authority, snippet, pageTitle, pageContent, fetchError }))
  });

  const userContent = [{
    type: "text",
    text: [
      "Research this exact industrial spare part for Amoot Machine. Return one valid JSON object only.",
      "Do not invent or infer unsupported facts. Distinguish OEM-confirmed, aftermarket, and unverified claims.",
      "For prices, preserve amount, currency, unit, seller, stock/availability, page date and URL; never convert currencies or calculate an Amoot retail price.",
      "For technical specs, include only evidence-backed part name, engine/model compatibility, assembly position, dimensions/material if explicitly sourced, and OEM/cross-reference numbers.",
      "For images, evaluate only the supplied candidate image URLs and identify which appear to show this exact part; otherwise set verified=false. Do not claim an image is exact based on a generic engine photo.",
      "Include source URLs for every material claim. Missing data must be null or an empty array.",
      "Required JSON keys: product, technical, compatibility, price_offers, image_candidates, risks, overall_confidence, requires_human_review.",
      "Product input: " + JSON.stringify(product),
      "Candidate direct image URLs: " + JSON.stringify(imageCandidates),
      "Web evidence: " + evidenceText
    ].join("\n")
  }];
  for (const url of imageCandidates.slice(0, 3)) {
    userContent.push({ type: "image_url", image_url: { url, detail: "low" } });
  }

  const completion = await client.chatCompletion([
    { role: "system", content: "You are a cautious industrial parts research analyst. Evidence over plausibility. Never fabricate prices, part compatibility, or exact image matches." },
    { role: "user", content: userContent }
  ], {
    response_format: { type: "json_object" },
    thinking: { type: "disabled" },
    temperature: 0.1,
    max_tokens: 6000
  });

  const message = completion?.choices?.[0]?.message?.content;
  if (!message) throw new Error("DeepSeek returned no research content.");
  let analysis;
  try { analysis = JSON.parse(message); } catch { throw new Error("DeepSeek response was not valid JSON."); }

  const result = {
    status: "RESEARCH_ONLY_NOT_IMPORTED",
    generatedAt: new Date().toISOString(),
    provider: "DeepSeek API",
    model: completion.model || client.model,
    usage: completion.usage || null,
    product,
    analysis,
    evidence: fetched.map(source => ({
      kind: source.kind, title: source.pageTitle || source.title, url: source.url,
      date: source.date, authority: source.authority, fetchError: source.fetchError || null
    })),
    imageUrlsFoundInFetchedPages: imageCandidates
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(result, null, 2) + "\n", "utf8");
  console.log("PASS: DeepSeek chat + Search + Fetch completed.");
  console.log("Sources fetched: " + fetched.filter(x => x.pageContent).length + "/" + fetched.length);
  console.log("Image URL candidates: " + imageCandidates.length);
  console.log("Output: " + outputPath);
  console.log("Database: NOT MODIFIED");
}

main().catch(error => {
  console.error("FAIL: " + error.message);
  process.exitCode = 1;
});
