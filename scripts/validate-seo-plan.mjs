#!/usr/bin/env node
/**
 * Validates data/seo-plan.json against strict MiAroma.top anti-cannibalization,
 * image-cap (20), Day-1 wave (60 = 20%), and ISR vault drip (240 = 80% at 2/day) rules.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);
const VALID_CLUSTERS = new Set([
  "difusores-ultrasonicos",
  "nebulizadores-profesionales",
  "ambientadores-electricos",
  "mikados-y-varillas",
  "aceites-y-fragancias",
  "velas-y-lamparas-cataliticas",
  "neutralizadores-y-espacios",
  "decoracion-y-mantenimiento",
]);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

if (!Array.isArray(plan) || plan.length !== 300) {
  errors.push(`Expected 300 entries in seo-plan.json, got ${Array.isArray(plan) ? plan.length : typeof plan}`);
}

const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

let txCount = 0;
let infoCount = 0;
let imgCount = 0;
let indexedCount = 0;
let vaultCount = 0;
const indexedByCluster = new Map();
const vaultByDate = new Map();
const subtypeCounts = {};

for (const item of plan) {
  if (!item.slug || !/^[a-z0-9-]+$/.test(item.slug)) {
    errors.push(`Invalid slug: ${item.slug}`);
  }
  if (/202[0-9]/.test(item.slug)) {
    errors.push(`Slug contains year (must be evergreen): ${item.slug}`);
  }
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = String(item.primaryKeyword || "").trim().toLowerCase();
  if (!kw) errors.push(`Missing primaryKeyword: ${item.slug}`);
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword "${kw}" on ${item.slug}`);
  keywords.add(kw);

  const tl = String(item.title || "").trim().toLowerCase();
  if (!tl) errors.push(`Missing title: ${item.slug}`);
  if (titles.has(tl)) errors.push(`Duplicate title "${item.title}" on ${item.slug}`);
  titles.add(tl);

  if (!VALID_CLUSTERS.has(item.cluster)) {
    errors.push(`Invalid cluster "${item.cluster}" on ${item.slug}`);
  }

  if (item.type === "transactional") {
    txCount++;
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    } else {
      subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length === 0) {
      errors.push(`Transactional item missing amazonBrandsModels: ${item.slug}`);
    }
    if (item.minWords !== 1100) errors.push(`Expected minWords=1100 on ${item.slug}`);
  } else if (item.type === "informational") {
    infoCount++;
    if (item.transactionalSubtype !== null) {
      errors.push(`Informational item must have transactionalSubtype=null: ${item.slug}`);
    }
    if (item.requiresImage) {
      errors.push(`Informational item MUST NOT require image: ${item.slug}`);
    }
    if (item.minWords !== 850) errors.push(`Expected minWords=850 on ${item.slug}`);
  } else {
    errors.push(`Unknown type "${item.type}" on ${item.slug}`);
  }

  if (item.requiresImage) {
    imgCount++;
    if (item.seoStatus !== "indexed") {
      errors.push(`requiresImage=true item MUST be seoStatus="indexed": ${item.slug}`);
    }
    if (!item.uniqueVisualBrief || item.uniqueVisualBrief.length < 30) {
      errors.push(`requiresImage=true item missing uniqueVisualBrief: ${item.slug}`);
    }
  }

  if (item.seoStatus === "indexed") {
    indexedCount++;
    indexedByCluster.set(item.cluster, (indexedByCluster.get(item.cluster) || 0) + 1);
  } else if (item.seoStatus === "vault") {
    vaultCount++;
    vaultByDate.set(item.releaseAt, (vaultByDate.get(item.releaseAt) || 0) + 1);
  } else {
    errors.push(`Invalid seoStatus "${item.seoStatus}" on ${item.slug}`);
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`relatedClusterSlug "${rel}" on ${item.slug} does not exist`);
    } else if (target.releaseAt > item.releaseAt) {
      errors.push(`Forward link to vault: ${item.slug} (${item.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

if (txCount !== 160) errors.push(`Expected 160 transactional items, got ${txCount}`);
if (infoCount !== 140) errors.push(`Expected 140 informational items, got ${infoCount}`);
if (imgCount !== 20) errors.push(`Expected exactly 20 requiresImage items, got ${imgCount}`);
if (indexedCount !== 60) errors.push(`Expected 60 indexed Day-1 items (20%), got ${indexedCount}`);
if (vaultCount !== 240) errors.push(`Expected 240 vault items (80%), got ${vaultCount}`);

for (const c of VALID_CLUSTERS) {
  const n = indexedByCluster.get(c) || 0;
  if (n < 3) errors.push(`Cluster "${c}" has only ${n} Day-1 indexed articles (min 3)`);
}

for (const [d, count] of vaultByDate.entries()) {
  if (count > 2) errors.push(`Vault spike on ${d}: ${count} articles scheduled (max 2/day)`);
}

console.log("=== SEO PLAN VALIDATION (MiAroma.top) ===");
console.log(
  `Total: ${plan.length} | TX: ${txCount} (${JSON.stringify(subtypeCounts)}) | INFO: ${infoCount}`
);
console.log(
  `Day-1 Indexed: ${indexedCount} | Vault: ${vaultCount} (${vaultByDate.size} release days) | Images: ${imgCount}`
);
console.log("Day-1 per cluster:", Object.fromEntries(indexedByCluster));

if (errors.length > 0) {
  console.error(`\nSEO PLAN VALIDATION FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN VALIDATION PASSED (0 errors).");
