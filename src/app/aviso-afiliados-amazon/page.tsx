import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Información oficial sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8]">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Aviso de Afiliados de Amazon
          </h1>
          <p className="mt-2 font-mono text-xs text-[#ece0d8]/70">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </header>

        <article className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, participa en el Programa de Afiliados de Amazon EU
            (Amazon.es) y en el Programa de Afiliados de Amazon Services LLC (Amazon.com), programas
            de publicidad para afiliados diseñados para ofrecer a los sitios web un modo de obtener
            comisiones por publicidad, publicitando e incluyendo enlaces a Amazon.es y Amazon.com.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas
            que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            Esto nunca supone ningún coste adicional para el comprador. Todos los enlaces hacia
            Amazon están debidamente etiquetados con <code>rel=&quot;nofollow sponsored&quot;</code> y
            nuestras recomendaciones se basan en criterios técnicos independientes de cobertura,
            consumo, seguridad y relación calidad-precio.
          </p>
          <p>
            Los precios y la disponibilidad de los productos pueden variar en cualquier momento en
            la tienda oficial de Amazon. Para consultas sobre este aviso puedes escribir a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </article>
      </div>
    </section>
  );
}
