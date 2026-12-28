import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones`,
  description: `Condiciones de uso, propiedad intelectual y limitación de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8]">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Términos y Condiciones
          </h1>
          <p className="mt-2 font-mono text-xs text-[#ece0d8]/70">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </header>

        <article className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Aceptación y titularidad</h2>
          <p>
            El acceso y navegación en <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}), implica la aceptación de estos términos de uso.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Naturaleza informativa</h2>
          <p>
            Las guías de aromatización, cálculos de consumo mensual, recomendaciones de difusores y
            orientaciones de seguridad con mascotas o personas sensibles tienen carácter informativo
            y no sustituyen el consejo médico ni veterinario profesional. Ante cualquier reacción
            respiratoria o incidente con mascotas, consulta siempre con un especialista.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Propiedad intelectual</h2>
          <p>
            Los textos, herramientas interactivas, código y diseño de {SITE_DOMAIN} son propiedad de{" "}
            {LEGAL_OWNER.name}. Las marcas comerciales y modelos citados en nuestras comparativas
            pertenecen a sus respectivos fabricantes.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Contacto</h2>
          <p>
            Para consultas legales o comerciales, escríbenos a{" "}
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
