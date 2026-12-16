import React from "react";
import ReactDOM from "react-dom/client";
import * as Sentry from "@sentry/react";
import App from "./App";
import "./index.css";

Sentry.init({
  dsn:
    import.meta.env.VITE_SENTRY_DSN ||
    "https://e2b0fb148af7da4ee63379b4d9b76a6c@o4512519461863424.ingest.us.sentry.io/4512604879585280",
  release: `des@${typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "1.0.0"}`,
  environment: import.meta.env.MODE,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
});

if (typeof window !== "undefined") {
  const triggerSafeChunkReload = (): boolean => {
    try {
      const last = Number(sessionStorage.getItem("des_chunk_reload_at") || "0");
      const now = Date.now();
      if (now - last < 15000) return false;
      sessionStorage.setItem("des_chunk_reload_at", String(now));
      const url = new URL(window.location.href);
      url.searchParams.set("_v", String(now));
      window.location.replace(url.toString());
      return true;
    } catch {
      window.location.reload();
      return true;
    }
  };

  window.addEventListener("vite:preloadError", (event) => {
    if (triggerSafeChunkReload()) {
      event.preventDefault();
      return;
    }
    Sentry.captureException(
      (event as unknown as { payload?: unknown })?.payload ??
        new Error("Vite preloadError")
    );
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
