import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ALL_COLOR_SCALES,
  generateScaleFromHex,
  hexToHslCss,
  isLightHex,
  type ShadeEntry,
  type ShadeStep,
} from "@/lib/colorEngine";
import { ensureFontLoaded, getCssFontFamilyValue } from "@/lib/fontCatalog";

export type ShadowStyle = "none" | "subtle" | "medium" | "elevated" | "inset" | "brutal";
export type IconLibraryChoice = "phosphor" | "tabler" | "lucide";
export type PrimaryInkMode = "auto" | "dark" | "light";
export type SurfaceStyle = "folio-flat" | "bordered" | "elevated";

export interface DesignSystemConfig {
  systemName: string;
  presetId: string;
  mode: "light" | "dark";
  direction: "ltr" | "rtl";

  // Colors
  primaryHex: string;
  primaryStepUsed: ShadeStep; // e.g., "300" for Folio pastel CTA or "600" for high-contrast SaaS
  primaryInkMode: PrimaryInkMode;
  secondaryHex: string;
  secondaryStepUsed: ShadeStep;
  neutralScaleKey: string; // e.g., "folio-coffee", "zinc", "slate", "neutral", "stone"
  accentHex: string;
  canvasPureWhite: boolean;

  // Typography
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  headingWeight: "300" | "400" | "500" | "600" | "700" | "800";
  headingTracking: "-0.04em" | "-0.03em" | "-0.02em" | "-0.01em" | "0em";
  baseFontSizePx: number;

  // Geometry, Borders & Shadows
  controlRadiusPx: number; // 0, 4, 6, 8, 10, 12, 16, 9999
  cardRadiusPx: number; // 0, 8, 12, 16, 20, 24
  borderWidthPx: number; // 0, 1, 1.5, 2
  surfaceStyle: SurfaceStyle;
  shadowStyle: ShadowStyle;

  // Iconography & Vibe Coding
  iconLibrary: IconLibraryChoice;
  iconStrokeWidth: number; // 1.25, 1.5, 1.75, 2, 2.25
  phosphorWeight: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
}

export interface DesignSystemPreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  previewSwatches: [string, string, string, string];
  config: Partial<DesignSystemConfig>;
}

export const DEFAULT_CONFIG: DesignSystemConfig = {
  systemName: "Des · Folio4 Edition",
  presetId: "folio-classic",
  mode: "light",
  direction: "ltr",

  primaryHex: "#FB9BE4", // Folio Rose 300
  primaryStepUsed: "300",
  primaryInkMode: "dark",
  secondaryHex: "#DEEF5D", // Folio Lime 300
  secondaryStepUsed: "300",
  neutralScaleKey: "folio-coffee",
  accentHex: "#A9ADE2",
  canvasPureWhite: true,

  displayFont: "Sora",
  bodyFont: "Archivo",
  monoFont: "JetBrains Mono",
  headingWeight: "300",
  headingTracking: "-0.02em",
  baseFontSizePx: 16,

  controlRadiusPx: 8,
  cardRadiusPx: 16,
  borderWidthPx: 1,
  surfaceStyle: "folio-flat",
  shadowStyle: "none",

  iconLibrary: "phosphor",
  iconStrokeWidth: 1.75,
  phosphorWeight: "regular",
};

export const DESIGN_PRESETS: DesignSystemPreset[] = [
  {
    id: "folio-classic",
    name: "Folio4 Editorial Rose",
    badge: "Base Folio",
    description: "Minimalismo nórdico sin sombras: Coffee 950 (#483434), Rose 300 (#FB9BE4), Lime 300 y Sora Light + Archivo.",
    previewSwatches: ["#FFFFFF", "#F4F1EC", "#FB9BE4", "#DEEF5D"],
    config: {
      presetId: "folio-classic",
      mode: "light",
      primaryHex: "#FB9BE4",
      primaryStepUsed: "300",
      primaryInkMode: "dark",
      secondaryHex: "#DEEF5D",
      secondaryStepUsed: "300",
      neutralScaleKey: "folio-coffee",
      accentHex: "#A9ADE2",
      canvasPureWhite: true,
      displayFont: "Sora",
      bodyFont: "Archivo",
      monoFont: "JetBrains Mono",
      headingWeight: "300",
      headingTracking: "-0.02em",
      controlRadiusPx: 8,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      surfaceStyle: "folio-flat",
      shadowStyle: "none",
      iconLibrary: "phosphor",
      phosphorWeight: "regular",
    },
  },
  {
    id: "folio-lavender",
    name: "Folio4 Studio Lavender",
    badge: "Folio v2",
    description: "Variante estudio de Folio con Lavender Purple 300 (#A9ADE2), Sage Mint 300 (#97D2BD) y superficies planas.",
    previewSwatches: ["#FFFFFF", "#F5F5F5", "#A9ADE2", "#97D2BD"],
    config: {
      presetId: "folio-lavender",
      mode: "light",
      primaryHex: "#A9ADE2",
      primaryStepUsed: "300",
      primaryInkMode: "dark",
      secondaryHex: "#97D2BD",
      secondaryStepUsed: "300",
      neutralScaleKey: "neutral",
      accentHex: "#E9D272",
      canvasPureWhite: true,
      displayFont: "Sora",
      bodyFont: "Archivo",
      monoFont: "JetBrains Mono",
      headingWeight: "300",
      headingTracking: "-0.02em",
      controlRadiusPx: 8,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      surfaceStyle: "folio-flat",
      shadowStyle: "none",
      iconLibrary: "phosphor",
    },
  },
  {
    id: "notem-mindful",
    name: "Notem Mindful Reader",
    badge: "Notem",
    description: "Lectura limpia libre de ruido: tinta carbón (#2E3538), azul sereno (#3E65B9), Satoshi + General Sans y micro-inset.",
    previewSwatches: ["#FFFFFF", "#F3F4F6", "#2E3538", "#3E65B9"],
    config: {
      presetId: "notem-mindful",
      mode: "light",
      primaryHex: "#2E3538",
      primaryStepUsed: "800",
      primaryInkMode: "light",
      secondaryHex: "#3E65B9",
      secondaryStepUsed: "600",
      neutralScaleKey: "slate",
      accentHex: "#3E65B9",
      canvasPureWhite: true,
      displayFont: "Satoshi",
      bodyFont: "General Sans",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      controlRadiusPx: 10,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      surfaceStyle: "bordered",
      shadowStyle: "inset",
      iconLibrary: "phosphor",
    },
  },
  {
    id: "shadcn-zinc",
    name: "Shadcn Crisp Zinc",
    badge: "Shadcn",
    description: "Arquitectura canónica de shadcn/ui mejorada con Geist + Geist Mono, bordes Zinc 200 y radios de 8px.",
    previewSwatches: ["#FFFFFF", "#F4F4F5", "#18181B", "#71717A"],
    config: {
      presetId: "shadcn-zinc",
      mode: "light",
      primaryHex: "#18181B",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      secondaryHex: "#3B82F6",
      secondaryStepUsed: "100",
      neutralScaleKey: "zinc",
      accentHex: "#6366F1",
      canvasPureWhite: true,
      displayFont: "Geist",
      bodyFont: "Geist",
      monoFont: "Geist Mono",
      headingWeight: "600",
      headingTracking: "-0.03em",
      controlRadiusPx: 8,
      cardRadiusPx: 12,
      borderWidthPx: 1,
      surfaceStyle: "bordered",
      shadowStyle: "subtle",
      iconLibrary: "lucide",
    },
  },
  {
    id: "material-tonal",
    name: "Material 3 Expressive",
    badge: "M3 Hybrid",
    description: "Jerarquía tonal de Material Design 3 (#6750A4) pero manteniendo las alturas compactas y limpias de shadcn.",
    previewSwatches: ["#FEF7FF", "#EADDFF", "#6750A4", "#7D5260"],
    config: {
      presetId: "material-tonal",
      mode: "light",
      primaryHex: "#6750A4",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      secondaryHex: "#A855F7",
      secondaryStepUsed: "200",
      neutralScaleKey: "stone",
      accentHex: "#EC4899",
      canvasPureWhite: false,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "DM Sans",
      monoFont: "Roboto Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      controlRadiusPx: 9999,
      cardRadiusPx: 20,
      borderWidthPx: 1,
      surfaceStyle: "elevated",
      shadowStyle: "elevated",
      iconLibrary: "phosphor",
      phosphorWeight: "duotone",
    },
  },
  {
    id: "claude-editorial",
    name: "Editorial Warm Paper",
    badge: "Editorial AI",
    description: "Papel marfil cálido, Instrument Serif en titulares + Switzer en UI y terracota artesanal (#C95B3C).",
    previewSwatches: ["#FAF8F5", "#F0ECE3", "#C95B3C", "#2D2A26"],
    config: {
      presetId: "claude-editorial",
      mode: "light",
      primaryHex: "#C95B3C",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      secondaryHex: "#D97706",
      secondaryStepUsed: "200",
      neutralScaleKey: "folio-coffee",
      accentHex: "#059669",
      canvasPureWhite: false,
      displayFont: "Instrument Serif",
      bodyFont: "Switzer",
      monoFont: "Commit Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      controlRadiusPx: 8,
      cardRadiusPx: 14,
      borderWidthPx: 1,
      surfaceStyle: "bordered",
      shadowStyle: "subtle",
      iconLibrary: "phosphor",
    },
  },
  {
    id: "linear-dark",
    name: "Linear Obsidian Dark",
    badge: "Dark SaaS",
    description: "Modo oscuro de precisión técnica con Indigo 500 (#6366F1), Inter Tight + Tabler Icons para herramientas dev.",
    previewSwatches: ["#09090B", "#18181B", "#6366F1", "#22D3EE"],
    config: {
      presetId: "linear-dark",
      mode: "dark",
      primaryHex: "#6366F1",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryHex: "#06B6D4",
      secondaryStepUsed: "400",
      neutralScaleKey: "zinc",
      accentHex: "#8B5CF6",
      canvasPureWhite: false,
      displayFont: "Inter Tight",
      bodyFont: "Inter",
      monoFont: "Fira Code",
      headingWeight: "500",
      headingTracking: "-0.03em",
      controlRadiusPx: 6,
      cardRadiusPx: 10,
      borderWidthPx: 1,
      surfaceStyle: "bordered",
      shadowStyle: "subtle",
      iconLibrary: "tabler",
    },
  },
  {
    id: "neo-brutal",
    name: "Swiss Neo-Brutalist",
    badge: "Brutal",
    description: "Bordes nítidos de 2px, sombras duras desplazadas (4px 4px 0), Clash Display + Space Mono y alto contraste.",
    previewSwatches: ["#FFFFFF", "#FEF08A", "#F97316", "#0A0A0A"],
    config: {
      presetId: "neo-brutal",
      mode: "light",
      primaryHex: "#F97316",
      primaryStepUsed: "400",
      primaryInkMode: "dark",
      secondaryHex: "#FACC15",
      secondaryStepUsed: "300",
      neutralScaleKey: "neutral",
      accentHex: "#3B82F6",
      canvasPureWhite: true,
      displayFont: "Clash Display",
      bodyFont: "Space Grotesk",
      monoFont: "Space Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      controlRadiusPx: 4,
      cardRadiusPx: 8,
      borderWidthPx: 2,
      surfaceStyle: "bordered",
      shadowStyle: "brutal",
      iconLibrary: "tabler",
      iconStrokeWidth: 2,
    },
  },
];

export interface ComputedScales {
  primary: ShadeEntry[];
  secondary: ShadeEntry[];
  neutral: ShadeEntry[];
  accent: ShadeEntry[];
  primaryActiveHex: string;
  primaryForegroundHex: string;
  secondaryActiveHex: string;
  secondaryForegroundHex: string;
}

interface DesignSystemContextValue {
  config: DesignSystemConfig;
  scales: ComputedScales;
  updateConfig: (partial: Partial<DesignSystemConfig>) => void;
  applyPreset: (presetId: string) => void;
  resetConfig: () => void;
}

const STORAGE_KEY = "des_vibe_design_system_v1";

const DesignSystemContext = createContext<DesignSystemContextValue | null>(null);

function getShadowTokens(style: ShadowStyle, isDark: boolean) {
  switch (style) {
    case "none":
      return {
        control: "0 0 #0000",
        card: "0 0 #0000",
        elevated: isDark ? "0 2px 24px rgba(0,0,0,0.35)" : "0 2px 28px rgba(0,0,0,0.05)",
        modal: isDark ? "0 16px 48px rgba(0,0,0,0.6)" : "0 16px 48px rgba(0,0,0,0.10)",
      };
    case "subtle":
      return {
        control: isDark ? "0 1px 2px rgba(0,0,0,0.4)" : "0 1px 2px rgba(0,0,0,0.05)",
        card: isDark ? "0 1px 3px rgba(0,0,0,0.4)" : "0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)",
        elevated: isDark ? "0 6px 20px rgba(0,0,0,0.5)" : "0 6px 20px rgba(0,0,0,0.07)",
        modal: isDark ? "0 20px 50px rgba(0,0,0,0.65)" : "0 20px 50px rgba(0,0,0,0.12)",
      };
    case "medium":
      return {
        control: isDark ? "0 2px 4px rgba(0,0,0,0.45)" : "0 2px 4px rgba(0,0,0,0.08)",
        card: isDark ? "0 4px 12px rgba(0,0,0,0.45)" : "0 4px 12px -2px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.04)",
        elevated: isDark ? "0 10px 28px rgba(0,0,0,0.55)" : "0 10px 25px -4px rgba(0,0,0,0.12)",
        modal: isDark ? "0 24px 60px rgba(0,0,0,0.7)" : "0 24px 60px -12px rgba(0,0,0,0.18)",
      };
    case "elevated":
      return {
        control: isDark ? "0 2px 6px rgba(0,0,0,0.5)" : "0 1px 3px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.06)",
        card: isDark ? "0 6px 18px rgba(0,0,0,0.5)" : "0 6px 20px -3px rgba(0,0,0,0.10), 0 2px 6px -2px rgba(0,0,0,0.05)",
        elevated: isDark ? "0 12px 32px rgba(0,0,0,0.6)" : "0 12px 32px -4px rgba(0,0,0,0.15)",
        modal: isDark ? "0 28px 64px rgba(0,0,0,0.75)" : "0 28px 64px -12px rgba(0,0,0,0.22)",
      };
    case "inset":
      return {
        control: isDark
          ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.45)"
          : "inset 0 -1px 0 rgba(15,23,42,0.10), inset 0 1px 0 rgba(255,255,255,0.25), 0 1px 2px rgba(15,23,42,0.05)",
        card: isDark
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 1px 3px rgba(0,0,0,0.35)"
          : "0 1px 2px rgba(15,23,42,0.04)",
        elevated: isDark ? "0 8px 24px rgba(0,0,0,0.55)" : "0 8px 24px rgba(15,23,42,0.08)",
        modal: isDark ? "0 24px 56px rgba(0,0,0,0.7)" : "0 24px 56px rgba(15,23,42,0.14)",
      };
    case "brutal":
      return {
        control: isDark ? "3px 3px 0px #FAFAFA" : "3px 3px 0px #0A0A0A",
        card: isDark ? "4px 4px 0px #FAFAFA" : "4px 4px 0px #0A0A0A",
        elevated: isDark ? "6px 6px 0px #FAFAFA" : "6px 6px 0px #0A0A0A",
        modal: isDark ? "8px 8px 0px #FAFAFA" : "8px 8px 0px #0A0A0A",
      };
  }
}

export const DesignSystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<DesignSystemConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const updateConfig = (partial: Partial<DesignSystemConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = DESIGN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setConfig((prev) => {
      const next: DesignSystemConfig = {
        ...prev,
        ...preset.config,
        presetId: preset.id,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const scales = useMemo<ComputedScales>(() => {
    const neutralPreset = ALL_COLOR_SCALES.find((s) => s.key === config.neutralScaleKey)?.shades;
    const neutral = generateScaleFromHex("#737373", neutralPreset);
    const primary = generateScaleFromHex(config.primaryHex);
    const secondary = generateScaleFromHex(config.secondaryHex);
    const accent = generateScaleFromHex(config.accentHex);

    const byStep = (arr: ShadeEntry[], step: ShadeStep) =>
      arr.find((s) => s.step === step) ?? arr[5];

    const primaryActive = byStep(primary, config.primaryStepUsed);
    const darkInk = byStep(neutral, "950").hex;
    const lightInk = "#FFFFFF";

    let primaryForegroundHex = darkInk;
    if (config.primaryInkMode === "light") primaryForegroundHex = lightInk;
    else if (config.primaryInkMode === "dark") primaryForegroundHex = darkInk;
    else primaryForegroundHex = isLightHex(primaryActive.hex) ? darkInk : lightInk;

    const secondaryActive = byStep(secondary, config.secondaryStepUsed);
    const secondaryForegroundHex = isLightHex(secondaryActive.hex) ? darkInk : lightInk;

    return {
      primary,
      secondary,
      neutral,
      accent,
      primaryActiveHex: primaryActive.hex,
      primaryForegroundHex,
      secondaryActiveHex: secondaryActive.hex,
      secondaryForegroundHex,
    };
  }, [
    config.neutralScaleKey,
    config.primaryHex,
    config.primaryStepUsed,
    config.primaryInkMode,
    config.secondaryHex,
    config.secondaryStepUsed,
    config.accentHex,
  ]);

  // Dynamically load fonts and inject CSS custom properties
  useEffect(() => {
    ensureFontLoaded(config.displayFont);
    ensureFontLoaded(config.bodyFont);
    ensureFontLoaded(config.monoFont);

    const root = document.documentElement;
    const isDark = config.mode === "dark";
    root.classList.toggle("dark", isDark);
    root.dir = config.direction;

    const setScaleVars = (prefix: string, entries: ShadeEntry[]) => {
      for (const e of entries) {
        root.style.setProperty(`--${prefix}-${e.step}`, e.hsl);
      }
    };

    setScaleVars("primary", scales.primary);
    setScaleVars("secondary", scales.secondary);
    setScaleVars("neutral", scales.neutral);
    setScaleVars("accent", scales.accent);

    const n = (step: ShadeStep) => scales.neutral.find((s) => s.step === step)!.hsl;
    const p = (step: ShadeStep) => scales.primary.find((s) => s.step === step)!.hsl;
    const sec = (step: ShadeStep) => scales.secondary.find((s) => s.step === step)!.hsl;

    const nextStepMap: Record<ShadeStep, ShadeStep> = {
      "50": "100",
      "100": "200",
      "200": "300",
      "300": "400",
      "400": "500",
      "500": "600",
      "600": "700",
      "700": "800",
      "800": "900",
      "900": "950",
      "950": "900",
    };

    if (!isDark) {
      root.style.setProperty("--background", config.canvasPureWhite ? "0 0% 100%" : n("50"));
      root.style.setProperty("--foreground", n("950"));
      root.style.setProperty("--shell", n("50"));
      root.style.setProperty("--stone", n("100"));
      root.style.setProperty(
        "--card",
        config.surfaceStyle === "folio-flat" ? n("50") : "0 0% 100%"
      );
      root.style.setProperty("--card-foreground", n("950"));
      root.style.setProperty("--popover", "0 0% 100%");
      root.style.setProperty("--popover-foreground", n("950"));
      root.style.setProperty("--muted", n("50"));
      root.style.setProperty("--muted-foreground", n("600"));
      root.style.setProperty("--accent", n("100"));
      root.style.setProperty("--accent-foreground", n("950"));
      root.style.setProperty("--border", n("200"));
      root.style.setProperty("--input", n("200"));
    } else {
      root.style.setProperty("--background", "0 0% 7%");
      root.style.setProperty("--foreground", n("50"));
      root.style.setProperty("--shell", "0 0% 11%");
      root.style.setProperty("--stone", "0 0% 15%");
      root.style.setProperty("--card", "0 0% 10%");
      root.style.setProperty("--card-foreground", n("50"));
      root.style.setProperty("--popover", "0 0% 11%");
      root.style.setProperty("--popover-foreground", n("50"));
      root.style.setProperty("--muted", "0 0% 14%");
      root.style.setProperty("--muted-foreground", n("400"));
      root.style.setProperty("--accent", "0 0% 16%");
      root.style.setProperty("--accent-foreground", n("50"));
      root.style.setProperty("--border", "0 0% 19%");
      root.style.setProperty("--input", "0 0% 19%");
    }

    root.style.setProperty("--primary", p(config.primaryStepUsed));
    root.style.setProperty("--primary-hover", p(nextStepMap[config.primaryStepUsed]));
    root.style.setProperty("--primary-soft", isDark ? p("900") : p("100"));
    root.style.setProperty("--primary-foreground", hexToHslCss(scales.primaryForegroundHex));

    root.style.setProperty("--secondary", sec(config.secondaryStepUsed));
    root.style.setProperty("--secondary-hover", sec(nextStepMap[config.secondaryStepUsed]));
    root.style.setProperty("--secondary-soft", isDark ? sec("900") : sec("100"));
    root.style.setProperty("--secondary-foreground", hexToHslCss(scales.secondaryForegroundHex));

    root.style.setProperty("--ring", p("400"));
    root.style.setProperty("--destructive", "0 76% 52%");
    root.style.setProperty("--destructive-foreground", "0 0% 100%");
    root.style.setProperty("--success", "158 55% 38%");
    root.style.setProperty("--success-foreground", "0 0% 100%");
    root.style.setProperty("--warning", "40 90% 48%");
    root.style.setProperty("--warning-foreground", n("950"));

    root.style.setProperty("--radius", `${config.controlRadiusPx}px`);
    root.style.setProperty("--radius-card", `${config.cardRadiusPx}px`);
    root.style.setProperty("--border-width", `${config.borderWidthPx}px`);

    const shadows = getShadowTokens(config.shadowStyle, isDark);
    root.style.setProperty("--shadow-control", shadows.control);
    root.style.setProperty("--shadow-card", shadows.card);
    root.style.setProperty("--shadow-elevated", shadows.elevated);
    root.style.setProperty("--shadow-modal", shadows.modal);

    root.style.setProperty("--font-display", getCssFontFamilyValue(config.displayFont, "sans"));
    root.style.setProperty("--font-sans", getCssFontFamilyValue(config.bodyFont, "sans"));
    root.style.setProperty("--font-mono", getCssFontFamilyValue(config.monoFont, "mono"));
    root.style.setProperty("--heading-weight", config.headingWeight);
    root.style.setProperty("--heading-tracking", config.headingTracking);
    root.style.fontSize = `${config.baseFontSizePx}px`;
  }, [config, scales]);

  return (
    <DesignSystemContext.Provider
      value={{ config, scales, updateConfig, applyPreset, resetConfig }}
    >
      {children}
    </DesignSystemContext.Provider>
  );
};

export function useDesignSystem() {
  const ctx = useContext(DesignSystemContext);
  if (!ctx) throw new Error("useDesignSystem must be used inside DesignSystemProvider");
  return ctx;
}
