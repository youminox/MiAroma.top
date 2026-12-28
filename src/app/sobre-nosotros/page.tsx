import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Cómo investigamos, comparamos y evaluamos difusores ultrasónicos, nebulizadores sin agua, ambientadores eléctricos, mikados y aceites esenciales en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Cómo investigamos y evaluamos los equipos de aromatización
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/82">
            {SITE_DOMAIN} es una publicación independiente propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), especializada en aromatización de hogares, oficinas, hoteles y
            comercios.
          </p>
        </header>

        <article className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-10">
          <h2 className="text-2xl font-black text-[#100d0c]">
            Cinco criterios técnicos detrás de cada comparativa
          </h2>
          <ul className="space-y-3 text-[16px] leading-relaxed text-[#100d0c]/85">
            <li>
              <strong>1. Tecnología real verificada:</strong> Distinguimos siempre entre difusión
              ultrasónica con agua, nebulización en frío por efecto Venturi, sistemas HVAC,
              evaporación capilar (mikados), calor halógeno y catálisis por platino.
            </li>
            <li>
              <strong>2. Cobertura honesta en m²:</strong> Contrastamos las cifras comerciales con
              el caudal real (ml/h), la capacidad del depósito y la altura media de techos para que
              no compres un equipo insuficiente.
            </li>
            <li>
              <strong>3. Costo mensual total (TCO):</strong> No nos fijamos solo en el precio del
              aparato, sino en cuánto cuesta al mes reponer sus aceites, viales o recambios
              propietarios.
            </li>
            <li>
              <strong>4. Seguridad doméstica y veterinaria:</strong> Evaluamos niveles de ruido
              (dB), ausencia de llama, cumplimiento IFRA y precauciones obligatorias en hogares con
              perros, gatos, bebés o personas sensibles.
            </li>
            <li>
              <strong>5. Mantenimiento y disponibilidad real en Amazon:</strong> Priorizamos marcas
              y modelos con recambios accesibles en Amazon España y Amazon USA/Latinoamérica.
            </li>
          </ul>
          <p className="text-sm text-[#100d0c]/75">
            ¿Dudas o sugerencias editoriales? Escríbenos a{" "}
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
