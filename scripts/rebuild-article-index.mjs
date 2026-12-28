#!/usr/bin/env node
/**
 * Builds lightweight data/article-index.json from src/content/articles/*.json
 * so server components never read 300 full article bodies just to list cards or sitemaps.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const OUT_PATH = path.join(ROOT, "data", "article-index.json");

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const rows = [];
for (const file of files) {
  const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  rows.push({
    slug: a.slug,
    type: a.type,
    transactionalSubtype: a.transactionalSubtype ?? null,
    cluster: a.cluster,
    title: a.title,
    metaDescription: a.metaDescription,
    primaryKeyword: a.primaryKeyword,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage),
    image: a.image || null,
    imageWidth: a.image ? a.imageWidth || 840 : null,
    imageHeight: a.image ? a.imageHeight || 560 : null,
    imageAlt: a.image ? a.imageAlt || a.title : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: a.releaseAt || "2026-12-28",
    publishedAt: a.publishedAt || a.releaseAt || "2026-12-28",
    updatedAt: a.updatedAt || a.releaseAt || "2026-12-28",
  });
}

fs.writeFileSync(OUT_PATH, JSON.stringify(rows, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json (${rows.length} entries).`);
