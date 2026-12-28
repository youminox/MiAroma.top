"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  CALCULATOR_PRESETS,
  DIFFUSER_CATALOG,
  type AreaBracket,
  type BudgetBracket,
  type IntensityLevel,
  type SpaceType,
} from "@/lib/aroma-tools-data";
import { SWITCH_TOOL_EVENT } from "@/lib/chat-constants";

const AREA_M2_MAP: Record<AreaBracket, { label: string; m2: number }> = {
  xs: { label: "Menos de 15 m² (baño, escritorio)", m2: 12 },
  s: { label: "15 a 35 m² (dormitorio, despacho)", m2: 25 },
  m: { label: "35 a 80 m² (salón abierto, estudio)", m2: 55 },
  l: { label: "80 a 200 m² (oficina, clínica, tienda)", m2: 130 },
  xl: { label: "Más de 200 m² (hotel, lobby, HVAC)", m2: 300 },
};

const SPACE_LABELS: Record<SpaceType, string> = {
  dormitorio: "Dormitorio / Descanso",
  salon: "Salón / Comedor",
  "cocina-bano": "Cocina / Baño",
  oficina: "Oficina / Despacho",
  "comercio-clinica": "Tienda / Clínica",
  "hotel-hvac": "Hotel / Airbnb / HVAC",
};

const INTENSITY_LABELS: Record<IntensityLevel, string> = {
  sutil: "Sutil y relajante",
  equilibrada: "Equilibrada continua",
  intensa: "Alta (efecto hotel 5★)",
  neutralizacion: "Neutralizar malos olores",
};

const BUDGET_LABELS: Record<BudgetBracket, string> = {
  low: "< 25 €/$",
  mid: "25 – 60 €/$",
  high: "60 – 140 €/$",
  pro: "140+ €/$ Profesional",
};

export default function AromaInteractiveSuite({
  publishedSlugs = [],
  initialTab = "recommender",
}: {
  publishedSlugs?: string[];
  initialTab?: "recommender" | "calculator";
}) {
  const [activeTab, setActiveTab] = useState<"recommender" | "calculator">(initialTab);
  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  // Recommender state
  const [space, setSpace] = useState<SpaceType>("salon");
  const [area, setArea] = useState<AreaBracket>("m");
  const [intensity, setIntensity] = useState<IntensityLevel>("equilibrada");
  const [budget, setBudget] = useState<BudgetBracket>("mid");
  const [hasPets, setHasPets] = useState(false);
  const [noHumidity, setNoHumidity] = useState(false);
  const [noFlame, setNoFlame] = useState(true);

  // Calculator state
  const [calcSystemId, setCalcSystemId] = useState<
    "ultrasonic" | "nebulizer" | "electric" | "mikado" | "candle-warmer"
  >("ultrasonic");
  const preset = useMemo(
    () => CALCULATOR_PRESETS.find((p) => p.id === calcSystemId) || CALCULATOR_PRESETS[0],
    [calcSystemId]
  );
  const [bottleSize, setBottleSize] = useState<number>(preset.defaultBottleSize);
  const [bottlePrice, setBottlePrice] = useState<number>(preset.defaultPrice);
  const [hoursPerDay, setHoursPerDay] = useState<number>(preset.defaultHoursPerDay);
  const [calcIntensity, setCalcIntensity] = useState<number>(preset.defaultIntensity);
  const [currency, setCurrency] = useState<"€" | "$">("€");

  useEffect(() => {
    setBottleSize(preset.defaultBottleSize);
    setBottlePrice(preset.defaultPrice);
    setHoursPerDay(preset.defaultHoursPerDay);
    setCalcIntensity(preset.defaultIntensity);
  }, [preset]);

  useEffect(() => {
    const onSwitch = (e: Event) => {
      const tab = (e as CustomEvent<{ tab?: "recommender" | "calculator" }>).detail?.tab;
      if (tab === "recommender" || tab === "calculator") setActiveTab(tab);
    };
    window.addEventListener(SWITCH_TOOL_EVENT, onSwitch);
    return () => window.removeEventListener(SWITCH_TOOL_EVENT, onSwitch);
  }, []);

  const recommendations = useMemo(() => {
    const targetM2 = AREA_M2_MAP[area].m2;
    const scored = DIFFUSER_CATALOG.map((item) => {
      let score = 0;
      if (item.spaces.includes(space)) score += 32;
      if (targetM2 >= item.minAreaM2 && targetM2 <= item.maxAreaM2) score += 34;
      else if (targetM2 < item.minAreaM2) score += 12;
      else if (targetM2 <= item.maxAreaM2 * 1.35) score += 14;
      if (item.intensities.includes(intensity)) score += 24;
      if (item.budgets.includes(budget)) score += 18;
      if (hasPets && !item.petSafeModeAvailable) score -= 45;
      if (noHumidity && item.addsHumidity) score -= 40;
      if (noFlame && item.hasFlameOrHighHeat) score -= 45;
      return { item, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return scored;
  }, [space, area, intensity, budget, hasPets, noHumidity, noFlame]);

  const calcResult = useMemo(() => {
    const mult = preset.intensityMultipliers[Math.min(4, Math.max(0, calcIntensity - 1))];
    const dailyConsumption = Math.max(0.01, preset.baseRatePerHour * mult * hoursPerDay);
    const daysLasting = Math.max(1, Math.round(bottleSize / dailyConsumption));
    const refillsPerYear = Number((365 / daysLasting).toFixed(1));
    const monthlyCost = (bottlePrice / daysLasting) * 30;
    const costPerHour = bottlePrice / (daysLasting * Math.max(1, hoursPerDay));

    const comparison = CALCULATOR_PRESETS.map((p) => {
      const m = p.intensityMultipliers[2];
      const h = p.id === "mikado" ? 24 : Math.min(hoursPerDay, p.id === "candle-warmer" ? 4 : hoursPerDay);
      const daily = Math.max(0.01, p.baseRatePerHour * m * h);
      const days = Math.max(1, p.defaultBottleSize / daily);
      const moCost = (p.defaultPrice / days) * 30;
      return {
        id: p.id,
        label: p.shortLabel,
        days: Math.round(days),
        monthlyCost: moCost,
      };
    });

    return {
      dailyConsumption,
      daysLasting,
      refillsPerYear,
      monthlyCost,
      costPerHour,
      comparison,
    };
  }, [preset, bottleSize, bottlePrice, hoursPerDay, calcIntensity]);

  return (
    <section
      id="herramientas"
      className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Laboratorio Interactivo · MiAroma.top
            </span>
            <h2 className="mt-4 text-4xl font-black leading-[0.94] tracking-[-0.05em] text-white sm:text-6xl">
              Elige tu difusor y calcula su gasto real.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
              Dos herramientas técnicas calibradas con tasas reales de atomización y evaporación
              para acertar con la tecnología de tu estancia y saber exactamente cuánto cuesta
              mantenerla perfumada cada mes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Herramientas interactivas de aromatización"
            className="inline-flex rounded-full border border-white/15 bg-white/5 p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "recommender"}
              onClick={() => setActiveTab("recommender")}
              className={`rounded-full px-5 py-2.5 text-sm font-black transition-colors ${
                activeTab === "recommender"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#ece0d8]/75 hover:text-white"
              }`}
            >
              1. Recomendador de Difusores
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "calculator"}
              onClick={() => setActiveTab("calculator")}
              className={`rounded-full px-5 py-2.5 text-sm font-black transition-colors ${
                activeTab === "calculator"
                  ? "bg-[#c8101a] text-white"
                  : "text-[#ece0d8]/75 hover:text-white"
              }`}
            >
              2. Calculadora de Costo Mensual
            </button>
          </div>
        </div>

        {/* TAB 1: DIFFUSER RECOMMENDER */}
        <div
          id="recomendador"
          className={activeTab === "recommender" ? "mt-10 block" : "hidden"}
        >
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-6 rounded-[2rem] border border-white/12 bg-white/[0.04] p-6 sm:p-8 lg:col-span-5">
              <div>
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                  1. Tipo de ambiente
                </label>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {(Object.keys(SPACE_LABELS) as SpaceType[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSpace(k)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                        space === k
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-white/12 bg-white/5 text-[#ece0d8]/85 hover:border-white/35"
                      }`}
                    >
                      {SPACE_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="area-select"
                  className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]"
                >
                  2. Superficie del espacio (m²)
                </label>
                <select
                  id="area-select"
                  value={area}
                  onChange={(e) => setArea(e.target.value as AreaBracket)}
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#1b1614] px-4 py-3 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
                >
                  {(Object.keys(AREA_M2_MAP) as AreaBracket[]).map((k) => (
                    <option key={k} value={k}>
                      {AREA_M2_MAP[k].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                    3. Intensidad deseada
                  </label>
                  <div className="mt-2 space-y-1.5">
                    {(Object.keys(INTENSITY_LABELS) as IntensityLevel[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setIntensity(k)}
                        className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                          intensity === k
                            ? "border-[#c8101a] bg-[#c8101a] text-white"
                            : "border-white/12 bg-white/5 text-[#ece0d8]/80 hover:border-white/30"
                        }`}
                      >
                        {INTENSITY_LABELS[k]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                    4. Presupuesto inicial
                  </label>
                  <div className="mt-2 space-y-1.5">
                    {(Object.keys(BUDGET_LABELS) as BudgetBracket[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setBudget(k)}
                        className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                          budget === k
                            ? "border-[#c8101a] bg-[#c8101a] text-white"
                            : "border-white/12 bg-white/5 text-[#ece0d8]/80 hover:border-white/30"
                        }`}
                      >
                        {BUDGET_LABELS[k]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                  5. Filtros de seguridad y confort
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setHasPets((v) => !v)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      hasPets
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/15 bg-white/5 text-[#ece0d8]/75"
                    }`}
                  >
                    {hasPets ? "✓ " : "+ "}Con perros o gatos
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoHumidity((v) => !v)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      noHumidity
                        ? "border-sky-400 bg-sky-500/20 text-sky-200"
                        : "border-white/15 bg-white/5 text-[#ece0d8]/75"
                    }`}
                  >
                    {noHumidity ? "✓ " : "+ "}Sin añadir humedad
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoFlame((v) => !v)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      noFlame
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-white/15 bg-white/5 text-[#ece0d8]/75"
                    }`}
                  >
                    {noFlame ? "✓ " : "+ "}Sin llama ni combustión
                  </button>
                </div>
              </div>

              {hasPets && (
                <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                  <strong>Alerta Veterinaria Activa:</strong> Si convives con gatos o perros, evita
                  siempre aceites de árbol de té, eucalipto, menta, canela, clavo y cítricos
                  concentrados. Ventila bien, usa ciclos de 15–20 min y deja la puerta abierta para
                  que tu mascota salga libremente.
                </div>
              )}
            </div>

            {/* Results */}
            <div className="space-y-4 lg:col-span-7">
              {recommendations.map(({ item }, idx) => (
                <article
                  key={item.id}
                  className="rounded-[1.75rem] border border-white/12 bg-[#ece0d8] p-6 text-[#100d0c] shadow-xl sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold text-[#ece0d8]">
                          #{idx + 1} Recomendado
                        </span>
                        <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-1 text-xs font-bold text-[#c8101a]">
                          {item.technology}
                        </span>
                        <span className="inline-flex rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                          {item.minAreaM2}–{item.maxAreaM2} m²
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
                        {item.name}
                      </h3>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <p className="font-bold text-[#100d0c]">{item.priceEstimate}</p>
                      <p className="text-[#0a2a9c] font-bold">Uso: {item.monthlyCostEstimate}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/85">{item.whyItFits}</p>
                  <p className="mt-2.5 rounded-xl bg-white/75 px-3.5 py-2.5 text-xs leading-relaxed text-[#100d0c]/80">
                    <strong>Ajuste experto:</strong> {item.setupTip}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                    {publishedSet.has(item.articleSlug) ? (
                      <Link
                        href={`/${item.articleSlug}/`}
                        className="text-sm font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                      >
                        Leer análisis completo →
                      </Link>
                    ) : (
                      <span className="font-mono text-xs text-[#100d0c]/60">
                        Modelo verificado en catálogo Amazon
                      </span>
                    )}
                    <AmazonButton
                      queryES={item.queryES}
                      queryUS={item.queryUS}
                      label="Ver oferta en Amazon"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* TAB 2: DURATION & MONTHLY COST CALCULATOR */}
        <div
          id="calculadora"
          className={activeTab === "calculator" ? "mt-10 block" : "hidden"}
        >
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Calculator inputs */}
            <div className="space-y-6 rounded-[2rem] border border-white/12 bg-white/[0.04] p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff9da2]">
                    1. Sistema de aromatización
                  </label>
                  <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setCurrency("€")}
                      className={`rounded-full px-2.5 py-0.5 ${
                        currency === "€" ? "bg-[#c8101a] text-white" : "text-[#ece0d8]/75"
                      }`}
                    >
                      EUR €
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency("$")}
                      className={`rounded-full px-2.5 py-0.5 ${
                        currency === "$" ? "bg-[#c8101a] text-white" : "text-[#ece0d8]/75"
                      }`}
                    >
                      USD $
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {CALCULATOR_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCalcSystemId(p.id)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                        calcSystemId === p.id
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-white/12 bg-white/5 text-[#ece0d8]/85 hover:border-white/35"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#ece0d8]/65">{preset.description}</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#ece0d8]/80">
                      Tamaño frasco/recambio ({preset.unitLabel})
                    </span>
                    <span className="font-mono text-white">
                      {bottleSize} {preset.unitLabel}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={preset.minBottleSize}
                    max={preset.maxBottleSize}
                    step={preset.unitLabel === "g" ? 25 : 5}
                    value={bottleSize}
                    onChange={(e) => setBottleSize(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#ece0d8]/80">Precio del recambio ({currency})</span>
                    <span className="font-mono text-white">
                      {bottlePrice.toFixed(1)} {currency}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={120}
                    step={0.5}
                    value={bottlePrice}
                    onChange={(e) => setBottlePrice(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#ece0d8]/80">Horas de uso al día</span>
                    <span className="font-mono text-white">{hoursPerDay} h/día</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={24}
                    step={1}
                    value={hoursPerDay}
                    disabled={preset.id === "mikado"}
                    onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a] disabled:opacity-50"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#ece0d8]/80">Nivel de intensidad / varillas</span>
                    <span className="font-mono text-white">Nivel {calcIntensity} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={calcIntensity}
                    onChange={(e) => setCalcIntensity(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 text-xs leading-relaxed text-[#ece0d8]/85">
                <strong className="text-white">Consejo de ahorro real:</strong> {preset.tip}
              </div>
            </div>

            {/* Calculator Output */}
            <div className="flex flex-col justify-between space-y-6 rounded-[2rem] border border-white/12 bg-[#ece0d8] p-6 text-[#100d0c] shadow-2xl sm:p-8 lg:col-span-6">
              <div>
                <span className="inline-flex rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#ece0d8]">
                  Resultado Estimado · {preset.shortLabel}
                </span>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-5 shadow-sm">
                    <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                      Costo mensual
                    </p>
                    <p className="mt-1.5 text-3xl font-black tracking-tight text-[#c8101a] sm:text-4xl">
                      {calcResult.monthlyCost.toFixed(2)} {currency}
                    </p>
                    <p className="mt-1 text-xs text-[#100d0c]/65">
                      {(calcResult.monthlyCost * 12).toFixed(0)} {currency} al año aprox.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5 shadow-sm">
                    <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                      Duración por frasco
                    </p>
                    <p className="mt-1.5 text-3xl font-black tracking-tight text-[#0a2a9c] sm:text-4xl">
                      {calcResult.daysLasting} días
                    </p>
                    <p className="mt-1 text-xs text-[#100d0c]/65">
                      {calcResult.refillsPerYear} recambios/año
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/80 p-4">
                    <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                      Consumo diario
                    </p>
                    <p className="mt-1 font-mono text-lg font-black text-[#100d0c]">
                      {calcResult.dailyConsumption.toFixed(2)} {preset.unitLabel}/día
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/80 p-4">
                    <p className="font-mono text-[11px] font-bold uppercase text-[#100d0c]/60">
                      Costo por hora activa
                    </p>
                    <p className="mt-1 font-mono text-lg font-black text-[#100d0c]">
                      {calcResult.costPerHour.toFixed(3)} {currency}/h
                    </p>
                  </div>
                </div>

                {/* Comparison bar table */}
                <div className="mt-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                    Comparativa orientativa mensual entre tecnologías ({hoursPerDay} h/día)
                  </p>
                  <div className="mt-3 space-y-2">
                    {calcResult.comparison.map((row) => {
                      const pct = Math.min(100, Math.max(8, (row.monthlyCost / 45) * 100));
                      return (
                        <div key={row.id} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span>{row.label}</span>
                            <span className="font-mono">
                              {row.monthlyCost.toFixed(2)} {currency}/mes ({row.days} d)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#100d0c]/10">
                            <div
                              className={`h-full rounded-full ${
                                row.id === calcSystemId ? "bg-[#c8101a]" : "bg-[#100d0c]/55"
                              }`}
                              style={{ width: `${pct.toFixed(1)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/12 pt-4">
                {publishedSet.has(preset.relatedSlug) ? (
                  <Link
                    href={`/${preset.relatedSlug}/`}
                    className="text-sm font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                  >
                    Ver comparativa recomendada →
                  </Link>
                ) : (
                  <Link
                    href="/guias/"
                    className="text-sm font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                  >
                    Explorar guías de compra →
                  </Link>
                )}
                <AmazonButton
                  queryES={
                    calcSystemId === "nebulizer"
                      ? "aceite esencial 100ml difusor nebulizador sin agua"
                      : calcSystemId === "electric"
                        ? "pack recambios ambientador electrico air wick ambipur"
                        : calcSystemId === "mikado"
                          ? "recambio mikado 500ml sin alcohol varillas"
                          : calcSystemId === "candle-warmer"
                            ? "lampara calentadora velas yankee candle woodwick"
                            : "aceites esenciales puros difusor ultrasonico pranarom"
                  }
                  queryUS={
                    calcSystemId === "nebulizer"
                      ? "hotel scent diffuser oil 100ml waterless"
                      : calcSystemId === "electric"
                        ? "Air Wick Essential Mist refills multipack"
                        : calcSystemId === "mikado"
                          ? "reed diffuser refill oil rattan sticks"
                          : calcSystemId === "candle-warmer"
                            ? "candle warmer lamp Yankee Candle WoodWick"
                            : "pure essential oils diffuser set"
                  }
                  label="Ver recambios en Amazon"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
