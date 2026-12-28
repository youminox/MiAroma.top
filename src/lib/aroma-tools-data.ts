export type SpaceType =
  | "dormitorio"
  | "salon"
  | "cocina-bano"
  | "oficina"
  | "comercio-clinica"
  | "hotel-hvac";

export type AreaBracket = "xs" | "s" | "m" | "l" | "xl";
export type IntensityLevel = "sutil" | "equilibrada" | "intensa" | "neutralizacion";
export type BudgetBracket = "low" | "mid" | "high" | "pro";

export interface DiffuserRecommendationModel {
  id: string;
  name: string;
  brand: string;
  technology:
    | "Difusor Ultrasónico"
    | "Nebulizador Aire Frío Sin Agua"
    | "Comercial Bluetooth / HVAC"
    | "Ambientador Eléctrico / Smart"
    | "Mikado Sin Alcohol 0%"
    | "Lámpara Catalítica"
    | "Lámpara Calentadora de Velas"
    | "Neutralizador Molecular";
  badge: string;
  minAreaM2: number;
  maxAreaM2: number;
  spaces: SpaceType[];
  intensities: IntensityLevel[];
  budgets: BudgetBracket[];
  priceEstimate: string;
  monthlyCostEstimate: string;
  addsHumidity: boolean;
  hasFlameOrHighHeat: boolean;
  petSafeModeAvailable: boolean;
  whyItFits: string;
  setupTip: string;
  articleSlug: string;
  queryES: string;
  queryUS: string;
}

export const DIFFUSER_CATALOG: DiffuserRecommendationModel[] = [
  {
    id: "cecotec-purearoma-550",
    name: "Cecotec PureAroma 550 Connected",
    brand: "Cecotec",
    technology: "Difusor Ultrasónico",
    badge: "Mejor Calidad-Precio Smart",
    minAreaM2: 12,
    maxAreaM2: 35,
    spaces: ["dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["mid"],
    priceEstimate: "35 – 50 €/$",
    monthlyCostEstimate: "4 – 7 €/mes",
    addsHumidity: true,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Depósito amplio de 500 ml, control por app/Wi-Fi y temporizador hasta 12 h. Equilibra humedad ligera y aroma suave en salones medianos o dormitorios.",
    setupTip:
      "Usa agua filtrada o destilada y 5–8 gotas de aceite esencial por depósito; limpia la membrana cerámica cada 10 días.",
    articleSlug: "cecotec-purearoma-550-connected",
    queryES: "Cecotec PureAroma 550 Connected difusor",
    queryUS: "Asakuki 500ml Smart WiFi essential oil diffuser",
  },
  {
    id: "stadler-form-sophie",
    name: "Stadler Form Sophie (Inalámbrico)",
    brand: "Stadler Form",
    technology: "Difusor Ultrasónico",
    badge: "Diseño Suizo + Efecto Llama",
    minAreaM2: 10,
    maxAreaM2: 35,
    spaces: ["dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["high"],
    priceEstimate: "75 – 99 €/$",
    monthlyCostEstimate: "5 – 8 €/mes",
    addsHumidity: true,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Linterna ultrasónica con batería recargable USB-C (hasta 11 h) y luz ámbar Amber Light que simula una llama sin fuego ni calor real.",
    setupTip:
      "Ideal para terrazas cubiertas, salones o mesitas de noche donde no quieres cables visibles.",
    articleSlug: "stadler-form-sophie",
    queryES: "Stadler Form Sophie difusor aromas",
    queryUS: "Stadler Form Sophie aroma diffuser",
  },
  {
    id: "vitruvi-stone",
    name: "Vitruvi Stone Diffuser (Cerámica Mate)",
    brand: "Vitruvi",
    technology: "Difusor Ultrasónico",
    badge: "Interiorismo Minimalista",
    minAreaM2: 10,
    maxAreaM2: 45,
    spaces: ["dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["high"],
    priceEstimate: "95 – 125 €/$",
    monthlyCostEstimate: "5 – 9 €/mes",
    addsHumidity: true,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Carcasa de porcelana mate artesanal sin plástico a la vista, ciclos de 4 h continuas u 8 h intermitentes y funcionamiento ultrasilencioso.",
    setupTip:
      "El modo intermitente (30 seg ON / 30 seg OFF) duplica la duración del aceite y evita la fatiga olfativa.",
    articleSlug: "vitruvi-stone-diffuser",
    queryES: "Vitruvi Stone difusor ceramica",
    queryUS: "Vitruvi Stone ceramic essential oil diffuser",
  },
  {
    id: "asakuki-500",
    name: "Asakuki 500 ml Premium 5-en-1",
    brand: "Asakuki",
    technology: "Difusor Ultrasónico",
    badge: "Superventas Económico",
    minAreaM2: 10,
    maxAreaM2: 35,
    spaces: ["dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["low", "mid"],
    priceEstimate: "22 – 32 €/$",
    monthlyCostEstimate: "3 – 6 €/mes",
    addsHumidity: true,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Gran autonomía de hasta 16 horas con apagado automático sin agua y motor silencioso de 23 dB a precio imbatible.",
    setupTip:
      "Evita llenar por encima de la marca MAX para mantener la presión óptima de vibración ultrasónica.",
    articleSlug: "asakuki-difusor-500ml-premium",
    queryES: "Asakuki difusor aceites esenciales 500ml",
    queryUS: "Asakuki 500ml essential oil diffuser",
  },
  {
    id: "puressentiel-iconic",
    name: "Puressentiel Nebulizador I'conic",
    brand: "Puressentiel",
    technology: "Nebulizador Aire Frío Sin Agua",
    badge: "Aromaterapia Pura 100%",
    minAreaM2: 20,
    maxAreaM2: 100,
    spaces: ["salon", "oficina", "comercio-clinica"],
    intensities: ["equilibrada", "intensa"],
    budgets: ["high"],
    priceEstimate: "65 – 95 €/$",
    monthlyCostEstimate: "12 – 22 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Nebulización en frío por vidrio soplado y base de madera noble: cero agua, cero humedad añadida y máxima potencia olfativa pura hasta 100 m².",
    setupTip:
      "Programa sesiones cortas de 15–20 minutos y limpia la cristalería con alcohol de 96° cada 2 semanas para evitar obstrucciones.",
    articleSlug: "puressentiel-difusor-nebulizador-iconic",
    queryES: "Puressentiel difusor nebulizador iconic",
    queryUS: "glass wood nebulizing essential oil diffuser waterless",
  },
  {
    id: "scentiment-air",
    name: "Scentiment Difusor Aire Frío Sin Agua",
    brand: "Scentiment",
    technology: "Nebulizador Aire Frío Sin Agua",
    badge: "Efecto Hotel 5 Estrellas",
    minAreaM2: 35,
    maxAreaM2: 180,
    spaces: ["salon", "oficina", "comercio-clinica", "hotel-hvac"],
    intensities: ["equilibrada", "intensa"],
    budgets: ["high", "pro"],
    priceEstimate: "110 – 190 €/$",
    monthlyCostEstimate: "18 – 35 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Atomiza micropartículas secas en frío con control por app y horarios por días de la semana. Perfecto para pisos diáfanos, boutiques y oficinas.",
    setupTip:
      "Ajusta el ciclo inicial en 15 s ON / 180 s OFF para lograr una fragancia elegante de hotel sin disparar el gasto mensual.",
    articleSlug: "scentiment-difusor-aire-frio-sin-agua",
    queryES: "difusor nebulizador sin agua bluetooth hotel oficina",
    queryUS: "Scentiment waterless cold air diffuser",
  },
  {
    id: "jcloud-hvac",
    name: "JCloud Máquina Comercial Bluetooth / HVAC",
    brand: "JCloud",
    technology: "Comercial Bluetooth / HVAC",
    badge: "Profesional Hoteles y Locales",
    minAreaM2: 80,
    maxAreaM2: 500,
    spaces: ["oficina", "comercio-clinica", "hotel-hvac"],
    intensities: ["intensa", "equilibrada"],
    budgets: ["pro"],
    priceEstimate: "150 – 320 €/$",
    monthlyCostEstimate: "25 – 55 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: false,
    whyItFits:
      "Depósito comercial de 300–500 ml, montaje en pared o conexión directa al conducto de climatización HVAC y programación por franjas laborales.",
    setupTip:
      "Instálala siempre aguas abajo del filtro de retorno HVAC y programa el apagado automático fuera del horario de atención.",
    articleSlug: "mejores-difusores-aromas-comerciales-hoteles-oficinas",
    queryES: "difusor aromas profesional HVAC bluetooth comercial 300m2",
    queryUS: "JCloud commercial HVAC scent air machine bluetooth",
  },
  {
    id: "air-wick-essential-mist",
    name: "Air Wick Essential Mist (Bruma Automática)",
    brand: "Air Wick",
    technology: "Ambientador Eléctrico / Smart",
    badge: "Sin Cables · Muy Práctico",
    minAreaM2: 8,
    maxAreaM2: 28,
    spaces: ["cocina-bano", "dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["low"],
    priceEstimate: "14 – 22 €/$",
    monthlyCostEstimate: "5 – 8 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Funciona a pilas con ciclo automático de 8 h encendido / 16 h reposo y 3 niveles de bruma fina. Cero cables y recambios económicos en Amazon.",
    setupTip:
      "En nivel 1 (bajo) un recambio de 20 ml dura hasta 45 días reales; ideal para baños, recibidores y despachos.",
    articleSlug: "air-wick-essential-mist",
    queryES: "Air Wick Essential Mist difusor recambios",
    queryUS: "Air Wick Essential Mist diffuser refills",
  },
  {
    id: "ambi-pur-3volution",
    name: "Ambi Pur 3Volution Eléctrico",
    brand: "Ambi Pur",
    technology: "Ambientador Eléctrico / Smart",
    badge: "Anti Fatiga Olfativa",
    minAreaM2: 10,
    maxAreaM2: 35,
    spaces: ["cocina-bano", "salon", "dormitorio"],
    intensities: ["equilibrada", "intensa", "neutralizacion"],
    budgets: ["low"],
    priceEstimate: "10 – 18 €/$",
    monthlyCostEstimate: "5 – 9 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Alterna automáticamente entre 3 fragancias complementarias cada 45 minutos para evitar que el olfato se acostumbre y neutraliza olores de cocina o baño.",
    setupTip:
      "Conéctalo en un enchufe libre a media altura (sin muebles encima) y mantenlo en posición mínima para alcanzar 75–90 días por recambio.",
    articleSlug: "ambi-pur-3volution",
    queryES: "Ambi Pur 3Volution electrico recambios",
    queryUS: "Febreze Plug Scent Booster oil warmer refills",
  },
  {
    id: "pura-4-smart",
    name: "Pura 4 Smart Fragrance Diffuser",
    brand: "Pura",
    technology: "Ambientador Eléctrico / Smart",
    badge: "Smart Home Wi-Fi + Geofencing",
    minAreaM2: 15,
    maxAreaM2: 50,
    spaces: ["salon", "dormitorio", "oficina"],
    intensities: ["sutil", "equilibrada", "intensa"],
    budgets: ["mid", "high"],
    priceEstimate: "50 – 75 €/$",
    monthlyCostEstimate: "14 – 24 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Doble bahía con chip NFC que reconoce cada vial, geofencing (se apaga al salir de casa) y fragancias limpias certificadas sin ftalatos.",
    setupTip:
      "Activa el modo Away (geofencing) para ahorrar hasta un 40% en consumo de viales al mes.",
    articleSlug: "pura-4-smart-fragrance-diffuser",
    queryES: "Pura 4 Smart difusor inteligente",
    queryUS: "Pura 4 Smart Fragrance Diffuser",
  },
  {
    id: "rituals-sakura-mikado",
    name: "Rituals The Ritual of Sakura Mikado",
    brand: "Rituals",
    technology: "Mikado Sin Alcohol 0%",
    badge: "Cero Electricidad · Decorativo",
    minAreaM2: 6,
    maxAreaM2: 22,
    spaces: ["cocina-bano", "dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["mid"],
    priceEstimate: "28 – 36 €/$",
    monthlyCostEstimate: "9 – 12 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Perfuma de forma pasiva 24/7 sin ruido ni enchufes durante ~3 meses; admite botellas de recambio de 250 ml que reducen el costo por mes.",
    setupTip:
      "En baños pequeños usa solo 4–5 varillas para suavizar el aroma y prolongar la botella más allá de los 100 días.",
    articleSlug: "rituals-the-ritual-of-sakura-mikado",
    queryES: "Rituals The Ritual of Sakura barritas aromaticas mikado",
    queryUS: "Rituals The Ritual of Sakura fragrance sticks",
  },
  {
    id: "maison-berger-catalitica",
    name: "Maison Berger Paris Lámpara Catalítica",
    brand: "Maison Berger Paris",
    technology: "Lámpara Catalítica",
    badge: "Destruye Olores de Cocina y Tabaco",
    minAreaM2: 15,
    maxAreaM2: 50,
    spaces: ["cocina-bano", "salon"],
    intensities: ["neutralizacion", "intensa"],
    budgets: ["mid", "high"],
    priceEstimate: "42 – 65 €/$",
    monthlyCostEstimate: "10 – 16 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: true,
    petSafeModeAvailable: false,
    whyItFits:
      "Su quemador catalítico Air Pur System 3C oxida y destruye físicamente las moléculas de olor a fritura, tabaco o mascotas en 20 minutos sin enmascarar.",
    setupTip:
      "Enciende la piedra 2 minutos, sopla la llama, deja actuar 20–30 minutos y apaga con el tapón metálico. Cambia la mecha cada 200 usos.",
    articleSlug: "maison-berger-lampara-catalitica-cofre",
    queryES: "Maison Berger Paris lampara catalitica cofre",
    queryUS: "Maison Berger Paris catalytic lamp gift set",
  },
  {
    id: "candle-warmer-lamp",
    name: "Lámpara Calentadora de Velas con Dimmer",
    brand: "Candle Warmer Lamp",
    technology: "Lámpara Calentadora de Velas",
    badge: "Vela Sin Llama · Doble Duración",
    minAreaM2: 10,
    maxAreaM2: 35,
    spaces: ["dormitorio", "salon", "oficina"],
    intensities: ["sutil", "equilibrada"],
    budgets: ["mid"],
    priceEstimate: "28 – 48 €/$",
    monthlyCostEstimate: "6 – 12 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Funde velas de Yankee Candle, WoodWick o Voluspa desde arriba con bombilla halógena regulable: cero humo negro, cero hollín y el doble de horas de perfume.",
    setupTip:
      "Cuando la capa superior pierda olor tras 25–30 horas, retira 1 cm de cera fundida con papel absorbente para exponer cera fresca.",
    articleSlug: "mejores-lamparas-calentadoras-de-velas",
    queryES: "lampara calentadora de velas dimmer temporizador altura ajustable",
    queryUS: "candle warmer lamp dimmer timer height adjustable",
  },
  {
    id: "ona-gel-pro",
    name: "Ona Gel Pro / PowAir Neutralizador",
    brand: "Ona / PowAir",
    technology: "Neutralizador Molecular",
    badge: "Neutralización Real Mascotas",
    minAreaM2: 8,
    maxAreaM2: 40,
    spaces: ["cocina-bano", "salon", "comercio-clinica"],
    intensities: ["neutralizacion"],
    budgets: ["low", "mid"],
    priceEstimate: "18 – 32 €/$",
    monthlyCostEstimate: "7 – 14 €/mes",
    addsHumidity: false,
    hasFlameOrHighHeat: false,
    petSafeModeAvailable: true,
    whyItFits:
      "Gel neutralizador de grado profesional que se une químicamente a aminas de mascotas, humedad y tabaco en lugar de taparlos con perfume pesado.",
    setupTip:
      "Abre solo una rendija o reparte pequeñas porciones en cuencos elevados lejos del alcance de perros y gatos.",
    articleSlug: "mejores-neutralizadores-de-olores-mascotas-hogar",
    queryES: "Ona Gel Pro neutralizador olores mascotas",
    queryUS: "ONA Gel Pro odor neutralizer",
  },
];

export interface CalculatorSystemPreset {
  id: "ultrasonic" | "nebulizer" | "electric" | "mikado" | "candle-warmer";
  label: string;
  shortLabel: string;
  description: string;
  unitLabel: string;
  defaultBottleSize: number;
  minBottleSize: number;
  maxBottleSize: number;
  defaultPrice: number;
  defaultHoursPerDay: number;
  defaultIntensity: number; // 1..5
  /** Base consumption in unitLabel per active hour at intensity 3 */
  baseRatePerHour: number;
  intensityMultipliers: [number, number, number, number, number];
  tip: string;
  relatedSlug: string;
}

export const CALCULATOR_PRESETS: CalculatorSystemPreset[] = [
  {
    id: "ultrasonic",
    label: "Difusor Ultrasónico (Agua + Gotas)",
    shortLabel: "Ultrasónico",
    description: "1 ml equivale aprox. a 20 gotas de aceite esencial diluido en depósito de agua.",
    unitLabel: "ml",
    defaultBottleSize: 15,
    minBottleSize: 5,
    maxBottleSize: 100,
    defaultPrice: 12,
    defaultHoursPerDay: 4,
    defaultIntensity: 3,
    baseRatePerHour: 0.085, // ~6-7 drops per 4h session (~0.34 ml/day at 4h)
    intensityMultipliers: [0.55, 0.78, 1.0, 1.35, 1.75],
    tip: "Usar modo intermitente (30s ON / 30s OFF) recorta el consumo de aceite esencial hasta un 45% sin perder confort olfativo.",
    relatedSlug: "mejores-difusores-de-aromas",
  },
  {
    id: "nebulizer",
    label: "Nebulizador Sin Agua / Aire Frío (Venturi)",
    shortLabel: "Nebulizador Sin Agua",
    description: "Atomiza aceite puro por ciclos ON/OFF sin agua. Consumo proporcional al tiempo activo.",
    unitLabel: "ml",
    defaultBottleSize: 100,
    minBottleSize: 10,
    maxBottleSize: 500,
    defaultPrice: 36,
    defaultHoursPerDay: 8,
    defaultIntensity: 3,
    baseRatePerHour: 0.28, // ~0.28 ml/h at medium duty cycle (e.g. 15s ON / 120s OFF)
    intensityMultipliers: [0.42, 0.7, 1.0, 1.48, 2.15],
    tip: "En nebulizadores comerciales o de salón, bajar de ciclo 30s/60s a 15s/150s ahorra más del 60% mensual y evita saturar a los clientes.",
    relatedSlug: "mejores-nebulizadores-aromas-sin-agua",
  },
  {
    id: "electric",
    label: "Ambientador Eléctrico / Bruma Automática",
    shortLabel: "Eléctrico / Recambio",
    description: "Recambios tipo Air Wick Essential Mist (20 ml), Ambi Pur 3Volution (20 ml) o Pura 4 (10 ml).",
    unitLabel: "ml",
    defaultBottleSize: 20,
    minBottleSize: 10,
    maxBottleSize: 60,
    defaultPrice: 6.5,
    defaultHoursPerDay: 12,
    defaultIntensity: 2,
    baseRatePerHour: 0.042, // ~0.5 ml/day at intensity 3 (40 days for 20ml)
    intensityMultipliers: [0.55, 0.75, 1.0, 1.4, 1.9],
    tip: "Comprar packs ahorro de 4 o 6 recambios originales en Amazon reduce el costo por mililitro entre un 25% y un 40%.",
    relatedSlug: "mejores-ambientadores-electricos-hogar",
  },
  {
    id: "mikado",
    label: "Mikado de Varillas (Evaporación Continua)",
    shortLabel: "Mikado",
    description: "Evaporación pasiva 24h regulada por el número de varillas (de 3 a 10) y base con/sin alcohol.",
    unitLabel: "ml",
    defaultBottleSize: 200,
    minBottleSize: 50,
    maxBottleSize: 500,
    defaultPrice: 24,
    defaultHoursPerDay: 24,
    defaultIntensity: 3,
    baseRatePerHour: 0.115, // ~2.76 ml/day -> ~72 days for 200ml
    intensityMultipliers: [0.55, 0.78, 1.0, 1.32, 1.7],
    tip: "Los mikados 0% alcohol (tipo Cristalinas) y las varillas de fibra con 4–5 bastones duran hasta un 35% más que los de base alcohólica en corrientes de aire.",
    relatedSlug: "mejores-mikados-duraderos-hogar",
  },
  {
    id: "candle-warmer",
    label: "Vela Aromática / Lámpara Calentadora",
    shortLabel: "Vela / Warmer",
    description: "Cera en gramos (tarro mediano/grande 400–620 g). Bajo lámpara halógena rinde casi el doble.",
    unitLabel: "g",
    defaultBottleSize: 550,
    minBottleSize: 150,
    maxBottleSize: 900,
    defaultPrice: 26,
    defaultHoursPerDay: 3,
    defaultIntensity: 2,
    baseRatePerHour: 4.2, // ~130h for 550g at intensity 3; under warmer (intensity 1-2) ~220-260h
    intensityMultipliers: [0.48, 0.68, 1.0, 1.25, 1.55],
    tip: "Usar intensidad 1–2 en una lámpara calentadora (candle warmer) evita el hollín y extiende una vela de 550 g por encima de las 200 horas aromáticas.",
    relatedSlug: "mejores-lamparas-calentadoras-de-velas",
  },
];
