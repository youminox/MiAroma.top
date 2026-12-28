#!/usr/bin/env node
/**
 * Syncs status ("completed" | "pending") in data/seo-plan.json based on existing article JSONs.
 * Keeps compact 1-line-per-object formatting.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
let completed = 0;
let pending = 0;

const updated = plan.map((item) => {
  const exists = fs.existsSync(path.join(ARTICLES_DIR, `${item.slug}.json`));
  const status = exists ? "completed" : "pending";
  if (exists) completed++;
  else pending++;
  return { ...item, status };
});

const compact = "[\n" + updated.map((o) => "  " + JSON.stringify(o)).join(",\n") + "\n]\n";
fs.writeFileSync(PLAN_PATH, compact, "utf8");
console.log(`Synced data/seo-plan.json: ${completed} completed, ${pending} pending (total ${updated.length}).`);
