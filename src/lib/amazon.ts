export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonRegion = "ES" | "US";

export const REGION_STORAGE_KEY = "miaroma_amazon_region";
export const REGION_EVENT = "miaroma-amazon-region-change";

export function detectUserAmazonRegion(): AmazonRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const saved = localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === "ES" || saved === "US") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export function setUserAmazonRegion(region: AmazonRegion) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REGION_STORAGE_KEY, region);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent<AmazonRegion>(REGION_EVENT, { detail: region }));
}

export function buildAmazonUrl(opts: {
  region: AmazonRegion;
  queryES: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
}): string {
  if (opts.region === "ES") {
    if (opts.asinES) {
      return `https://www.amazon.es/dp/${opts.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(opts.queryES)}&tag=${AMAZON_TAG_ES}`;
  }

  if (opts.asinUS) {
    return `https://www.amazon.com/dp/${opts.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = opts.queryUS || opts.queryES;
  return `https://www.amazon.com/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG_US}`;
}
