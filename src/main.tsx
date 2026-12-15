import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

if (typeof window !== "undefined") {
  try {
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
