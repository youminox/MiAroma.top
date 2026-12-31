"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatFetchedAtEs,
  normalizeAsin,
  type AmazonLiveProduct,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  /** Pass pre-fetched live item from a parent bundle (or null if resolved empty). Omit to self-fetch. */
  liveItem?: AmazonLiveProduct | null;
  searchAlternatives?: AmazonLiveProduct[];
  variations?: AmazonVariation[];
  variationDimensions?: string[];
  isLoadingLive?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  liveItem: externalLiveItem,
  searchAlternatives: externalAlternatives,
  variations: externalVariations,
  variationDimensions: externalDimensions,
  isLoadingLive = false,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveProduct | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveProduct[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonVariation[]>([]);
  const [selfDimensions, setSelfDimensions] = useState<string[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const isControlled = externalLiveItem !== undefined;

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  // Standalone self-fetch only when not controlled by AmazonLiveComparisonBlock
  useEffect(() => {
    if (isControlled || region !== "ES") return;
    let active = true;

    const cleanAsin = normalizeAsin(product.asinES);
    fetchAmazonBundle({
      asins: cleanAsin ? [cleanAsin] : [],
      searchQueries: product.queryES ? [product.queryES] : [],
      variationAsin: cleanAsin,
      country: "ES",
    }).then((bundle) => {
      if (!active) return;
      const byAsin = cleanAsin ? bundle.items[cleanAsin] || null : null;
      const bySearch = (product.queryES ? bundle.searches[product.queryES] : []) || [];
      const chosen = byAsin || bySearch.find((r) => r.in_stock) || bySearch[0] || null;
      setSelfLiveItem(chosen);
      setSelfAlternatives(bySearch);
      if (bundle.variations.length > 0) {
        setSelfVariations(bundle.variations);
        setSelfDimensions(bundle.dimensions);
      } else if (chosen?.asin) {
        fetchAmazonVariations(chosen.asin).then((vRes) => {
          if (!active) return;
          if (vRes.variations.length > 1) {
            setSelfVariations(vRes.variations);
            setSelfDimensions(vRes.dimensions);
          }
        });
      }
    });

    return () => {
      active = false;
    };
  }, [isControlled, region, product.asinES, product.queryES]);

  const liveItem = isControlled ? externalLiveItem ?? null : selfLiveItem;
  const variations =
    externalVariations && externalVariations.length > 0 ? externalVariations : selfVariations;
  const variationDimensions =
    externalDimensions && externalDimensions.length > 0 ? externalDimensions : selfDimensions;

  const selectedVariation =
    region === "ES" && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  const effectiveAsin =
    selectedVariation?.asin || liveItem?.asin || normalizeAsin(product.asinES) || undefined;
  const effectiveImageUrl =
    region === "ES"
      ? selectedVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null
      : null;
  const effectiveUrlES =
    region === "ES"
      ? selectedVariation?.detail_page_url || liveItem?.detail_page_url || null
      : null;

  // Strict Hybrid Mode: live price/stock ONLY in ES when API returned a real price_display
  const isLiveES = region === "ES" && Boolean(liveItem || selectedVariation);
  const effectivePriceDisplay = isLiveES
    ? selectedVariation?.price_display ?? liveItem?.price_display ?? null
    : null;
  const effectiveListPriceDisplay = isLiveES
    ? selectedVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;
  const effectiveSavingsPct = isLiveES
    ? selectedVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const effectiveInStock = isLiveES
    ? Boolean(selectedVariation ? selectedVariation.in_stock : liveItem?.in_stock)
    : false;
  const effectiveIsOutOfStock = isLiveES
    ? Boolean(selectedVariation ? selectedVariation.is_out_of_stock : liveItem?.is_out_of_stock)
    : false;
  const fetchedAtLabel = isLiveES ? formatFetchedAtEs(liveItem?.fetched_at) : null;

  // Automatically fetch in-stock alternatives via SearchItems if out of stock and none provided
  const rawAlternatives =
    externalAlternatives && externalAlternatives.length > 0
      ? externalAlternatives
      : selfAlternatives;

  useEffect(() => {
    if (region !== "ES" || !effectiveIsOutOfStock || !product.queryES) return;
    const hasInStock = rawAlternatives.some(
      (alt) => alt.in_stock && alt.asin !== effectiveAsin
    );
    if (hasInStock) return;
    let active = true;
    fetchAmazonSearch(product.queryES, 4).then((res) => {
      if (active && res.length > 0) setSelfAlternatives(res);
    });
    return () => {
      active = false;
    };
  }, [region, effectiveIsOutOfStock, product.queryES, effectiveAsin, rawAlternatives]);

  const inStockAlternatives = rawAlternatives
    .filter((alt) => alt.in_stock && alt.asin !== effectiveAsin)
    .slice(0, 3);

  useEffect(() => {
    setImgBroken(false);
  }, [effectiveImageUrl]);

  const showSavingsBadge =
    Boolean(effectivePriceDisplay) &&
    typeof effectiveSavingsPct === "number" &&
    effectiveSavingsPct >= 3;
  const showListPrice =
    Boolean(effectivePriceDisplay) &&
    Boolean(effectiveListPriceDisplay) &&
    effectiveListPriceDisplay !== effectivePriceDisplay;

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/35 hover:shadow-lg sm:p-7">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        {/* Live HD Amazon Product Image in clean white frame (ES live) */}
        {effectiveImageUrl && !imgBroken && (
          <a
            href={effectiveUrlES || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="mx-auto flex h-44 w-full max-w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs transition-transform duration-300 hover:scale-[1.02] md:mx-0 md:h-48 md:w-44"
          >
            <img
              src={effectiveImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgBroken(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                    #{index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-3 py-1 text-xs font-bold text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {effectiveInStock && effectivePriceDisplay && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
              </div>

              <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                {product.name}
              </h3>

              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para:{" "}
                <span className="font-semibold text-[#100d0c]/80">{product.bestFor}</span>
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/70 p-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setUserAmazonRegion("ES")}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  region === "ES"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/70 hover:text-[#100d0c]"
                }`}
              >
                🇪🇸 ES
              </button>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("US")}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  region === "US"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/70 hover:text-[#100d0c]"
                }`}
              >
                🌎 US·LATAM
              </button>
            </div>
          </div>

          {/* Strict Hybrid Mode: Live Price Row (ONLY ES + live + price_display) */}
          {region === "ES" && effectivePriceDisplay && (
            <div className="mt-3.5 flex flex-wrap items-baseline gap-2.5 rounded-2xl border border-[#100d0c]/8 bg-[#faf5f2] px-4 py-2.5">
              <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                {effectivePriceDisplay}
              </span>
              {showListPrice && (
                <span className="font-mono text-sm font-semibold text-[#100d0c]/45 line-through">
                  {effectiveListPriceDisplay}
                </span>
              )}
              {showSavingsBadge && (
                <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  -{effectiveSavingsPct}%
                </span>
              )}
              {effectiveInStock && (
                <span className="ml-auto font-mono text-xs font-bold text-emerald-700">
                  ✓ En stock en Amazon.es
                </span>
              )}
            </div>
          )}

          {region === "ES" && isLoadingLive && !effectivePriceDisplay && !effectiveIsOutOfStock && (
            <div className="mt-3 h-8 w-44 animate-pulse rounded-xl bg-[#ece0d8]/70" />
          )}

          {/* Out-of-Stock Amber Alert + Automatic In-Stock Alternatives */}
          {region === "ES" && effectiveIsOutOfStock && (
            <div className="mt-3.5 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-amber-900">
                <span>⚠️</span>
                <span>Temporalmente sin stock en Amazon.es</span>
              </p>
              {inStockAlternatives.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-amber-950/80">
                    Alternativas disponibles ahora mismo en stock:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {inStockAlternatives.map((alt) => (
                      <a
                        key={alt.asin}
                        href={alt.detail_page_url || "#"}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-amber-300/70 bg-white p-2.5 text-left transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                            {alt.title || alt.asin}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#c8101a]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-xs text-amber-900/80">
                  Puedes comprobar reposiciones recientes o modelos equivalentes directamente en Amazon.es.
                </p>
              )}
            </div>
          )}

          {/* Interactive GetVariations Selector (ES) */}
          {region === "ES" && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-3.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                {variationDimensions.length > 0
                  ? `Opciones disponibles (${variationDimensions.join(" / ")})`
                  : "Variantes disponibles en Amazon.es"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isActive = (selectedVariation?.asin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        isActive
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span className="max-w-[140px] truncate">{v.label}</span>
                      {v.price_display && (
                        <span
                          className={`font-mono text-[11px] ${
                            isActive ? "text-[#ff9da2]" : "text-[#c8101a]"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.keySpecs && product.keySpecs.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.keySpecs.map((spec, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-[#100d0c]/10 bg-[#faf5f2] px-2.5 py-1 font-mono text-xs text-[#100d0c]/85"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#c8101a]/15 bg-[#c8101a]/[0.04] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <div className="space-y-0.5 text-xs text-[#100d0c]/60">
          <p className="font-semibold">
            Enlace verificado de afiliado Amazon · Sin coste extra para ti
          </p>
          {region === "ES" && effectivePriceDisplay && fetchedAtLabel && (
            <p className="font-mono text-[10px] text-[#100d0c]/55">
              Precio y disponibilidad comprobados el {fetchedAtLabel} (pueden variar en Amazon.es).
            </p>
          )}
        </div>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={effectiveAsin || product.asinES}
          asinUS={product.asinUS}
          liveUrlES={effectiveUrlES}
          label={effectivePriceDisplay ? "Comprar en Amazon" : "Ver precio en Amazon"}
        />
      </div>
    </article>
  );
}
