import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO, type ArticleData, type ArticleTable } from "@/lib/types";

function stripStaticPriceColumns(table: ArticleTable): ArticleTable {
  const keepIndices = table.headers
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => !/\bprecio\b/i.test(h))
    .map(({ i }) => i);

  if (keepIndices.length === table.headers.length || keepIndices.length === 0) {
    return table;
  }

  return {
    ...table,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndices.map((i) => row[i] ?? "")),
  };
}

function slugifyId(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const showImage = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-analizados",
      label:
        article.type === "transactional"
          ? article.transactionalSubtype === "single-product"
            ? "Análisis técnico y alternativas en Amazon"
            : article.transactionalSubtype === "vs-comparison"
              ? "Modelos enfrentados cara a cara"
              : "Mejores modelos recomendados en Amazon"
          : "Producto recomendado en Amazon",
    });
  }
  article.sections.forEach((sec, idx) => {
    tocItems.push({ id: sec.id || slugifyId(sec.heading, idx), label: sec.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const schemaGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.shortName,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
              { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
            ]
          : [{ "@type": "ListItem", position: 2, name: article.title, item: canonicalUrl }]),
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt || article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      mainEntityOfPage: canonicalUrl,
      ...(showImage && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length >= 2
  ) {
    schemaGraph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((prod, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: prod.name,
      })),
    });
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": schemaGraph,
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="pb-24 pt-24 sm:pt-28">
        <div className="wrap max-w-5xl">
          {/* Breadcrumbs */}
          <nav
            aria-label="Migas de pan"
            className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="truncate font-semibold text-[#100d0c]">{article.title}</span>
          </nav>

          {/* Vault Notice (if accessed directly before releaseAt) */}
          {!isPublished && (
            <div className="mb-6 rounded-2xl border border-[#7a4a00]/30 bg-[#7a4a00]/10 px-5 py-3 text-xs font-bold text-[#7a4a00]">
              Edición programada para publicación indexable el {article.releaseAt}.
            </div>
          )}

          {/* Header Variant 1 (With Real WebP Image) vs Variant 2 (Clean Typographic Editorial Header) */}
          {showImage && article.image ? (
            <header className="overflow-hidden rounded-[2.25rem] border border-[#100d0c]/12 bg-white shadow-xl">
              <div className="grid items-center gap-0 md:grid-cols-12">
                <div className="min-w-0 space-y-4 p-7 sm:p-10 md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                      {article.transactionalSubtype
                        ? SUBTYPE_LABELS[article.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    {cluster && (
                      <Link
                        href={`/categoria/${cluster.id}/`}
                        className="inline-flex rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-[11px] font-bold text-[#100d0c] hover:bg-[#100d0c] hover:text-white"
                      >
                        {cluster.shortName}
                      </Link>
                    )}
                  </div>

                  <h1 className="text-3xl font-black leading-[0.98] tracking-[-0.045em] text-[#100d0c] sm:text-5xl">
                    {article.title}
                  </h1>

                  <p className="text-sm leading-relaxed text-[#100d0c]/75 sm:text-base">
                    {article.metaDescription}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 border-t border-[#100d0c]/10 pt-4 font-mono text-xs text-[#100d0c]/65">
                    <span>Por {LEGAL_OWNER.name}</span>
                    <span>•</span>
                    <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                </div>

                <div className="min-w-0 h-full min-h-[260px] bg-[#e0d4ce] md:col-span-5">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </header>
          ) : (
            <header className="relative overflow-hidden rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-7 text-[#ece0d8] shadow-xl sm:p-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#c8101a]/20 blur-3xl"
              />
              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white ${
                      article.type === "transactional" ? "bg-[#c8101a]" : "bg-[#0a2a9c]"
                    }`}
                  >
                    {article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía Especializada"}
                  </span>
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className="inline-flex rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-[#ece0d8] hover:bg-white/20"
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                </div>

                <h1 className="text-3xl font-black leading-[1.0] tracking-[-0.045em] text-white sm:text-5xl">
                  {article.title}
                </h1>

                <p className="max-w-3xl text-base leading-relaxed text-[#ece0d8]/82">
                  {article.metaDescription}
                </p>

                <div className="flex flex-wrap items-center gap-4 border-t border-white/12 pt-4 font-mono text-xs text-[#ece0d8]/65">
                  <span>Por {LEGAL_OWNER.name}</span>
                  <span>•</span>
                  <span>Actualizado: {article.updatedAt || article.releaseAt}</span>
                  <span>•</span>
                  <span>{article.readTime}</span>
                </div>
              </div>
            </header>
          )}

          {/* Affiliate Disclosure */}
          <div className="mt-5 rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9] px-5 py-3 text-xs leading-relaxed text-[#100d0c]/75">
            <strong>Transparencia Editorial:</strong> {SITE_DOMAIN} participa en el Programa de
            Afiliados de Amazon España y Amazon EE. UU./Latam. Los enlaces a productos pueden
            generarnos una comisión sin variar tu precio final.{" "}
            <Link href="/aviso-afiliados-amazon/" className="font-bold underline hover:text-[#c8101a]">
              Ver aviso completo
            </Link>
            .
          </div>

          {/* Aroma Technical Spec Badges (if present) */}
          {article.aromaSpecBadge && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {article.aromaSpecBadge.technology && (
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                    Tecnología
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">
                    {article.aromaSpecBadge.technology}
                  </p>
                </div>
              )}
              {article.aromaSpecBadge.coverage && (
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                    Cobertura
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">
                    {article.aromaSpecBadge.coverage}
                  </p>
                </div>
              )}
              {article.aromaSpecBadge.estimatedMonthlyCost && (
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#7a4a00]">
                    Gasto Estimado
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">
                    {article.aromaSpecBadge.estimatedMonthlyCost}
                  </p>
                </div>
              )}
              {article.aromaSpecBadge.petSafety && (
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                    Seguridad Mascotas
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">
                    {article.aromaSpecBadge.petSafety}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Direct Answer / Quick Verdict Box (Featured Snippets & Retention) */}
          <section className="mt-7 rounded-[1.75rem] border-l-4 border-[#c8101a] bg-white p-6 shadow-sm sm:p-8">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              {article.type === "transactional"
                ? "Veredicto Rápido y Puntos Clave"
                : "Respuesta Directa y Resumen Técnico"}
            </p>
            <p className="mt-2.5 text-[17px] font-semibold leading-relaxed text-[#100d0c]">
              {article.directAnswer}
            </p>
          </section>

          {/* Table of Contents (Jump Links) */}
          {tocItems.length > 0 && (
            <nav
              aria-label="Tabla de contenidos"
              className="mt-6 rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-5 sm:p-6"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/70">
                Índice de Contenidos
              </p>
              <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {tocItems.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex items-baseline gap-2 font-bold text-[#100d0c] hover:text-[#c8101a]"
                    >
                      <span className="font-mono text-xs text-[#c8101a]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Above-the-Fold Quick Comparison Table */}
          {article.comparisonTable && article.comparisonTable.rows.length > 0 && (() => {
            const safeTable = stripStaticPriceColumns(article.comparisonTable);
            return (
              <section id="tabla-comparativa" className="mt-10 scroll-mt-24">
                <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                  {safeTable.caption || "Tabla comparativa técnica"}
                </h2>
                <div className="mt-4 overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#100d0c] text-[#ece0d8]">
                        {safeTable.headers.map((h, i) => (
                          <th key={i} className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {safeTable.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-t border-[#100d0c]/10 odd:bg-white even:bg-[#faf5f2]"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-3.5 ${
                                cIdx === 0 ? "font-black text-[#100d0c]" : "text-[#100d0c]/85"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })()}

          {/* Amazon Products Showcase (Live ES Creators API + Tarjetas/Tabla Toggle) */}
          {article.products && article.products.length > 0 && (
            <AmazonLiveComparisonBlock
              products={article.products}
              heading={
                article.type === "transactional"
                  ? article.transactionalSubtype === "single-product"
                    ? "Análisis del modelo y alternativas directas en Amazon"
                    : article.transactionalSubtype === "vs-comparison"
                      ? "Los modelos enfrentados cara a cara"
                      : "Modelos seleccionados y analizados en Amazon"
                  : "Equipo recomendado en Amazon para esta guía"
              }
            />
          )}

          {/* Deep Editorial Sections */}
          <div className="mt-12 space-y-10">
            {article.sections.map((sec, idx) => {
              const sid = sec.id || slugifyId(sec.heading, idx);
              return (
                <section key={sid} id={sid} className="scroll-mt-24 space-y-4">
                  {sec.level === 3 ? (
                    <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                      {sec.heading}
                    </h3>
                  ) : (
                    <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                      {sec.heading}
                    </h2>
                  )}

                  {(sec.paragraphs || []).map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[17px] leading-[1.7] text-[#100d0c]/88"
                    >
                      {p}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2.5 rounded-2xl border border-[#100d0c]/10 bg-white p-5 text-[16px] text-[#100d0c]/88">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <aside className="rounded-2xl border border-[#0a2a9c]/20 bg-[#0a2a9c]/[0.06] p-5">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                        {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#100d0c]/90">
                        {sec.callout.text}
                      </p>
                    </aside>
                  )}

                  {sec.table && sec.table.rows.length > 0 && (() => {
                    const safeSecTable = stripStaticPriceColumns(sec.table);
                    return (
                      <div className="overflow-x-auto rounded-2xl border border-[#100d0c]/12 bg-white shadow-sm">
                        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                          <thead>
                            <tr className="bg-[#100d0c] text-[#ece0d8]">
                              {safeSecTable.headers.map((h, hi) => (
                                <th key={hi} className="px-4 py-3 font-mono text-xs font-bold uppercase">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {safeSecTable.rows.map((r, ri) => (
                              <tr
                                key={ri}
                                className="border-t border-[#100d0c]/10 odd:bg-white even:bg-[#faf5f2]"
                              >
                                {r.map((c, ci) => (
                                  <td
                                    key={ci}
                                    className={`px-4 py-3 ${
                                      ci === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/85"
                                    }`}
                                  >
                                    {c}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </section>
              );
            })}
          </div>

          {/* Buyer's Guide */}
          {article.buyersGuide && article.buyersGuide.paragraphs.length > 0 && (
            <section
              id="guia-de-compra"
              className="mt-12 scroll-mt-24 space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9"
            >
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                Criterios Prácticos de Elección
              </span>
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                {article.buyersGuide.heading}
              </h2>
              {article.buyersGuide.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[16px] leading-[1.7] text-[#100d0c]/88">
                  {p}
                </p>
              ))}
            </section>
          )}

          {/* Interactive Tools CTA Banner */}
          <section className="mt-12 rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="max-w-xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                  Herramientas Gratuitas · {SITE_DOMAIN}
                </p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
                  ¿Dudas entre tecnologías o cuánto gastarás al mes en recambios?
                </h2>
                <p className="mt-2 text-sm text-[#ece0d8]/80">
                  Prueba nuestro recomendador por m² y calcula el consumo diario y mensual real de
                  cada difusor, mikado o ambientador eléctrico.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/recomendador/" className="btn text-base">
                  Recomendador
                </Link>
                <Link
                  href="/calculadora/"
                  className="inline-flex min-h-[56px] items-center justify-center rounded-full border border-white/25 px-6 text-base font-black text-white transition-colors hover:border-[#c8101a] hover:bg-[#c8101a]"
                >
                  Calculadora
                </Link>
              </div>
            </div>
          </section>

          {/* FAQs Accordion */}
          {article.faqs && article.faqs.length > 0 && (
            <section id="preguntas-frecuentes" className="mt-12 scroll-mt-24">
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                Preguntas frecuentes
              </h2>
              <div className="mt-5 space-y-3">
                {article.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5 shadow-sm"
                  >
                    <summary className="cursor-pointer list-none font-black text-[#100d0c] marker:hidden">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-base sm:text-lg">{faq.question}</span>
                        <span className="font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                          +
                        </span>
                      </div>
                    </summary>
                    <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-[15px] leading-relaxed text-[#100d0c]/82">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* E-E-A-T Author Box */}
          <section className="mt-12 rounded-[1.75rem] border border-[#100d0c]/12 bg-[#f6eee9] p-6 sm:p-7">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Autoría y Metodología Editorial
            </p>
            <p className="mt-2 text-base font-black text-[#100d0c]">
              Revisado por{" "}
              <Link
                href="/carlos-eden-lingan-borja/"
                className="underline decoration-[#c8101a] decoration-2 underline-offset-4 hover:text-[#c8101a]"
              >
                {LEGAL_OWNER.name}
              </Link>{" "}
              y el equipo editorial de {SITE_DOMAIN}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/78">
              Evaluamos cada difusor, nebulizador, ambientador eléctrico y aceite aromático según
              su caudal real, cobertura en m², nivel sonoro, consumo mensual en recambios y
              seguridad doméstica.{" "}
              <Link href="/sobre-nosotros/" className="font-bold underline hover:text-[#c8101a]">
                Cómo investigamos los productos
              </Link>
              .
            </p>
          </section>

          {/* Dynamic Published Related Articles (0 links to vault / noindex) */}
          {related.length > 0 && (
            <section className="mt-14">
              <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
                Guías y comparativas relacionadas
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/${rel.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#c8101a]/50 hover:shadow-md"
                  >
                    <div>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          rel.type === "transactional"
                            ? "bg-[#c8101a]/12 text-[#c8101a]"
                            : "bg-[#0a2a9c]/10 text-[#0a2a9c]"
                        }`}
                      >
                        {rel.transactionalSubtype
                          ? SUBTYPE_LABELS[rel.transactionalSubtype]
                          : "Guía"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {rel.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer ahora →
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
