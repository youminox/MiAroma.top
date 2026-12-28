import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad, cookies, Google AdSense, Amazon Afiliados y chat en línea de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8]">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Política de Privacidad
          </h1>
          <p className="mt-2 font-mono text-xs text-[#ece0d8]/70">
            Responsable: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </header>

        <article className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Identidad del Responsable</h2>
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong> pertenece a{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Datos recopilados y finalidad</h2>
          <p>
            No exigimos registro para leer nuestras guías ni para utilizar el Recomendador de
            Difusores o la Calculadora de Costo Mensual. Si utilizas voluntariamente el chat de
            asistencia en línea, almacenamos únicamente el identificador anónimo de sesión y el
            historial de la consulta para responder tus preguntas y mejorar la precisión técnica de
            las respuestas.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">
            3. Publicidad (Google AdSense) y Enlaces de Afiliado (Amazon)
          </h2>
          <p>
            {SITE_DOMAIN} utiliza Google AdSense para mostrar anuncios y enlaces del Programa de
            Afiliados de Amazon. Proveedores terceros, incluido Google, pueden utilizar cookies para
            publicar anuncios basados en visitas anteriores del usuario. Puedes gestionar o
            desactivar la personalización de anuncios desde la configuración de tu cuenta de Google.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del usuario</h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada al
            chat o por correo escribiendo directamente a{" "}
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
