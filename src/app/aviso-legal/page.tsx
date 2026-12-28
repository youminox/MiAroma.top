import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Datos identificativos del titular, propiedad del dominio ${SITE_DOMAIN} y canales de contacto directo.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8]">
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Aviso Legal y Contacto
          </h1>
          <p className="mt-2 font-mono text-xs text-[#ece0d8]/70">
            Dominio: {SITE_DOMAIN} · Titular: {LEGAL_OWNER.name}
          </p>
        </header>

        <article className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <p>
            En cumplimiento del deber de información y transparencia digital, se hace constar que el
            sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de:
          </p>
          <ul className="space-y-2 rounded-2xl bg-[#f6eee9] p-5 text-sm">
            <li>
              <strong>Propietario Legal:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li>
              <strong>Temática:</strong> Guía especializada en español sobre aromatización de
              hogares, oficinas, hoteles y comercios, difusores, aceites y cálculo de consumo.
            </li>
          </ul>
          <p>
            Para cualquier consulta editorial, corrección de datos técnicos o comunicación legal,
            puedes escribirnos directamente a{" "}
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
