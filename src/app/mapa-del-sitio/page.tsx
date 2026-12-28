import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio`,
  description: `Índice HTML completo de páginas principales, herramientas interactivas, categorías y guías activas de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8]">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Mapa del Sitio · {SITE_DOMAIN}
          </h1>
          <p className="mt-2 text-sm text-[#ece0d8]/80">
            Índice rastreable actualizado automáticamente con las {published.length} publicaciones
            activas en este momento.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Herramientas</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#0a2a9c]">
              <li><Link href="/" className="hover:text-[#c8101a]">Inicio ({SITE_DOMAIN})</Link></li>
              <li><Link href="/recomendador/" className="hover:text-[#c8101a]">Recomendador Interactivo de Difusores por m²</Link></li>
              <li><Link href="/calculadora/" className="hover:text-[#c8101a]">Calculadora de Duración y Costo Mensual de Fragancias</Link></li>
              <li><Link href="/guias/" className="hover:text-[#c8101a]">Archivo de Guías y Comparativas</Link></li>
              <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a]">Propietario Legal: CARLOS EDEN LINGAN BORJA</Link></li>
              <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a]">Sobre Nosotros y Metodología Editorial</Link></li>
              <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a]">Política de Privacidad</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a]">Términos y Condiciones</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6">
            <h2 className="text-xl font-black text-[#100d0c]">Categorías Temáticas</h2>
            <ul className="mt-4 space-y-2 text-sm font-bold text-[#0a2a9c]">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((cluster) => {
            const list = published.filter((a) => a.cluster === cluster.id);
            if (list.length === 0) return null;
            return (
              <div
                key={cluster.id}
                className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6"
              >
                <h2 className="text-lg font-black text-[#100d0c]">
                  {cluster.name}{" "}
                  <span className="font-mono text-xs text-[#c8101a]">({list.length})</span>
                </h2>
                <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {list.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
