import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, relative } from "node:path";
import { spawn } from "node:child_process";

function parseCsv(input) {
  const rows = [];
  let row = [], field = "", quoted = false;
  const source = input.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field.replace(/\r$/, "")); if (row.some(v => v.trim())) rows.push(row); row = []; field = ""; }
    else field += ch;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); if (row.some(v => v.trim())) rows.push(row); }
  if (!rows.length) return [];
  const headers = rows.shift().map(h => h.trim());
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""])));
}

const args = Object.fromEntries(process.argv.slice(2).map(arg => {
  const [key, ...value] = arg.replace(/^--/, "").split("=");
  return [key, value.join("=")];
}));
const inputPath = resolve(process.cwd(), args.input || "../research/image-audit/p1-batch-012.csv");
const offset = Math.max(0, Number(args.offset || 0));
const limit = Math.min(Math.max(Number(args.limit || 50), 1), 100);
const pages = Math.min(Math.max(Number(args.pages || 6), 1), 12);
const rows = parseCsv(await readFile(inputPath, "utf8"));
const selected = rows.slice(offset, offset + limit);
if (!selected.length) throw new Error(`No rows selected from ${inputPath} at offset ${offset}`);

const batchName = args.name || inputPath.split(/[\\/]/).pop().replace(/\.csv$/i, "");
const outputDir = resolve(process.cwd(), args["output-dir"] || `../research/groq/batches/${batchName}`);
await mkdir(outputDir, { recursive: true });
const manifestPath = resolve(outputDir, "manifest.json");
const manifest = {
  schemaVersion: 1,
  status: "RUNNING",
  startedAt: new Date().toISOString(),
  input: inputPath,
  offset,
  limit,
  pagesPerProduct: pages,
  requested: selected.length,
  completed: [],
  failed: [],
  policy: "Research only; no production database or catalog writes.",
};
const save = () => writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
let interrupted = false;
process.on("SIGINT", () => { interrupted = true; });

async function runOne(item, index) {
  const sku = String(item.sku || item.part_number || item.partNumber || "").trim();
  const name = String(item.name || item.title || item.description || "").trim();
  if (!sku) throw new Error("CSV row has no sku/part_number field");
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [
      "scripts/groq-amoot-pilot.mjs",
      `--sku=${sku}`,
      `--name=${name || sku}`,
      `--pages=${pages}`,
      `--output-dir=${relative(process.cwd(), outputDir)}`,
    ], { cwd: process.cwd(), env: process.env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", chunk => { stdout += chunk.toString(); });
    child.stderr.on("data", chunk => { stderr += chunk.toString(); });
    child.on("error", rejectPromise);
    child.on("close", code => {
      if (code === 0) resolvePromise({ index, sku, name, stdout: stdout.trim() });
      else rejectPromise(new Error(`SKU ${sku} exited ${code}: ${stderr.slice(-1200)}`));
    });
  });
}

await save();
for (let i = 0; i < selected.length; i += 1) {
  if (interrupted) break;
  const item = selected[i];
  const sku = String(item.sku || item.part_number || item.partNumber || "").trim();
  try {
    const result = await runOne(item, offset + i);
    manifest.completed.push({ index: offset + i, sku, name: result.name, finishedAt: new Date().toISOString() });
    console.log(`PASS ${i + 1}/${selected.length} ${sku}`);
  } catch (error) {
    manifest.failed.push({ index: offset + i, sku, error: error.message, failedAt: new Date().toISOString() });
    console.error(`FAIL ${i + 1}/${selected.length} ${sku}: ${error.message}`);
  }
  manifest.updatedAt = new Date().toISOString();
  await save();
}
manifest.status = interrupted ? "INTERRUPTED_CHECKPOINT_SAVED" : manifest.failed.length ? "COMPLETED_WITH_ERRORS" : "COMPLETED";
manifest.finishedAt = new Date().toISOString();
await save();
console.log(JSON.stringify({
  status: manifest.status,
  requested: manifest.requested,
  completed: manifest.completed.length,
  failed: manifest.failed.length,
  manifest: manifestPath,
}, null, 2));
