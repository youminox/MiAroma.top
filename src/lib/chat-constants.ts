export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miaroma-chat";

export const OPEN_CHAT_EVENT = "miaroma-open-chat";
export const SWITCH_TOOL_EVENT = "miaroma-switch-tool";

export function openChat(initialPrompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, {
      detail: { prompt: initialPrompt || "" },
    })
  );
}

export function scrollToAromaTools(tab?: "recommender" | "calculator") {
  if (typeof window === "undefined") return;
  if (tab) {
    window.dispatchEvent(new CustomEvent(SWITCH_TOOL_EVENT, { detail: { tab } }));
  }
  const el = document.getElementById("herramientas");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = tab === "calculator" ? "/calculadora/" : "/recomendador/";
  }
}
