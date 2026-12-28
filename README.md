# MiAroma.top

Guía especializada en español sobre aromatización de hogares, oficinas, hoteles y establecimientos comerciales. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada a la ciencia sensorial de los aromas (escenario fijado por scroll a 60fps con curva monótona cúbica de Hermite, riel rotatorio con esfera aromática y estela carmesí SVG auto-dibujable), un **Recomendador Interactivo de Difusores por m², Intensidad, Presupuesto y Mascotas**, una **Calculadora de Duración y Costo Mensual de Fragancias**, y **300 guías SEO verificadas** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Laboratorio Interactivo (`/recomendador/`, `/calculadora/` y Home `#herramientas`):**
  - **Recomendador de Difusores:** selecciona tipo de espacio, m² (`<15` a `200+ m²` / HVAC), intensidad, presupuesto y filtros de seguridad (perros/gatos, sin humedad, sin llama) devolviendo modelos reales de Amazon y alertas veterinarias.
  - **Calculadora de Duración y Costo Mensual:** calcula consumo diario (`ml/día` o `g/día`), días por frasco/recambio, costo mensual (`€/$`) y costo por hora activa comparando ultrasónicos, nebulizadores sin agua, ambientadores eléctricos, mikados y velas/candle warmers.
- **300 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **160 artículos transaccionales** (`16 top-ranking`, `74 single-product`, `32 product-type`, `18 brand`, `20 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **140 artículos informativos** basados en tendencias de búsqueda en español (seguridad veterinaria con gatos/perros, marketing olfativo B2B, limpieza de membranas e inyectores Venturi, *scent zoning*, fatiga olfativa y neutralización de olores difíciles) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante 120 días en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`):** conectado a Supabase (`miaroma-chat`) y gestionable desde `charlielingan.com/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (300 artículos, 20 WebP `< 100 KB`, Amazon, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
