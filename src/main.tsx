import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

if (typeof window !== "undefined") {
  const triggerSafeChunkReload = () => {
    try {
      const last = Number(sessionStorage.getItem("des_chunk_reload_at") || "0");
      const now = Date.now();
      if (now - last < 15000) return;
      sessionStorage.setItem("des_chunk_reload_at", String(now));
      const url = new URL(window.location.href);
      url.searchParams.set("_v", String(now));
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  };

  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    triggerSafeChunkReload();
  });

  try {
    const cleanUrl = new URL(window.location.href);
    if (cleanUrl.searchParams.has("_v")) {
      cleanUrl.searchParams.delete("_v");
      window.history.replaceState(null, "", cleanUrl.toString());
    }
    const redirect = sessionStorage.getItem("des_spa_redirect");
    if (redirect) {
      sessionStorage.removeItem("des_spa_redirect");
      if (redirect.startsWith("/des")) {
        window.history.replaceState(null, "", redirect);
      }
    }
  } catch {
    // ignore
  }
}

if (typeof document !== "undefined") {
  const scrollTimers = new WeakMap<Element, number>();
  document.addEventListener(
    "scroll",
    (e) => {
      const target =
        e.target === document
          ? document.documentElement
          : e.target instanceof Element
          ? e.target
          : null;
      if (!target) return;
      target.classList.add("is-scrolling");
      const prev = scrollTimers.get(target);
      if (prev !== undefined) window.clearTimeout(prev);
      scrollTimers.set(
        target,
        window.setTimeout(() => {
          target.classList.remove("is-scrolling");
          scrollTimers.delete(target);
        }, 850)
      );
    },
    { capture: true, passive: true }
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
