import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelAromaScrollFilm from "@/components/home/RavelAromaScrollFilm";
import RavelAromaShowcaseSection from "@/components/home/RavelAromaShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import AromaInteractiveSuite from "@/components/AromaInteractiveSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Aromatización, Difusores y Costo de Fragancias`,
  description:
    "Guía especializada en español sobre aromatización de hogares, oficinas, hoteles y comercios. Recomendador interactivo de difusores por m², calculadora de duración y costo mensual de fragancias, y comparativas en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Difusores, Nebulizadores, Aceites y Calculadora de Fragancias`,
    description:
      "Encuentra el difusor exacto para tu espacio en m², calcula cuánto cuesta al mes mantener tu aroma favorito y compara modelos reales en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué diferencia hay entre un difusor ultrasónico y un nebulizador sin agua?",
    a: "El difusor ultrasónico mezcla unas gotas de aceite esencial en un depósito de agua y vibra para liberar bruma fría ligera (ideal para 10–35 m² con gasto mínimo de aceite). El nebulizador sin agua usa aire a presión (efecto Venturi) directo desde el frasco: proyecta micropartículas secas sin añadir humedad y perfuma espacios amplios de 40 a 500 m² con intensidad de hotel.",
  },
  {
    q: "¿Cuánto cuesta al mes mantener un difusor eléctrico o un nebulizador?",
    a: "Un difusor ultrasónico usado 4 horas diarias gasta entre 4 y 8 €/$ al mes en aceites esenciales; un ambientador eléctrico como Air Wick Essential Mist o Ambi Pur 3Volution ronda entre 5 y 9 €/$ al mes; y un nebulizador comercial sin agua oscila entre 15 y 45 €/$ al mes según el ciclo de segundos ON/OFF programado.",
  },
  {
    q: "¿Son seguros los difusores de aceites esenciales si tengo gatos o perros?",
    a: "Requieren precauciones estrictas. Los gatos carecen de la enzima hepática glucuronil transferasa y no metabolizan ciertos terpenos y fenoles. Evita siempre árbol de té, eucalipto, menta, canela, clavo y cítricos concentrados; usa sesiones cortas de 15–20 minutos en habitaciones ventiladas y deja la puerta abierta para que la mascota pueda salir.",
  },
  {
    q: "¿Qué sistema elimina de verdad olores de cocina, mascotas o tabaco sin taparlos?",
    a: "Los perfumes convencionales solo enmascaran el mal olor. Para destruirlo químicamente funcionan los neutralizadores moleculares (como Ona Gel o PowAir), las lámparas catalíticas (Maison Berger / Ashleigh & Burwood) y los purificadores con filtro de carbón activo.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Aroma Film (700svh) + Fixed Crimson Rail */}
      <RavelAromaScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Scent Trail */}
      <RavelAromaShowcaseSection />

      {/* 3. Interactive Diffuser Recommender & Monthly Fragrance Cost Calculator */}
      <AromaInteractiveSuite publishedSlugs={publishedSlugs} />

      {/* 3.5 Live Amazon.es / Amazon.com Star Aromatherapy Showcase */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de Cecotec PureAroma, Stadler Form, Vitruvi, Asakuki, Puressentiel,
                  Scentiment, Air Wick, Ambi Pur, Pura 4, Rituals y Maison Berger en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer análisis →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Clusters Explorer */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              8 Especialidades de Aromatización
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora por tecnología o espacio.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: cluster.accent }}
                    />
                    <span className="font-mono text-xs font-bold text-[#100d0c]/55">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.shortName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {cluster.heroSummary}
                  </p>
                </div>
                <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                  Abrir categoría →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Trend Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
                  Tendencias, Seguridad y Mantenimiento
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías prácticas para dominar tu aroma.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c]/50 hover:shadow-lg"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-[#0a2a9c]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      Guía Técnica · {art.readTime}
                    </span>
                    <h3 className="mt-3 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#0a2a9c]">
                      {art.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {art.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#0a2a9c]">
                    Leer guía →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap max-w-4xl">
          <h2 className="ravel-h text-4xl sm:text-5xl">
            Dudas frecuentes sobre aromatización.
          </h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-[#100d0c]/12 bg-white p-6 shadow-sm"
              >
                <summary className="cursor-pointer list-none font-black text-[#100d0c] marker:hidden">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-base sm:text-lg">{item.q}</span>
                    <span className="font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </div>
                </summary>
                <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-[15px] leading-relaxed text-[#100d0c]/82">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
