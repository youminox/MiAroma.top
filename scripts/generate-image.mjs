#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiAroma.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `miaroma-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miaroma-images";
const TOKEN = process.env.MIAROMA_IMG_TOKEN || "miaroma-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level interior framing with crisp foreground focus on the aroma diffuser",
  "50mm shallow depth-of-field editorial close-up showing fine cold mist and glass reflections",
  "three-quarter elevated architectural perspective across console table and botanical oils",
  "45-degree diagonal overhead tabletop composition on warm travertine stone",
  "85mm tight still-life macro highlighting ceramic texture, wood grain, and amber dropper bottles",
  "low-angle serene living room framing with sunlit linen curtains in background",
  "wide horizontal boutique hotel lobby composition with clean architectural lines",
  "clean side-profile studio view emphasizing silhouette, blown-glass chamber, and rattan reeds",
  "intimate bedside framing with warm glowing amber lamp light and soft textiles",
  "modern executive desk corner angle with brushed aluminum nebulizer and subtle mist",
];

const LIGHTINGS = [
  "soft diffused morning daylight through sheer linen curtains",
  "warm golden late-afternoon sunbeams casting long diagonal shadows across stone",
  "crisp Scandinavian overcast skylight highlighting translucent glass and vapor",
  "warm evening architectural lamp glow balanced with cool twilight window fill",
  "bright clean editorial softbox illumination with gentle specular highlights",
  "serene spa ambient lighting with warm amber reflection on porcelain and walnut",
  "natural sunlit Mediterranean courtyard bounce light on terracotta and sandstone",
];

const SETTINGS = [
  "minimalist travertine console in a sunlit modern Madrid living room",
  "serene Nordic oak bedroom nightstand beside crisp oatmeal linen bedding",
  "boutique five-star hotel reception counter in honed marble and dark walnut",
  "contemporary sunlit home office desk in smoked ash wood and brushed steel",
  "calm luxury bathroom vanity with limestone countertop and rolled cotton towels",
  "artisan botanical studio shelf with amber apothecary bottles and dried eucalyptus",
  "bright Scandinavian dining sideboard with ceramic vases and warm plaster walls",
  "refined urban apartment entryway table in walnut and travertine stone",
  "tranquil minimalist yoga and meditation corner on light birch flooring",
  "cozy contemporary reading lounge beside textured bouclé armchair and oak side table",
];

const PALETTES = [
  "warm cream porcelain, brushed brass, pale travertine, soft misty white",
  "matte charcoal obsidian, smoked walnut, deep cobalt glass accent, warm alabaster",
  "amber resin gold, natural rattan wood, warm linen beige, crisp daylight white",
  "brushed silver aluminum, slate stone, subtle eucalyptus green, neutral ivory",
  "terracotta ceramic, warm sandstone, honey oak, soft glowing candle amber",
  "clear blown glass, pale birch wood, soft pearl mist, deep espresso shadow",
  "frosted sage glass, warm travertine cream, matte black nozzle, linen taupe",
  "faceted clear crystal, polished chrome collar, ivory marble, gentle warm gold",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    throw new Error(`Could not compress ${outPath} under 100 KB (got ${buf.length} bytes)`);
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const currentCount = countExistingImages();
  if (currentCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${currentCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing extra API call for ${item.slug}.`
    );
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[idx % LIGHTINGS.length];
  const setting = SETTINGS[idx % SETTINGS.length];
  const palette = PALETTES[idx % PALETTES.length];
  const prompt = `${item.uniqueVisualBrief}. Setting: ${setting}. Camera: ${angle}. Lighting: ${lighting}. Palette: ${palette}. Photorealistic editorial photograph, zero text or letters.`;

  console.log(`[GEN ${idx + 1}/20] Requesting ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-miaroma-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug} (HTTP ${res.status}): ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);

  const entry = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    setting,
    angle,
    lighting,
    palette,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    bytes: meta.bytes,
    width: meta.width,
    height: meta.height,
    createdAt: new Date().toISOString(),
  };

  const filtered = usedList.filter((u) => u.slug !== item.slug);
  filtered.push(entry);
  usedList.length = 0;
  usedList.push(...filtered);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp saved (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);

  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items (> MAX_TOTAL_IMAGES=${MAX_TOTAL_IMAGES})`);
  }

  const allFlag = process.argv.includes("--all-required");
  const slugIdx = process.argv.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? process.argv[slugIdx + 1] : null;

  const targets = allFlag
    ? required
    : targetSlug
      ? required.filter((r) => r.slug === targetSlug)
      : [];

  if (targets.length === 0) {
    console.error("Usage: node scripts/generate-image.mjs --all-required | --slug <slug>");
    process.exit(1);
  }

  const usedList = loadUsedPrompts();
  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    const planIdx = required.findIndex((r) => r.slug === item.slug);
    await generateOne(item, planIdx >= 0 ? planIdx : i, usedList);
  }

  console.log(`Done. Total WebP images in public/images/articles: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message || err);
  process.exit(1);
});
