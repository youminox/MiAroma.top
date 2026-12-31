"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatFetchedAtEs,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";

interface ShowcaseItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  articleSlug: string;
  queryES: string;
  queryUS: string;
}

const HOME_SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "difusor-ultrasonico",
    badge: "Difusor Ultrasónico / Nebulizador",
    title: "Asakuki Difusor de Aromas 500 ml",
    subtitle: "Bruma fría silenciosa para dormitorios y salones hasta 35 m² con temporizador automático.",
    articleSlug: "mejores-difusores-de-aromas",
    queryES: "Asakuki difusor aceites esenciales 500ml",
    queryUS: "Asakuki 500ml essential oil diffuser",
  },
  {
    id: "set-aceites-esenciales",
    badge: "Aceites Esenciales 100% Puros",
    title: "Set de Aceites Esenciales Aromaterapia",
    subtitle: "Lavanda, eucalipto, naranja dulce y árbol de té en frascos ámbar para difusores.",
    articleSlug: "mejores-aceites-esenciales-para-difusor",
    queryES: "set aceites esenciales puros difusor aromaterapia",
    queryUS: "pure essential oils diffuser gift set",
  },
  {
    id: "velas-cera-soja",
    badge: "Velas Cera de Soja",
    title: "Velas Aromáticas de Cera de Soja Natural",
    subtitle: "Combustión limpia sin parafina ni humo negro con aceites aromáticos de larga duración.",
    articleSlug: "mejores-velas-aromaticas-duraderas",
    queryES: "vela aromatica cera de soja natural hogar",
    queryUS: "soy wax scented candle aromatherapy",
  },
  {
    id: "mikado-varillas",
    badge: "Mikado de Varillas",
    title: "Rituals Sakura / Mikado Larga Duración",
    subtitle: "Perfume pasivo 24/7 sin cables ni enchufes para recibidores, baños y mesas auxiliares.",
    articleSlug: "mejores-mikados-duraderos-hogar",
    queryES: "Rituals Sakura mikado barritas aromaticas",
    queryUS: "Rituals The Ritual of Sakura fragrance sticks",
  },
];

export default function AmazonHomeShowcase({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const publishedSet = new Set(publishedSlugs);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveByQuery, setLiveByQuery] = useState<Record<string, AmazonLiveProduct | null>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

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
    if (region !== "ES") {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    fetchAmazonBundle({
      searchQueries: HOME_SHOWCASE_ITEMS.map((item) => item.queryES),
      country: "ES",
    })
      .then((bundle) => {
        if (!active) return;
        const mapped: Record<string, AmazonLiveProduct | null> = {};
        for (const item of HOME_SHOWCASE_ITEMS) {
          const results = bundle.searches[item.queryES] || [];
          mapped[item.queryES] = results.find((r) => r.in_stock) || results[0] || null;
        }
        setLiveByQuery(mapped);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region]);

  let fetchedAtLabel: string | null = null;
  if (region === "ES") {
    for (const item of Object.values(liveByQuery)) {
      if (item?.price_display && item?.fetched_at) {
        fetchedAtLabel = formatFetchedAtEs(item.fetched_at);
        break;
      }
    }
  }

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              <span className="h-2 w-2 rounded-full bg-[#c8101a]" />
              Selección Viva en Amazon · Aromaterapia
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Top 4 esenciales para perfumar tu hogar.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cuatro categorías estrella verificadas: difusor ultrasónico, nebulizador sin agua,
              aceites esenciales puros y mikados de larga duración con acceso directo a Amazon.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 Amazon.com
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SHOWCASE_ITEMS.map((item) => {
            const live = region === "ES" ? liveByQuery[item.queryES] || null : null;
            const imgUrl =
              region === "ES" && !brokenImages[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const href =
              region === "ES" && live?.detail_page_url
                ? live.detail_page_url
                : buildAmazonUrl({
                    region,
                    queryES: item.queryES,
                    queryUS: item.queryUS,
                    asinES: live?.asin,
                  });
            const hasLivePrice = region === "ES" && Boolean(live?.price_display);
            const showSavings =
              hasLivePrice &&
              typeof live?.savings_percentage === "number" &&
              live.savings_percentage >= 3;
            const showListPrice =
              hasLivePrice &&
              Boolean(live?.list_price_display) &&
              live?.list_price_display !== live?.price_display;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div>
                  {imgUrl ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mb-4 flex h-44 w-full items-center justify-center rounded-2xl border border-[#100d0c]/8 bg-white p-3"
                    >
                      <img
                        src={imgUrl}
                        alt={live?.title || item.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    </a>
                  ) : (
                    <div className="mb-4 flex h-24 w-full items-center justify-center rounded-2xl border border-[#100d0c]/8 bg-[#faf5f2] px-4 text-center">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                        {item.badge}
                      </span>
                    </div>
                  )}

                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                    {item.badge}
                  </span>

                  <h3 className="mt-2.5 line-clamp-2 text-base font-black leading-snug text-[#100d0c]">
                    {region === "ES" && live?.title ? live.title : item.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[#100d0c]/10 pt-3.5">
                  {hasLivePrice ? (
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-xl font-black text-[#100d0c]">
                          {live?.price_display}
                        </span>
                        {showListPrice && (
                          <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                            {live?.list_price_display}
                          </span>
                        )}
                        {showSavings && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                            -{live?.savings_percentage}%
                          </span>
                        )}
                      </div>
                      {live?.in_stock && (
                        <p className="font-mono text-[11px] font-bold text-emerald-700">
                          ✓ En stock en Amazon.es
                        </p>
                      )}
                    </div>
                  ) : region === "ES" && live?.is_out_of_stock ? (
                    <p className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                      ⚠️ Temporalmente sin stock
                    </p>
                  ) : region === "ES" && loading ? (
                    <div className="h-6 w-28 animate-pulse rounded-lg bg-[#ece0d8]" />
                  ) : null}

                  <div className="flex flex-col gap-2">
                    <a
                      href={href}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                    >
                      <span>{hasLivePrice ? "Comprar en Amazon.es" : "Ver precio en Amazon"}</span>
                    </a>
                    {(publishedSet.size === 0 || publishedSet.has(item.articleSlug)) && (
                      <Link
                        href={`/${item.articleSlug}/`}
                        className="text-center text-[11px] font-black text-[#0a2a9c] hover:text-[#c8101a]"
                      >
                        Leer guía técnica →
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#100d0c]/60">
          <span>
            Enlaces de afiliado de Amazon ({region === "ES" ? "Amazon.es" : "Amazon.com"}).
          </span>
          {fetchedAtLabel && (
            <span className="font-mono">
              Precios y disponibilidad comprobados el {fetchedAtLabel} (pueden variar).
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
