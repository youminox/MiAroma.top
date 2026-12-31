"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";

export interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  category?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live: boolean;
  region: AmazonRegion;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor especializado de MiAroma.top. Cuéntame el tamaño en m² de tu casa, oficina, hotel o comercio (y si convives con mascotas o bebés) y te recomiendo el difusor, nebulizador o fragancia ideal con su costo mensual estimado.";

const INITIAL_SUGGESTIONS = [
  "¿Qué difusor conviene más para un salón de 40 m²: ultrasónico o nebulizador sin agua?",
  "¿Cuánto cuesta al mes mantener un Air Wick Essential Mist vs un nebulizador?",
  "¿Qué aromas y difusores son seguros si tengo gatos o perros en casa?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("miaroma-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("miaroma_visitor_id");
      if (!vid) {
        vid = `ma-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("miaroma_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: prod.asin || prod.id || "chat-product",
          article_title: prod.title,
          category: prod.category || prod.badge || "chat-amazon-product",
          target_url: prod.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o utiliza nuestro Recomendador de Difusores en MiAroma.top/recomendador/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba el Recomendador de Difusores en MiAroma.top/recomendador/ o la Calculadora de Costo Mensual en MiAroma.top/calculadora/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor de aromatización y difusores en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiAroma IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Experto · MiAroma.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Difusores, aceites y recomendaciones ·{" "}
                {region === "ES" ? "Amazon.es" : "Amazon.com"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#c8101a] text-white"
                        : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                        Productos recomendados en{" "}
                        {m.recommended_products[0]?.region === "US"
                          ? "Amazon.com"
                          : "Amazon.es"}
                      </p>
                      <div className="space-y-2">
                        {m.recommended_products.map((prod, pIdx) => {
                          const imgKey = `${idx}-${pIdx}-${prod.asin || prod.title}`;
                          const showLivePrice =
                            prod.region === "ES" &&
                            prod.live === true &&
                            Boolean(prod.price_display);
                          const showSavings =
                            showLivePrice &&
                            typeof prod.savings_percentage === "number" &&
                            prod.savings_percentage >= 3;
                          const showListPrice =
                            showLivePrice &&
                            Boolean(prod.list_price_display) &&
                            prod.list_price_display !== prod.price_display;

                          return (
                            <div
                              key={imgKey}
                              className="flex items-center gap-3 rounded-2xl border border-[#100d0c]/12 bg-white p-2.5 shadow-xs"
                            >
                              {prod.image_url && !brokenImages[imgKey] && (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1">
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setBrokenImages((prev) => ({
                                        ...prev,
                                        [imgKey]: true,
                                      }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                {prod.badge && (
                                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                    {prod.badge}
                                  </span>
                                )}
                                <p className="mt-0.5 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>

                                {showLivePrice && (
                                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                                    <span className="text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {showListPrice && (
                                      <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                    {showSavings && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                    {prod.in_stock && (
                                      <span className="font-mono text-[10px] font-bold text-emerald-700">
                                        ✓ En stock
                                      </span>
                                    )}
                                  </div>
                                )}

                                {prod.region === "ES" &&
                                  prod.live === true &&
                                  prod.is_out_of_stock && (
                                    <p className="mt-1 font-mono text-[10px] font-bold text-amber-800">
                                      ⚠️ Temporalmente sin stock
                                    </p>
                                  )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                >
                                  <span>
                                    {showLivePrice
                                      ? "Ver en Amazon.es"
                                      : prod.region === "US"
                                        ? "Ver en Amazon.com"
                                        : "Ver precio en Amazon.es"}
                                  </span>
                                  <span>→</span>
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {m.recommended_products.some(
                        (p) => p.region === "ES" && p.live && Boolean(p.price_display)
                      ) && (
                        <p className="font-mono text-[9px] text-[#100d0c]/55">
                          Precios en vivo de Amazon.es sujetos a cambios · Enlaces de afiliado.
                        </p>
                      )}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Calculando tecnología y buscando opciones en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consulta m², difusor, aroma o mascotas..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
