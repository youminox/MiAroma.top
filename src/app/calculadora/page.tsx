import type { Metadata } from "next";
import AromaInteractiveSuite from "@/components/AromaInteractiveSuite";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Duración y Costo Mensual de Fragancias y Difusores`,
  description: `Calcula cuántos días dura tu frasco de aceite esencial, recambio eléctrico, mikado o vela y el costo mensual exacto en euros o dólares según tus horas de uso.`,
  alternates: { canonical: `${SITE_URL}/calculadora/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/calculadora/`,
    title: `Calculadora de Duración y Costo Mensual de Fragancias | ${SITE_DOMAIN}`,
    description:
      "Estima consumo diario en ml/g, duración por recambio y gasto mensual comparando ultrasónicos, nebulizadores, enchufables, mikados y velas.",
  },
};

export default function CalculadoraPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pt-16">
      <AromaInteractiveSuite publishedSlugs={publishedSlugs} initialTab="calculator" />
    </div>
  );
}
