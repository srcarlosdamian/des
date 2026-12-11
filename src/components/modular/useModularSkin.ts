import { useEffect } from "react";

/**
 * Pins the fixed Modular (Abstro-based) dark skin and strips every token,
 * data-attribute, and inline style the UID design-system engine may have
 * written onto <html>. Use on the Home and on every standard tool.
 */
export function useModularSkin(): void {
  useEffect(() => {
    const root = document.documentElement;
    root.removeAttribute("style");
    Object.keys(root.dataset).forEach((key) => delete root.dataset[key]);
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    document.body.style.backgroundColor = "#17191C";
    return () => {
      document.body.style.backgroundColor = "";
    };
  }, []);
}

/** Modular skin tokens (see docs/MODULAR.md). */
export const MOD_TOKENS = {
  bg: "#17191C",
  rail: "#0E0F11",
  panel: "#1F2124",
  control: "#26282B",
  borderHover: "#4F555E",
  text: "#E3E5E8",
  muted: "#9EA4AD",
  subtle: "#6E747D",
  workspace: "#F2F3F5",
  workspaceDot: "#D5D8DD",
} as const;

export const MOD_DISPLAY_FONT =
  "'Google Sans', 'Google Sans Text', 'Product Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
export const MOD_BODY_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
