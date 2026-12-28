#!/usr/bin/env node
/**
 * Vault CLI for MiAroma.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const cmd = process.argv[2] || "status";
const todayIso = new Date().toISOString().slice(0, 10);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

if (cmd === "status") {
  const indexed = plan.filter((p) => p.seoStatus === "indexed");
  const vault = plan.filter((p) => p.seoStatus === "vault");
  const unlockedVault = vault.filter((p) => p.releaseAt <= todayIso);
  const byMonth = {};
  for (const v of vault) {
    const ym = (v.releaseAt || "").slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }

  console.log("=== VAULT STATUS (MiAroma.top) ===");
  console.log(`Date: ${todayIso}`);
  console.log(
    `Total: ${plan.length} | Active (Day 1): ${indexed.length} (${((indexed.length / plan.length) * 100).toFixed(1)}%) | Vault: ${vault.length} (${((vault.length / plan.length) * 100).toFixed(1)}%)`
  );
  console.log(`Currently unlocked from vault: ${unlockedVault.length}`);
  console.log("Scheduled vault releases by month:", byMonth);
  process.exit(0);
}

if (cmd === "release") {
  const idxArg = process.argv.indexOf("--count");
  const count = idxArg >= 0 ? Math.max(1, Number(process.argv[idxArg + 1]) || 1) : 5;
  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  const promotedSlugs = new Set(candidates.map((c) => c.slug));
  const updated = plan.map((p) =>
    promotedSlugs.has(p.slug) ? { ...p, seoStatus: "indexed", releaseAt: todayIso } : p
  );

  const compact = "[\n" + updated.map((o) => "  " + JSON.stringify(o)).join(",\n") + "\n]\n";
  fs.writeFileSync(PLAN_PATH, compact, "utf8");

  for (const slug of promotedSlugs) {
    const fp = path.join(ARTICLES_DIR, `${slug}.json`);
    if (fs.existsSync(fp)) {
      const a = JSON.parse(fs.readFileSync(fp, "utf8"));
      a.seoStatus = "indexed";
      a.releaseAt = todayIso;
      a.publishedAt = todayIso;
      a.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(a, null, 2) + "\n", "utf8");
    }
  }
  console.log(`Released ${promotedSlugs.size} vault articles to active indexed (${todayIso}).`);
  process.exit(0);
}

console.error("Unknown command. Use: status | release --count N");
process.exit(1);
