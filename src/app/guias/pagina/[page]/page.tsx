import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Math.max(1, Number(page) || 1);
  return {
    title: `Guías y Comparativas de Aromatización — Página ${pageNum}`,
    description: `Página ${pageNum} del archivo completo de análisis de difusores, nebulizadores, aceites esenciales y ambientadores.`,
    alternates: { canonical: `${SITE_URL}/guias/pagina/${pageNum}/` },
    robots: { index: false, follow: true },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  const published = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(published.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      badge={`Catálogo Editorial · Página ${pageNum}`}
      description="Archivo paginado de todas las comparativas y guías técnicas publicadas actualmente en MiAroma.top."
      articles={published}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
