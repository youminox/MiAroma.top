"use client";

import { useEffect, useRef } from "react";
import { scrollToAromaTools } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelAromaShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="difusores" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Scent Trail */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="difusores-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos sistemas.
          <br />
          Una misma ciencia.
        </h2>

        {/* Row 1: Cold-Air Waterless Nebulization */}
        <article id="aire-frio" className="row">
          <div ref={visual1Ref} className="row-visual">
            <div className="relative flex aspect-square w-full max-w-[490px] flex-col justify-between overflow-hidden rounded-[2.5rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Efecto Venturi · 0% Agua
                </span>
                <span className="font-mono text-xs text-[#ece0d8]/65">40 – 500 m²</span>
              </div>

              <svg viewBox="0 0 360 220" className="my-4 w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="nebBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2c2623" />
                    <stop offset="100%" stopColor="#161311" />
                  </linearGradient>
                </defs>
                <ellipse cx="180" cy="196" rx="112" ry="12" fill="#000" fillOpacity="0.45" />
                <rect x="118" y="64" width="124" height="128" rx="22" fill="url(#nebBody)" stroke="#ece0d8" strokeOpacity="0.22" strokeWidth="2" />
                <rect x="150" y="34" width="60" height="34" rx="10" fill="#c8101a" />
                <circle cx="180" cy="126" r="24" fill="#0a2a9c" fillOpacity="0.85" />
                <circle cx="180" cy="126" r="10" fill="#ece0d8" />
                <path d="M180 30 C180 12 225 14 252 24" stroke="#ece0d8" strokeWidth="2.5" strokeDasharray="4 6" fill="none" />
                <path d="M180 30 C180 12 135 14 108 24" stroke="#ece0d8" strokeWidth="2.5" strokeDasharray="4 6" fill="none" />
              </svg>

              <div className="grid grid-cols-3 gap-2 border-t border-white/12 pt-4 font-mono text-[11px]">
                <div>
                  <p className="text-[#ece0d8]/55">Tecnología</p>
                  <p className="font-bold text-white">Aire Frío</p>
                </div>
                <div>
                  <p className="text-[#ece0d8]/55">Humedad</p>
                  <p className="font-bold text-white">0% Vapor</p>
                </div>
                <div>
                  <p className="text-[#ece0d8]/55">Uso Top</p>
                  <p className="font-bold text-white">Salón / Hotel</p>
                </div>
              </div>
            </div>
          </div>

          <div className="row-copy">
            <h3>Aire Frío.</h3>
            <p>
              Atomización directa desde la botella sin agua ni calor. Proyección seca y uniforme
              para salones diáfanos, oficinas, clínicas y hoteles estilo cinco estrellas.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToAromaTools("recommender")}
                className="btn"
              >
                Recomendar por m²
              </button>
              <a href="/mejores-nebulizadores-aromas-sin-agua/" className="more">
                Ver top nebulizadores
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Ultrasonic Ceramic & Smart Mist */}
        <article id="ceramica-bruma" className="row">
          <div
            className="row-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Cerámica.</h3>
            <p>
              Difusión ultrasónica por debajo de 25 dB con depósito de agua y luz cálida ámbar.
              Gasto mínimo de aceite esencial para dormitorios, estudio y descanso nocturno.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToAromaTools("calculator")}
                className="btn"
              >
                Calcular costo mensual
              </button>
              <a href="/mejores-difusores-de-aromas/" className="more">
                Ver top ultrasónicos
              </a>
            </div>
          </div>

          <div ref={visual2Ref} className="row-visual" style={{ order: 2 }}>
            <div className="relative flex aspect-square w-full max-w-[490px] flex-col justify-between overflow-hidden rounded-[2.5rem] border border-[#100d0c]/12 bg-white p-8 text-[#100d0c] shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Ultrasónico · &lt; 25 dB
                </span>
                <span className="font-mono text-xs text-[#100d0c]/60">10 – 40 m²</span>
              </div>

              <svg viewBox="0 0 360 220" className="my-4 w-full" aria-hidden="true">
                <ellipse cx="180" cy="196" rx="108" ry="12" fill="#100d0c" fillOpacity="0.1" />
                <path
                  d="M126 190 C118 130 136 72 158 52 L202 52 C224 72 242 130 234 190 Z"
                  fill="#ece0d8"
                  stroke="#100d0c"
                  strokeWidth="2.5"
                />
                <rect x="156" y="44" width="48" height="10" rx="5" fill="#100d0c" />
                <path d="M180 40 C172 22 192 14 182 4" stroke="#0a2a9c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <path d="M168 42 C158 26 164 16 156 8" stroke="#c8101a" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
                <circle cx="180" cy="145" r="14" fill="#7a4a00" fillOpacity="0.85" />
              </svg>

              <div className="grid grid-cols-3 gap-2 border-t border-[#100d0c]/10 pt-4 font-mono text-[11px]">
                <div>
                  <p className="text-[#100d0c]/55">Consumo</p>
                  <p className="font-bold text-[#100d0c]">4 – 8 €/mes</p>
                </div>
                <div>
                  <p className="text-[#100d0c]/55">Ruido</p>
                  <p className="font-bold text-[#100d0c]">21 – 25 dB</p>
                </div>
                <div>
                  <p className="text-[#100d0c]/55">Uso Top</p>
                  <p className="font-bold text-[#100d0c]">Hogar / Sueño</p>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
