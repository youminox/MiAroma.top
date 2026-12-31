"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatFetchedAtEs,
  normalizeAsin,
  type AmazonLiveProduct,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [loading, setLoading] = useState(false);
  const [itemsByIdx, setItemsByIdx] = useState<Record<number, AmazonLiveProduct | null>>({});
  const [altsByIdx, setAltsByIdx] = useState<Record<number, AmazonLiveProduct[]>>({});
  const [variationsByIdx, setVariationsByIdx] = useState<
    Record<number, { dimensions: string[]; variations: AmazonVariation[] }>
  >({});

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

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    const asins = products
      .map((p) => normalizeAsin(p.asinES))
      .filter((a): a is string => Boolean(a));
    const searchQueries = products
      .map((p) => p.queryES?.trim())
      .filter((q): q is string => Boolean(q));
    const firstStaticAsin = asins[0] || null;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: firstStaticAsin,
      country: "ES",
    })
      .then(async (bundle) => {
        if (!active) return;

        const nextItems: Record<number, AmazonLiveProduct | null> = {};
        const nextAlts: Record<number, AmazonLiveProduct[]> = {};
        const nextVars: Record<
          number,
          { dimensions: string[]; variations: AmazonVariation[] }
        > = {};

        products.forEach((prod, idx) => {
          const cleanAsin = normalizeAsin(prod.asinES);
          const byAsin = cleanAsin ? bundle.items[cleanAsin] || null : null;
          const searchList = (prod.queryES ? bundle.searches[prod.queryES.trim()] : []) || [];
          const chosen = byAsin || searchList.find((r) => r.in_stock) || searchList[0] || null;
          nextItems[idx] = chosen;
          nextAlts[idx] = searchList;

          if (cleanAsin && cleanAsin === firstStaticAsin && bundle.variations.length > 1) {
            nextVars[idx] = {
              dimensions: bundle.dimensions,
              variations: bundle.variations,
            };
          }
        });

        setItemsByIdx(nextItems);
        setAltsByIdx(nextAlts);
        if (Object.keys(nextVars).length > 0) {
          setVariationsByIdx(nextVars);
        }
        setLoading(false);

        // Fetch variations lazily for the primary resolved ASIN if none came from static asinES
        const primaryIdx = products.findIndex((_, i) => Boolean(nextItems[i]?.asin));
        if (primaryIdx >= 0 && !nextVars[primaryIdx]) {
          const primaryAsin = nextItems[primaryIdx]?.asin;
          if (primaryAsin) {
            const vRes = await fetchAmazonVariations(primaryAsin);
            if (active && vRes.variations.length > 1) {
              setVariationsByIdx((prev) => ({ ...prev, [primaryIdx]: vRes }));
            }
          }
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region, products]);

  const anyLivePriceES = useMemo(
    () =>
      region === "ES" &&
      Object.values(itemsByIdx).some((item) => Boolean(item?.price_display)),
    [region, itemsByIdx]
  );

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const item of Object.values(itemsByIdx)) {
      if (item?.fetched_at && item?.price_display) {
        return formatFetchedAtEs(item.fetched_at);
      }
    }
    return null;
  }, [region, itemsByIdx]);

  if (!products || products.length === 0) return null;

  return (
    <section id="modelos-analizados" className="mt-12 scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-1 text-xs font-semibold text-[#100d0c]/65">
            {region === "ES"
              ? anyLivePriceES
                ? "Catálogo conectado a Amazon.es con disponibilidad y precios en vivo."
                : "Enlaces directos verificados para Amazon España (tag afiliado activo)."
              : "Mostrando enlaces verificados para Amazon.com (EE. UU. y Latinoamérica)."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Region Switcher */}
          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white p-1 text-[11px] font-bold shadow-xs">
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

          {/* Tarjetas / Tabla Comparativa Toggle */}
          {products.length > 1 && (
            <div
              role="tablist"
              aria-label="Modo de visualización de productos"
              className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-[#f6eee9] p-1 text-xs font-black"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "cards"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-5">
          {products.map((prod, idx) => (
            <AmazonProductCard
              key={`${prod.name}-${idx}`}
              product={prod}
              index={products.length > 1 ? idx : undefined}
              liveItem={region === "ES" ? itemsByIdx[idx] ?? null : null}
              searchAlternatives={region === "ES" ? altsByIdx[idx] || [] : []}
              variations={region === "ES" ? variationsByIdx[idx]?.variations || [] : []}
              variationDimensions={
                region === "ES" ? variationsByIdx[idx]?.dimensions || [] : []
              }
              isLoadingLive={region === "ES" && loading}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-[1.75rem] border border-[#100d0c]/12 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#100d0c] text-[#ece0d8]">
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Claves</th>
                  {anyLivePriceES && (
                    <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                      Precio Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase text-right">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod, idx) => {
                  const live = region === "ES" ? itemsByIdx[idx] || null : null;
                  const imgUrl =
                    region === "ES"
                      ? live?.image_medium_url || live?.image_large_url || null
                      : null;
                  const href =
                    region === "ES" && live?.detail_page_url
                      ? live.detail_page_url
                      : buildAmazonUrl({
                          region,
                          queryES: prod.queryES,
                          queryUS: prod.queryUS,
                          asinES: live?.asin || prod.asinES,
                          asinUS: prod.asinUS,
                        });
                  const showSavings =
                    Boolean(live?.price_display) &&
                    typeof live?.savings_percentage === "number" &&
                    live.savings_percentage >= 3;
                  const showList =
                    Boolean(live?.price_display) &&
                    Boolean(live?.list_price_display) &&
                    live?.list_price_display !== live?.price_display;

                  return (
                    <tr
                      key={`${prod.name}-row-${idx}`}
                      className="border-t border-[#100d0c]/10 odd:bg-white even:bg-[#faf5f2]"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {imgUrl && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={imgUrl}
                                alt={prod.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-[#c8101a]">
                                #{idx + 1}
                              </span>
                              {prod.badge && (
                                <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 text-[10px] font-bold text-[#c8101a]">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs font-semibold text-[#100d0c]/80">
                        {prod.bestFor}
                        {prod.coverageArea && (
                          <span className="mt-1 block font-mono text-[11px] text-[#0a2a9c]">
                            {prod.coverageArea}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(prod.keySpecs || []).slice(0, 3).map((spec, sIdx) => (
                            <span
                              key={sIdx}
                              className="rounded-md border border-[#100d0c]/10 bg-white px-2 py-0.5 font-mono text-[11px] text-[#100d0c]/80"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </td>

                      {anyLivePriceES && (
                        <td className="px-4 py-4">
                          {live?.price_display ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-base font-black text-[#100d0c]">
                                  {live.price_display}
                                </span>
                                {showSavings && (
                                  <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                    -{live.savings_percentage}%
                                  </span>
                                )}
                              </div>
                              {showList && (
                                <p className="font-mono text-[11px] text-[#100d0c]/45 line-through">
                                  {live.list_price_display}
                                </p>
                              )}
                              {live.in_stock && (
                                <p className="font-mono text-[10px] font-bold text-emerald-700">
                                  ✓ En stock
                                </p>
                              )}
                            </div>
                          ) : live?.is_out_of_stock ? (
                            <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                              Temporalmente sin stock
                            </span>
                          ) : (
                            <a
                              href={href}
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="font-mono text-xs font-bold text-[#0a2a9c] underline hover:text-[#c8101a]"
                            >
                              Ver en Amazon.es
                            </a>
                          )}
                        </td>
                      )}

                      <td className="px-4 py-4 text-right">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={live?.asin || prod.asinES}
                          asinUS={prod.asinUS}
                          liveUrlES={live?.detail_page_url}
                          label="Ver oferta"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {anyLivePriceES && latestFetchedAt && (
            <p className="font-mono text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es comprobados el {latestFetchedAt}. Sujetos a
              cambios en el momento de la compra.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
