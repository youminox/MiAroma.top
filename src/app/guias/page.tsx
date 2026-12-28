import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Aromatización`,
  description: `Explora el archivo completo de comparativas de difusores, nebulizadores sin agua, ambientadores eléctricos, mikados, aceites esenciales y guías técnicas de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const published = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      badge="Catálogo Editorial Activo"
      description="Comparativas comerciales, análisis de modelos reales en Amazon y guías técnicas de aromatización, seguridad con mascotas y mantenimiento."
      articles={published}
      currentPage={1}
      basePath="/guias"
    />
  );
}
