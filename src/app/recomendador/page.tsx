import type { Metadata } from "next";
import AromaInteractiveSuite from "@/components/AromaInteractiveSuite";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Recomendador Interactivo de Difusores de Aromas por m²`,
  description: `Encuentra el difusor ultrasónico, nebulizador sin agua, ambientador eléctrico o mikado ideal según los m² de tu casa, oficina, hotel o comercio, presupuesto y mascotas.`,
  alternates: { canonical: `${SITE_URL}/recomendador/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/recomendador/`,
    title: `Recomendador de Difusores por m² y Presupuesto | ${SITE_DOMAIN}`,
    description:
      "Configurador interactivo para elegir tecnología de aromatización y modelos reales de Amazon sin errores.",
  },
};

export default function RecomendadorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pt-16">
      <AromaInteractiveSuite publishedSlugs={publishedSlugs} initialTab="recommender" />
    </div>
  );
}
