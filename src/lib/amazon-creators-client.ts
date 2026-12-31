"use client";

import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_SEARCH_QUERIES_PER_CALL = 6;
const MAX_ASINS_PER_CALL = 10;

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: AmazonRegion;
  partner_tag: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariation[] }>
>();
const inflightRequests = new Map<string, Promise<unknown>>();

export function isValidAsin(value?: string | null): value is string {
  if (!value) return false;
  return ASIN_RE.test(value.trim().toUpperCase());
}

export function normalizeAsin(value?: string | null): string | null {
  if (!value) return null;
  const clean = value.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function getFresh<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setFresh<T>(map: Map<string, CacheEntry<T>>, key: string, value: T) {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postJsonDeduplicated<T>(
  cacheKey: string,
  payload: Record<string, unknown>,
  timeoutMs = 7500
): Promise<T | null> {
  const existing = inflightRequests.get(cacheKey);
  if (existing) return existing as Promise<T | null>;

  const promise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}

export async function fetchAmazonBundle(opts: {
  asins?: (string | null | undefined)[];
  searchQueries?: (string | null | undefined)[];
  variationAsin?: string | null;
  country?: AmazonRegion;
  partnerTag?: string;
}): Promise<AmazonBundleResult> {
  const country: AmazonRegion = opts.country === "US" ? "US" : "ES";
  const partnerTag = opts.partnerTag || AMAZON_TAG_ES;

  const emptyResult: AmazonBundleResult = {
    ok: true,
    live: false,
    country,
    partner_tag: partnerTag,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  // Strict Hybrid Mode: live Creators API prices/stock only for ES
  if (country !== "ES") {
    return emptyResult;
  }

  const uniqueAsins = Array.from(
    new Set((opts.asins || []).map(normalizeAsin).filter((a): a is string => Boolean(a)))
  );
  const uniqueQueries = Array.from(
    new Set(
      (opts.searchQueries || [])
        .map((q) => (typeof q === "string" ? q.trim() : ""))
        .filter(Boolean)
    )
  );
  const varAsin = normalizeAsin(opts.variationAsin);

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of uniqueAsins) {
    const cached = getFresh(itemCache, `${country}:${partnerTag}:${asin}`);
    if (cached !== undefined) {
      if (cached) items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = getFresh(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`);
    if (cached !== undefined) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVariations = false;
  if (varAsin) {
    const cachedVar = getFresh(variationCache, `${country}:${partnerTag}:${varAsin}`);
    if (cachedVar !== undefined) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVariations = true;
    }
  }

  if (missingAsins.length > 0 || missingQueries.length > 0 || needVariations) {
    const asinChunks = missingAsins.length > 0 ? chunkArray(missingAsins, MAX_ASINS_PER_CALL) : [[]];
    const queryChunks =
      missingQueries.length > 0 ? chunkArray(missingQueries, MAX_SEARCH_QUERIES_PER_CALL) : [[]];
    const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVariations ? 1 : 0);

    const callPromises: Promise<void>[] = [];
    for (let i = 0; i < totalCalls; i++) {
      const batchAsins = asinChunks[i] || [];
      const batchQueries = queryChunks[i] || [];
      const batchVarAsin = i === 0 && needVariations ? varAsin : null;

      if (batchAsins.length === 0 && batchQueries.length === 0 && !batchVarAsin) {
        continue;
      }

      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: partnerTag,
      };
      if (batchAsins.length > 0) payload.asins = batchAsins;
      if (batchQueries.length > 0) payload.search_queries = batchQueries;
      if (batchVarAsin) payload.variation_asin = batchVarAsin;

      const dedupeKey = `bundle:${JSON.stringify(payload)}`;

      callPromises.push(
        postJsonDeduplicated<{
          ok?: boolean;
          live?: boolean;
          items?: Record<string, AmazonLiveProduct>;
          searches?: Record<string, AmazonLiveProduct[]>;
          dimensions?: string[];
          variations?: AmazonVariation[];
        }>(dedupeKey, payload).then((data) => {
          if (!data || !data.ok) return;

          const returnedItems = data.items || {};
          for (const a of batchAsins) {
            const found = returnedItems[a] || null;
            setFresh(itemCache, `${country}:${partnerTag}:${a}`, found);
            if (found) items[a] = found;
          }
          for (const [k, v] of Object.entries(returnedItems)) {
            if (v) {
              setFresh(itemCache, `${country}:${partnerTag}:${k}`, v);
              items[k] = v;
            }
          }

          const returnedSearches = data.searches || {};
          for (const q of batchQueries) {
            const list = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
            setFresh(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`, list);
            searches[q] = list;
            for (const prod of list) {
              if (prod?.asin) {
                setFresh(itemCache, `${country}:${partnerTag}:${prod.asin}`, prod);
              }
            }
          }

          if (batchVarAsin) {
            const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
            const vars = Array.isArray(data.variations) ? data.variations : [];
            setFresh(variationCache, `${country}:${partnerTag}:${batchVarAsin}`, {
              dimensions: dims,
              variations: vars,
            });
            dimensions = dims;
            variations = vars;
          }
        })
      );
    }

    await Promise.all(callPromises);
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasAnyLive,
    country,
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 4,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonLiveProduct[]> {
  const clean = keywords.trim();
  if (!clean) return [];

  const cacheKey = `ES:${partnerTag}:${clean.toLowerCase()}`;
  const cached = getFresh(searchCache, cacheKey);
  if (cached !== undefined) return cached.slice(0, limit);

  const payload = {
    action: "search",
    country: "ES",
    partner_tag: partnerTag,
    keywords: clean,
    limit: Math.min(Math.max(limit, 1), 6),
  };

  const data = await postJsonDeduplicated<{
    ok?: boolean;
    results?: AmazonLiveProduct[];
  }>(`search:${JSON.stringify(payload)}`, payload, 6500);

  const results = Array.isArray(data?.results) ? data.results : [];
  setFresh(searchCache, cacheKey, results);
  return results.slice(0, limit);
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonVariation[] }> {
  const clean = normalizeAsin(asin);
  if (!clean) return { dimensions: [], variations: [] };

  const cacheKey = `ES:${partnerTag}:${clean}`;
  const cached = getFresh(variationCache, cacheKey);
  if (cached !== undefined) return cached;

  const payload = {
    action: "variations",
    country: "ES",
    partner_tag: partnerTag,
    asin: clean,
  };

  const data = await postJsonDeduplicated<{
    ok?: boolean;
    dimensions?: string[];
    variations?: AmazonVariation[];
  }>(`variations:${JSON.stringify(payload)}`, payload, 6500);

  const result = {
    dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
    variations: Array.isArray(data?.variations) ? data.variations : [],
  };
  setFresh(variationCache, cacheKey, result);
  return result;
}

export function formatFetchedAtEs(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return null;
  }
}
