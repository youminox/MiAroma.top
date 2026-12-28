export const SITE_DOMAIN = "MiAroma.top";
export const SITE_NAME = "MiAroma.top";
export const SITE_URL = "https://miaroma.top";
export const SITE_TAGLINE = "Guía de Aromatización, Difusores y Costo de Fragancias";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  heroSummary: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "difusores-ultrasonicos",
    name: "Difusores Ultrasónicos y de Diseño",
    shortName: "Difusores Ultrasónicos",
    description:
      "Comparativas y pruebas técnicas de difusores ultrasónicos silenciosos, cerámica mate, efecto llama y Wi-Fi de marcas como Cecotec PureAroma, Stadler Form, Vitruvi, Asakuki, InnoGear, Pranarôm, Medisana y Levoit.",
    accent: "#0a2a9c",
    heroSummary: "Bruma fría silenciosa para dormitorios, salones y escritorios",
  },
  {
    id: "nebulizadores-profesionales",
    name: "Nebulizadores Sin Agua, Hoteles y HVAC",
    shortName: "Nebulizadores y HVAC",
    description:
      "Análisis de difusores por aire frío sin agua (efecto Venturi), nebulizadores de vidrio soplado y máquinas profesionales Bluetooth/HVAC para oficinas, tiendas y hoteles de Puressentiel, Zen'Arôme, Scentiment, JCloud y AromaPlan.",
    accent: "#c8101a",
    heroSummary: "Aromatización pura en frío para 40 m² hasta 500 m² sin humedad",
  },
  {
    id: "ambientadores-electricos",
    name: "Ambientadores Eléctricos y Repuestos",
    shortName: "Ambientadores Eléctricos",
    description:
      "Guías de compra de enchufables, difusores inteligentes con app, brumas automáticas a pilas y packs ahorro de recambios para Air Wick Essential Mist, Ambi Pur 3Volution, Pura 4, Glade, Botanica y Yankee Candle ScentPlug.",
    accent: "#7a4a00",
    heroSummary: "Fragancia constante programable y comparativa de recambios",
  },
  {
    id: "mikados-y-varillas",
    name: "Mikados y Varillas Aromáticas",
    shortName: "Mikados y Varillas",
    description:
      "Rankings y reseñas de ambientadores mikado duraderos, fórmulas sin alcohol 0%, recambios XL y varillas de fibra o ratán de Rituals, Cristalinas, La Casa de los Aromas, Boles d'Olor, Cocodor y Millefiori Milano.",
    accent: "#100d0c",
    heroSummary: "Difusión pasiva continua sin enchufes ni consumo eléctrico",
  },
  {
    id: "aceites-y-fragancias",
    name: "Aceites Esenciales y Fragancias de Hotel",
    shortName: "Aceites y Fragancias",
    description:
      "Análisis de aceites esenciales puros quimiotipados (AEQT), brumas hidrosolubles, sets aromáticos superventas y fragancias estilo hotel 5 estrellas de Pranarôm, Puressentiel, Boles d'Olor, Hotel Collection, Lagunamoon, Mayjam y Plant Therapy.",
    accent: "#0a2a9c",
    heroSummary: "Pureza botánica AEQT, hidrosolubles y notas de lujo hotelero",
  },
  {
    id: "velas-y-lamparas-cataliticas",
    name: "Lámparas Catalíticas, Candle Warmers y Velas",
    shortName: "Lámparas y Velas",
    description:
      "Comparativas de lámparas catalíticas purificadoras, lámparas calentadoras de velas sin fuego con dimmer, calentadores de wax melts y velas duraderas de Maison Berger Paris, Ashleigh & Burwood, Yankee Candle, WoodWick y Voluspa.",
    accent: "#c8101a",
    heroSummary: "Purificación catalítica y aroma de vela sin llama ni hollín",
  },
  {
    id: "neutralizadores-y-espacios",
    name: "Neutralizadores de Olores, Textiles y Coche",
    shortName: "Neutralizadores y Coche",
    description:
      "Soluciones moleculares y enzimáticas contra olores de mascotas, tabaco y humedad, sprays textiles, armarios y nebulizadores USB-C de coche de Ona Gel, PowAir, Febreze, Rituals Car Perfume y Ambi Pur Car.",
    accent: "#7a4a00",
    heroSummary: "Eliminación real de olores difíciles en hogar, ropa y vehículo",
  },
  {
    id: "decoracion-y-mantenimiento",
    name: "Marketing Olfativo, Seguridad y Mantenimiento",
    shortName: "Guías y Mantenimiento",
    description:
      "Guías técnicas basadas en tendencias de búsqueda: seguridad de aceites esenciales con gatos, perros y bebés, limpieza de membranas e inyectores Venturi, scent zoning por estancia y marketing olfativo para negocios y Airbnb.",
    accent: "#100d0c",
    heroSummary: "Seguridad biológica, limpieza técnica y diseño olfativo experto",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
