import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "diagram-catalog.js");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(catalogPath, "utf8"), context, { timeout: 1000 });
const entries = Array.isArray(context.window.AMOOT_DIAGRAM_CATALOG) ? context.window.AMOOT_DIAGRAM_CATALOG : [];
const errors = [];
const add = (index, message) => errors.push("entry " + (index + 1) + ": " + message);
const norm = value => String(value ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

entries.forEach((entry, index) => {
  if (!entry || typeof entry !== "object") return add(index, "record must be an object");
  for (const field of ["title", "group", "modelLabel"]) {
    if (!String(entry[field] ?? "").trim()) add(index, field + " is required");
  }
  if (entry.assetType !== "ORIGINAL_AMOOT") add(index, "assetType must be ORIGINAL_AMOOT");
  if (!["EXPLODED", "SCHEMATIC"].includes(entry.diagramType)) add(index, "diagramType must be EXPLODED or SCHEMATIC");
  if (entry.rights?.status !== "AMOOT_CREATED") add(index, "rights.status must be AMOOT_CREATED");
  if (entry.review?.status !== "VERIFIED") add(index, "review.status must be VERIFIED");
  if (!Array.isArray(entry.review?.evidenceRefs) || entry.review.evidenceRefs.length === 0) {
    add(index, "at least one review evidenceRef is required");
  } else {
    entry.review.evidenceRefs.forEach(reference => {
      const id = String(reference ?? "").trim();
      if (!/^[A-Z0-9][A-Z0-9._-]{2,100}$/i.test(id)) {
        add(index, "invalid evidence reference ID: " + id);
        return;
      }
      const evidencePath = path.join(root, "docs", "diagram-evidence", id + ".md");
      if (!fs.existsSync(evidencePath) || !fs.statSync(evidencePath).isFile()) {
        add(index, "evidence record does not exist: docs/diagram-evidence/" + id + ".md");
      }
    });
  }
  if (!Array.isArray(entry.models) || !entry.models.some(value => norm(value))) add(index, "models must contain an exact model label");
  if (!Array.isArray(entry.serialPrefixes) || !entry.serialPrefixes.some(value => norm(value))) add(index, "serialPrefixes must contain a verified prefix");
  const image = String(entry.imageUrl ?? "");
  const extension = image.toLowerCase().split(".").pop();
  if (!image.startsWith("assets/owned-diagrams/") || !["svg", "png", "jpg", "jpeg", "webp"].includes(extension) || image.includes("..")) {
    add(index, "imageUrl must be a local image below assets/owned-diagrams/");
  } else {
    const absolute = path.resolve(root, image);
    if (!absolute.startsWith(path.join(root, "assets", "owned-diagrams") + path.sep)) add(index, "imageUrl escapes the owned-diagrams folder");
    else if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) add(index, "diagram image file does not exist: " + image);
  }
  if (!Array.isArray(entry.parts) || entry.parts.length === 0) {
    add(index, "parts must contain at least one callout");
  } else {
    const positions = new Set();
    entry.parts.forEach((part, partIndex) => {
      const position = String(part?.position ?? "").trim();
      if (!position) add(index, "part " + (partIndex + 1) + " has no callout position");
      else if (positions.has(position)) add(index, "duplicate callout position: " + position);
      positions.add(position);
      if (!String(part?.name ?? "").trim()) add(index, "part " + (partIndex + 1) + " has no name");
      if (!String(part?.partNumber ?? "").trim()) add(index, "part " + (partIndex + 1) + " has no part number");
      for (const axis of ["x", "y"]) {
        const value = Number(part?.[axis]);
        if (!Number.isFinite(value) || value < 0 || value > 100) add(index, "part " + (partIndex + 1) + " " + axis + " must be between 0 and 100");
      }
    });
  }
});

if (errors.length) {
  console.error("FAIL: diagram catalogue validation");
  errors.forEach(error => console.error(" - " + error));
  process.exit(1);
}
console.log("PASS: " + entries.length + " Amoot-owned diagram record(s) validated.");
if (entries.length === 0) console.log("INFO: catalogue is empty; no model-specific diagram is currently available.");
