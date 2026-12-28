import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pb-24 pt-32">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-5 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-4 text-base text-[#100d0c]/80">
          La guía o herramienta que buscas no existe o cambió de dirección. Puedes volver a la
          portada o probar nuestro recomendador de difusores.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn text-base">
            Ir a la portada
          </Link>
          <Link href="/recomendador/" className="more">
            Recomendador por m²
          </Link>
        </div>
      </div>
    </section>
  );
}
