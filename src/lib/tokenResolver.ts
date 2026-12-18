import {
  getContrastRatio,
  hexToHslCss,
  hexToHslTuple,
  hslToHex,
  resolveAccessiblePair,
  resolveModePrimary,
  type ShadeEntry,
  type ShadeStep,
} from "@/lib/colorEngine";
import { getCssFontFamilyValue } from "@/lib/fontCatalog";
import type {
  BorderContrast,
  BorderMode,
  ColorUsage,
  ComputedScales,
  DensityMode,
  DesignSystemConfig,
  GlassOpacity,
  PrimaryInkMode,
  ScrollbarStyle,
  ShadowSize,
  ShadowStrength,
} from "@/context/DesignSystemContext";

export interface ElevationScaleTokens {
  input: string;
  control: string;
  card: string;
  raised: string;
  elevated: string;
  floating: string;
  modal: string;
}

export interface ResolvedModeTokens {
  mode: "light" | "dark";
  isDark: boolean;

  // Resolved primary / secondary / tertiary active steps & pairs
  effectivePrimaryStep: ShadeStep;
  effectivePrimaryInkMode: PrimaryInkMode;
  isDarkAchromaticPrimary: boolean;
  primaryActiveHex: string;
  primaryActiveHsl: string;
  primaryForegroundHex: string;
  primaryForegroundHsl: string;
  primaryContrastRatio: number;
  primaryHoverHsl: string;
  primaryHoverHex: string;
  primarySoftHsl: string;
  primarySoftHex: string;
  primaryInkHsl: string;

  effectiveSecondaryStep: ShadeStep;
  secondaryActiveHex: string;
  secondaryActiveHsl: string;
  secondaryForegroundHex: string;
  secondaryForegroundHsl: string;
  secondaryContrastRatio: number;
  secondaryHoverHsl: string;
  secondarySoftHsl: string;
  secondaryInkHsl: string;

  effectiveTertiaryStep: ShadeStep;
  tertiaryActiveHex: string;
  tertiaryActiveHsl: string;
  tertiaryForegroundHex: string;
  tertiaryForegroundHsl: string;
  tertiaryContrastRatio: number;
  tertiaryHoverHsl: string;
  tertiarySoftHsl: string;
  tertiaryInkHsl: string;

  // Surfaces (HSL CSS strings + HEX)
  backgroundHsl: string;
  backgroundHex: string;
  sidebarBgHsl: string;
  sidebarBgHex: string;
  foregroundHsl: string;
  foregroundHex: string;
  cardHsl: string;
  cardHex: string;
  cardForegroundHsl: string;
  cardForegroundHex: string;
  popoverHsl: string;
  popoverHex: string;
  popoverForegroundHsl: string;
  popoverForegroundHex: string;
  mutedHsl: string;
  mutedHex: string;
  mutedForegroundHsl: string;
  mutedForegroundHex: string;
  accentHsl: string;
  accentHex: string;
  accentForegroundHsl: string;
  accentForegroundHex: string;
  borderHsl: string;
  borderHex: string;
  inputHsl: string;
  inputHex: string;
  inputBg: string;
  inputsFilled: boolean;

  // Focus & status semantics
  ringHsl: string;
  ringHex: string;
  destructiveHsl: string;
  destructiveHex: string;
  destructiveForegroundHsl: string;
  destructiveForegroundHex: string;
  successHsl: string;
  successForegroundHsl: string;
  warningHsl: string;
  warningForegroundHsl: string;

  // Expressive color usage variables
  colorUsage: ColorUsage;
  expressiveCardTint: string;
  expressiveBorder: string;
  expressiveTabBg: string;
  expressiveTabFg: string;

  // Geometry, borders, density, scrollbars
  effectiveBorderMode: BorderMode;
  surfaceBorderPx: number;
  panelBorderPx: number;
  controlBorderPx: number;
  buttonBorderPx: number;
  badgeBorderPx: number;
  tableBorderPx: number;
  controlRadiusCss: string;
  buttonRadiusCss: string;
  boxRadiusCss: string;
  itemRadiusCss: string;
  cardRadiusCss: string;
  density: DensityMode;
  densityControlHeightPx: number;
  densityControlSmHeightPx: number;
  densityControlLgHeightPx: number;
  densityControlPx: number;
  densityControlFontPx: number;
  densityControlGapPx: number;
  scrollbarStyle: ScrollbarStyle;
  scrollbarSizeCss: string;

  // Per-surface gated shadows
  shadows: ElevationScaleTokens;

  // Glass, rims, gradients, glows
  glassSurfaceAlpha: number;
  glassPopoverAlpha: number;
  glassSidebarAlpha: number;
  glassSaturation: string;
  glassRim: string;
  btnSpecularRim: string;
  btnTonalGradPrimary: string;
  btnTonalGradSecondary: string;
  btnTonalGradTertiary: string;
  btnTonalGradDestructive: string;
  btnBlendGradPrimary: string;
  btnBlendGradSecondary: string;
  btnBlendGradTertiary: string;
  btnBlendFgPrimaryHsl: string;
  btnBlendFgPrimaryHex: string;
  btnBlendFgSecondaryHsl: string;
  btnBlendFgSecondaryHex: string;
  btnBlendFgTertiaryHsl: string;
  btnBlendFgTertiaryHex: string;
  btnAuroraGradPrimary: string;
  btnAuroraGradSecondary: string;
  btnAuroraGradTertiary: string;
  btnSoftGradPrimary: string;
  btnSoftGradSecondary: string;
  btnSoftGradTertiary: string;
  btnGlowPrimary: string;
  btnGlowSecondary: string;
  btnGlowTertiary: string;
  btnGlowDestructive: string;

  // Typography CSS values
  fontDisplayCss: string;
  fontSansCss: string;
  fontMonoCss: string;
}

export interface DualModeResolvedTokens {
  light: ResolvedModeTokens;
  dark: ResolvedModeTokens;
}

const NEXT_STEP_MAP: Record<ShadeStep, ShadeStep> = {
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

const PREV_STEP_MAP: Record<ShadeStep, ShadeStep> = {
  "50": "50",
  "100": "50",
  "200": "100",
  "300": "200",
  "400": "300",
  "500": "400",
  "600": "500",
  "700": "600",
  "800": "700",
  "900": "800",
  "950": "800",
};

export function hslCssToHex(hslCss: string): string {
  const parts = hslCss.trim().split(/\s+/);
  if (parts.length < 3) return "#000000";
  const h = parseFloat(parts[0] ?? "0") || 0;
  const s = parseFloat(parts[1] ?? "0") || 0;
  const l = parseFloat(parts[2] ?? "50") || 0;
  return hslToHex(h, s, l);
}

function shiftHslLightness(hslCss: string, delta: number): string {
  if (!delta) return hslCss;
  const parts = hslCss.trim().split(/\s+/);
  if (parts.length < 3) return hslCss;
  const l = parseFloat(parts[2]);
  if (Number.isNaN(l)) return hslCss;
  const nextL = Math.max(0, Math.min(100, Math.round(l + delta)));
  return `${parts[0]} ${parts[1]} ${nextL}%`;
}

export function resolvePrimaryStepForMode(
  step: ShadeStep,
  inkMode: PrimaryInkMode,
  primarySat: number,
  isDark: boolean,
  adaptInDark?: boolean
): { step: ShadeStep; inkMode: PrimaryInkMode; isDarkAchromatic: boolean } {
  const isDarkAchromatic = isDark && primarySat <= 8 && Number(step) >= 800;
  if (isDarkAchromatic) {
    return {
      step: step === "950" ? "50" : "100",
      inkMode: "dark",
      isDarkAchromatic: true,
    };
  }
  if (isDark && adaptInDark && primarySat > 8) {
    const darkMap: Partial<Record<ShadeStep, ShadeStep>> = {
      "950": "500",
      "900": "500",
      "800": "400",
      "700": "400",
      "600": "400",
      "500": "300",
    };
    const nextStep = darkMap[step] ?? step;
    return {
      step: nextStep,
      inkMode: nextStep === "300" ? "auto" : inkMode,
      isDarkAchromatic: false,
    };
  }
  return { step, inkMode, isDarkAchromatic: false };
}

/**
 * Computes a calibrated 6-tier z-axis elevation scale (Level 1 Input -> Level 6 Modal)
 * using dual-layer key + ambient shadow physics and dark-mode specular top highlights.
 */
export function computeShadows(
  hasShadow: boolean,
  size: ShadowSize,
  strength: ShadowStrength,
  isDark: boolean,
  hasSurfaceBorder = false
): ElevationScaleTokens {
  const safeFloating = hasSurfaceBorder
    ? "0 0 #0000"
    : isDark
    ? "0 10px 28px rgba(0,0,0,0.48), inset 0 0 0 1px rgba(255,255,255,0.06)"
    : "0 8px 24px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.03)";

  if (!hasShadow) {
    return {
      input: "0 0 #0000",
      control: "0 0 #0000",
      card: "0 0 #0000",
      raised: "0 0 #0000",
      elevated: "0 0 #0000",
      floating: safeFloating,
      modal: "0 0 #0000",
    };
  }

  const fmt = (n: number) => Number(Math.min(0.92, Math.max(0, n)).toFixed(3));

  const keyBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.2, normal: 0.34, medium: 0.48, strong: 0.64 }
    : { soft: 0.03, normal: 0.06, medium: 0.1, strong: 0.16 };

  const ambBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.26, normal: 0.42, medium: 0.58, strong: 0.76 }
    : { soft: 0.04, normal: 0.08, medium: 0.13, strong: 0.21 };

  const rimBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.04, normal: 0.065, medium: 0.095, strong: 0.13 }
    : { soft: 0, normal: 0, medium: 0, strong: 0 };

  const k = keyBaseMap[strength];
  const amb = ambBaseMap[strength];
  const rim = rimBaseMap[strength];
  const darkRim = (mult = 1) =>
    isDark && rim > 0 ? `, inset 0 1px 0 rgba(255,255,255,${fmt(rim * mult)})` : "";

  if (size === "inset") {
    const hi = isDark ? fmt(0.08 + rim) : 0.22;
    return {
      input: `inset 0 1px 2px rgba(0,0,0,${fmt(k * 0.85)})`,
      control: `inset 0 -1px 0 rgba(0,0,0,${fmt(k * 1.3)}), inset 0 1px 0 rgba(255,255,255,${hi}), 0 1px 2px rgba(0,0,0,${fmt(amb * 0.55)})`,
      card: `inset 0 1px 0 rgba(255,255,255,${hi}), 0 2px 5px -1px rgba(0,0,0,${fmt(amb)}), 0 1px 2px rgba(0,0,0,${fmt(k * 0.8)})`,
      raised: `inset 0 1px 0 rgba(255,255,255,${hi}), 0 6px 14px -2px rgba(0,0,0,${fmt(amb * 1.25)}), 0 2px 4px rgba(0,0,0,${fmt(k)})`,
      elevated: `0 12px 28px -4px rgba(0,0,0,${fmt(amb * 1.5)}), 0 4px 10px rgba(0,0,0,${fmt(k * 1.1)})${darkRim(1.2)}`,
      floating: `0 12px 28px -4px rgba(0,0,0,${fmt(amb * 1.5)}), 0 4px 10px rgba(0,0,0,${fmt(k * 1.1)})${darkRim(1.2)}`,
      modal: `0 24px 56px -8px rgba(0,0,0,${fmt(amb * 2.1)}), 0 8px 20px rgba(0,0,0,${fmt(k * 1.4)})${darkRim(1.4)}`,
    };
  }

  if (size === "hard") {
    const hardAlpha = isDark
      ? fmt(0.35 + k * 0.75)
      : fmt(Math.min(1, 0.35 + amb * 3.1));
    const color = isDark
      ? `rgba(255,255,255,${hardAlpha})`
      : `rgba(24,24,27,${hardAlpha})`;
    return {
      input: `1px 1px 0px ${color}`,
      control: `2px 2px 0px ${color}`,
      card: `4px 4px 0px ${color}`,
      raised: `5px 5px 0px ${color}`,
      elevated: `6px 6px 0px ${color}`,
      floating: `6px 6px 0px ${color}`,
      modal: `9px 9px 0px ${color}`,
    };
  }

  const profileMap: Record<
    Exclude<ShadowSize, "inset" | "hard">,
    {
      ctrlY: number;
      ctrlBlur: number;
      card: [number, number, number, number];
      raised: [number, number, number, number];
      elevated: [number, number, number, number];
      modal: [number, number, number, number];
    }
  > = {
    xs: {
      ctrlY: 1,
      ctrlBlur: 2,
      card: [2, 5, 1, 2],
      raised: [5, 12, 2, 4],
      elevated: [10, 22, 3, 8],
      modal: [18, 42, 6, 14],
    },
    sm: {
      ctrlY: 1,
      ctrlBlur: 2,
      card: [4, 10, 1, 3],
      raised: [8, 18, 2, 5],
      elevated: [14, 30, 4, 10],
      modal: [24, 52, 8, 18],
    },
    md: {
      ctrlY: 1,
      ctrlBlur: 3,
      card: [8, 20, 2, 5],
      raised: [12, 26, 4, 8],
      elevated: [18, 38, 6, 12],
      modal: [30, 64, 10, 22],
    },
    lg: {
      ctrlY: 2,
      ctrlBlur: 4,
      card: [12, 28, 4, 8],
      raised: [18, 36, 6, 12],
      elevated: [24, 48, 8, 16],
      modal: [36, 76, 12, 26],
    },
    xl: {
      ctrlY: 2,
      ctrlBlur: 5,
      card: [18, 40, 6, 12],
      raised: [24, 48, 8, 16],
      elevated: [30, 60, 10, 20],
      modal: [44, 90, 16, 32],
    },
  };

  const g = profileMap[size];
  const dual = (
    [ay, ab, ky, kb]: [number, number, number, number],
    mult: number,
    rimMult = 1
  ) =>
    `0 ${ay}px ${ab}px -2px rgba(0,0,0,${fmt(amb * mult)}), 0 ${ky}px ${kb}px -1px rgba(0,0,0,${fmt(
      k * mult
    )})${darkRim(rimMult)}`;

  const elevatedVal = dual(g.elevated, 1.6, 1.3);

  return {
    input: `0 1px 1.5px 0 rgba(0,0,0,${fmt(k * 0.45)})`,
    control: `0 ${g.ctrlY}px ${g.ctrlBlur}px 0 rgba(0,0,0,${fmt(k * 0.72)}), 0 1px 1px 0 rgba(0,0,0,${fmt(
      amb * 0.42
    )})${darkRim(0.65)}`,
    card: dual(g.card, 1.0, 1.0),
    raised: dual(g.raised, 1.3, 1.15),
    elevated: elevatedVal,
    floating: elevatedVal,
    modal: dual(g.modal, 2.1, 1.45),
  };
}

function pickBestGradientForeground(stopHexes: string[], darkInkHex: string): string {
  const minWhite = Math.min(...stopHexes.map((h) => getContrastRatio(h, "#FFFFFF")));
  const minDark = Math.min(...stopHexes.map((h) => getContrastRatio(h, darkInkHex)));
  return minWhite >= minDark ? "#FFFFFF" : darkInkHex;
}

export function resolveModeTokens(
  config: DesignSystemConfig,
  scales: Pick<ComputedScales, "primary" | "secondary" | "tertiary" | "neutral">,
  mode: "light" | "dark"
): ResolvedModeTokens {
  const isDark = mode === "dark";
  const byStep = (arr: ShadeEntry[], step: ShadeStep) =>
    arr.find((s) => s.step === step) ?? arr[5] ?? arr[0];

  const n = (step: ShadeStep) => byStep(scales.neutral, step).hsl;
  const p = (step: ShadeStep) => byStep(scales.primary, step).hsl;
  const sec = (step: ShadeStep) => byStep(scales.secondary, step).hsl;
  const ter = (step: ShadeStep) => byStep(scales.tertiary, step).hsl;

  const darkInkHex = byStep(scales.neutral, "950").hex;

  const pickAccessibleMuted = (
    surfaceHsls: string[],
    candidates: ShadeStep[]
  ): string => {
    const surfaceHexes = surfaceHsls.map(hslCssToHex);
    for (const step of candidates) {
      const entry = scales.neutral.find((e) => e.step === step);
      if (!entry) continue;
      if (surfaceHexes.every((bgHex) => getContrastRatio(bgHex, entry.hex) >= 4.5)) {
        return entry.hsl;
      }
    }
    return n(candidates[candidates.length - 1]);
  };

  const delta = config.surfaceLightnessOffset ?? 0;
  const borderContrast: BorderContrast = config.borderContrast ?? "balanced";

  // 1. Surfaces
  let backgroundHsl: string;
  let sidebarBgHsl: string;
  let foregroundHsl: string;
  let cardHsl: string;
  let mutedHsl: string;
  let mutedForegroundHsl: string;
  let accentHsl: string;
  let accentForegroundHsl: string;
  let borderHsl: string;

  if (!isDark) {
    const lightBg =
      config.neutralTone === "mist"
        ? n("200")
        : config.neutralTone === "soft"
        ? n("100")
        : config.neutralTone === "elevated"
        ? n("50")
        : config.neutralTone === "deep"
        ? "0 0% 100%"
        : config.canvasPureWhite
        ? "0 0% 100%"
        : n("50");
    const lightSidebar =
      config.neutralTone === "mist" || config.neutralTone === "elevated"
        ? n("100")
        : config.neutralTone === "soft"
        ? n("50")
        : "0 0% 97.6%";
    const lightCard =
      config.surfaceStyle === "tonal"
        ? p("50")
        : config.neutralTone === "elevated"
        ? "0 0% 100%"
        : config.surfaceStyle === "flat"
        ? n("50")
        : "0 0% 100%";
    const lightMuted =
      config.neutralTone === "soft"
        ? n("200")
        : config.neutralTone === "mist"
        ? n("300")
        : n("100");
    const lightAccent =
      config.neutralTone === "soft"
        ? n("300")
        : config.neutralTone === "mist"
        ? n("400")
        : n("200");

    backgroundHsl = shiftHslLightness(lightBg, delta);
    sidebarBgHsl = shiftHslLightness(lightSidebar, delta);
    foregroundHsl = n("950");
    cardHsl = shiftHslLightness(lightCard, delta);
    mutedHsl = shiftHslLightness(lightMuted, delta);
    mutedForegroundHsl = pickAccessibleMuted(
      [backgroundHsl, cardHsl],
      ["600", "700", "800", "900", "950"]
    );
    accentHsl = shiftHslLightness(lightAccent, delta);
    accentForegroundHsl = n("950");
    borderHsl =
      borderContrast === "hairline"
        ? n("100")
        : borderContrast === "high"
        ? n("400")
        : n("200");
  } else {
    const [nHue = "0", nSat = "0%"] = n("950").split(" ");
    const darkBg =
      config.neutralTone === "oled"
        ? `${nHue} ${nSat} 0%`
        : config.neutralTone === "carbon"
        ? `${nHue} ${nSat} 1%`
        : config.neutralTone === "onyx"
        ? `${nHue} ${nSat} 2%`
        : config.neutralTone === "obsidian"
        ? `${nHue} ${nSat} 3%`
        : config.neutralTone === "charcoal"
        ? `${nHue} ${nSat} 5%`
        : config.neutralTone === "graphite"
        ? `${nHue} ${nSat} 7%`
        : config.neutralTone === "mist"
        ? n("800")
        : config.neutralTone === "soft"
        ? n("900")
        : n("950");
    const darkSidebar =
      config.neutralTone === "oled"
        ? `${nHue} ${nSat} 4%`
        : config.neutralTone === "carbon" || config.neutralTone === "onyx"
        ? `${nHue} ${nSat} 5%`
        : config.neutralTone === "obsidian"
        ? `${nHue} ${nSat} 6%`
        : config.neutralTone === "charcoal"
        ? `${nHue} ${nSat} 8%`
        : config.neutralTone === "graphite"
        ? `${nHue} ${nSat} 10%`
        : config.neutralTone === "mist"
        ? n("700")
        : config.neutralTone === "soft"
        ? n("800")
        : config.neutralTone === "deep"
        ? n("950")
        : n("900");
    const darkCard =
      config.surfaceStyle === "tonal"
        ? p("950")
        : config.neutralTone === "oled"
        ? `${nHue} ${nSat} 7%`
        : config.neutralTone === "carbon"
        ? `${nHue} ${nSat} 8%`
        : config.neutralTone === "onyx"
        ? `${nHue} ${nSat} 9%`
        : config.neutralTone === "obsidian"
        ? `${nHue} ${nSat} 10%`
        : config.neutralTone === "charcoal"
        ? `${nHue} ${nSat} 12%`
        : config.neutralTone === "graphite"
        ? `${nHue} ${nSat} 14%`
        : config.neutralTone === "mist"
        ? n("700")
        : config.neutralTone === "elevated" || config.neutralTone === "soft"
        ? n("800")
        : n("900");
    const darkInteractive =
      config.neutralTone === "oled"
        ? `${nHue} ${nSat} 12%`
        : config.neutralTone === "carbon"
        ? `${nHue} ${nSat} 13%`
        : config.neutralTone === "onyx"
        ? `${nHue} ${nSat} 14%`
        : config.neutralTone === "obsidian"
        ? `${nHue} ${nSat} 15%`
        : config.neutralTone === "charcoal"
        ? `${nHue} ${nSat} 17%`
        : config.neutralTone === "graphite"
        ? `${nHue} ${nSat} 19%`
        : config.neutralTone === "mist"
        ? n("600")
        : config.neutralTone === "soft" || config.neutralTone === "elevated"
        ? n("700")
        : n("800");

    backgroundHsl = shiftHslLightness(darkBg, delta);
    sidebarBgHsl = shiftHslLightness(darkSidebar, delta);
    foregroundHsl = n("50");
    cardHsl = shiftHslLightness(darkCard, delta);
    mutedHsl = shiftHslLightness(darkInteractive, delta);
    mutedForegroundHsl = pickAccessibleMuted(
      [backgroundHsl, cardHsl],
      ["300", "200", "100", "50"]
    );
    accentHsl = shiftHslLightness(mutedHsl, 6);
    accentForegroundHsl = n("50");
    borderHsl =
      borderContrast === "hairline"
        ? `${nHue} ${nSat} 12%`
        : borderContrast === "high"
        ? n("500")
        : darkInteractive;
  }

  // 2. Primary, Secondary, Tertiary role resolution for target mode
  const { s: primarySat } = hexToHslTuple(config.primaryHex);
  const {
    step: effectivePrimaryStep,
    inkMode: effectivePrimaryInkMode,
    isDarkAchromatic: isDarkAchromaticPrimary,
  } = resolvePrimaryStepForMode(
    config.primaryStepUsed,
    config.primaryInkMode,
    primarySat,
    isDark,
    config.adaptPrimaryStepInDark
  );

  const backgroundHex = hslCssToHex(backgroundHsl);
  const primaryActiveEntry = byStep(scales.primary, effectivePrimaryStep);
  const primaryPair = resolveAccessiblePair(
    primaryActiveEntry.hex,
    darkInkHex,
    effectivePrimaryInkMode
  );
  const modePrimary = resolveModePrimary(
    scales.primary,
    primaryPair.bgHex,
    primaryPair.fgHex,
    backgroundHex,
    mode,
    darkInkHex
  );
  const primaryActiveHex = modePrimary.hex;
  const primaryActiveHsl = modePrimary.hsl;
  const primaryForegroundHex = modePrimary.fgHex;
  const primaryForegroundHsl = modePrimary.fgHsl;
  const primaryContrastRatio = getContrastRatio(primaryActiveHex, primaryForegroundHex);

  const primaryHoverHsl = isDarkAchromaticPrimary
    ? p("200")
    : p(NEXT_STEP_MAP[effectivePrimaryStep]);
  const primaryHoverHex = hslCssToHex(primaryHoverHsl);

  const activeColorUsage: ColorUsage = config.colorUsage ?? "balanced";
  const basePrimarySoftHsl = isDark
    ? primarySat <= 8
      ? p("800")
      : p("900")
    : p("100");
  const primarySoftHsl =
    activeColorUsage === "minimal"
      ? isDark
        ? n("900")
        : n("100")
      : activeColorUsage === "expressive"
      ? isDark
        ? primarySat <= 8
          ? p("700")
          : p("800")
        : p("200")
      : basePrimarySoftHsl;
  const primarySoftHex = hslCssToHex(primarySoftHsl);

  // Chromatic secondary & tertiary pairs (always resolved from chromatic scales for blend gradients)
  const effectiveSecondaryStep: ShadeStep =
    config.colorCount >= 2 ? config.secondaryStepUsed : isDark ? "800" : "200";
  const rawSecondaryEntry = byStep(scales.secondary, effectiveSecondaryStep);
  const rawSecondaryPair = resolveAccessiblePair(
    rawSecondaryEntry.hex,
    darkInkHex,
    config.secondaryInkMode
  );

  const effectiveTertiaryStep: ShadeStep =
    config.colorCount === 3
      ? config.tertiaryStepUsed
      : config.colorCount === 2
      ? config.secondaryStepUsed
      : effectivePrimaryStep;
  const rawTertiaryEntry = byStep(scales.tertiary, effectiveTertiaryStep);
  const rawTertiaryPair = resolveAccessiblePair(
    rawTertiaryEntry.hex,
    darkInkHex,
    config.tertiaryInkMode
  );

  let secondaryActiveHex: string;
  let secondaryActiveHsl: string;
  let secondaryForegroundHex: string;
  let secondaryForegroundHsl: string;
  let secondaryHoverHsl: string;
  let secondarySoftHsl: string;
  let secondaryContrastRatio: number;

  if (config.colorCount >= 2) {
    secondaryActiveHex = rawSecondaryPair.bgHex;
    secondaryActiveHsl = hexToHslCss(secondaryActiveHex);
    secondaryForegroundHex = rawSecondaryPair.fgHex;
    secondaryForegroundHsl = hexToHslCss(secondaryForegroundHex);
    secondaryHoverHsl = sec(NEXT_STEP_MAP[config.secondaryStepUsed]);
    secondarySoftHsl = isDark
      ? activeColorUsage === "expressive"
        ? sec("800")
        : sec("900")
      : activeColorUsage === "expressive"
      ? sec("200")
      : sec("100");
    secondaryContrastRatio = rawSecondaryPair.ratio;
  } else {
    secondaryActiveHsl = isDark ? n("800") : n("200");
    secondaryActiveHex = hslCssToHex(secondaryActiveHsl);
    secondaryForegroundHsl = isDark ? n("50") : n("950");
    secondaryForegroundHex = hslCssToHex(secondaryForegroundHsl);
    secondaryHoverHsl = isDark ? n("700") : n("300");
    secondarySoftHsl = isDark ? n("900") : n("100");
    secondaryContrastRatio = getContrastRatio(secondaryActiveHex, secondaryForegroundHex);
  }

  let tertiaryActiveHex: string;
  let tertiaryActiveHsl: string;
  let tertiaryForegroundHex: string;
  let tertiaryForegroundHsl: string;
  let tertiaryHoverHsl: string;
  let tertiarySoftHsl: string;
  let tertiaryContrastRatio: number;

  if (config.colorCount === 3) {
    tertiaryActiveHex = rawTertiaryPair.bgHex;
    tertiaryActiveHsl = hexToHslCss(tertiaryActiveHex);
    tertiaryForegroundHex = rawTertiaryPair.fgHex;
    tertiaryForegroundHsl = hexToHslCss(tertiaryForegroundHex);
    tertiaryHoverHsl = ter(NEXT_STEP_MAP[config.tertiaryStepUsed]);
    tertiarySoftHsl = isDark
      ? activeColorUsage === "expressive"
        ? ter("800")
        : ter("900")
      : activeColorUsage === "expressive"
      ? ter("200")
      : ter("100");
    tertiaryContrastRatio = rawTertiaryPair.ratio;
  } else if (config.colorCount >= 2) {
    tertiaryActiveHex = rawSecondaryPair.bgHex;
    tertiaryActiveHsl = hexToHslCss(tertiaryActiveHex);
    tertiaryForegroundHex = rawSecondaryPair.fgHex;
    tertiaryForegroundHsl = hexToHslCss(tertiaryForegroundHex);
    tertiaryHoverHsl = sec(NEXT_STEP_MAP[config.secondaryStepUsed]);
    tertiarySoftHsl = secondarySoftHsl;
    tertiaryContrastRatio = rawSecondaryPair.ratio;
  } else if (activeColorUsage === "minimal") {
    tertiaryActiveHsl = isDark ? n("700") : n("300");
    tertiaryActiveHex = hslCssToHex(tertiaryActiveHsl);
    tertiaryForegroundHsl = isDark ? n("50") : n("950");
    tertiaryForegroundHex = hslCssToHex(tertiaryForegroundHsl);
    tertiaryHoverHsl = isDark ? n("600") : n("400");
    tertiarySoftHsl = isDark ? n("900") : n("100");
    tertiaryContrastRatio = getContrastRatio(tertiaryActiveHex, tertiaryForegroundHex);
  } else {
    tertiaryActiveHex = primaryActiveHex;
    tertiaryActiveHsl = primaryActiveHsl;
    tertiaryForegroundHex = primaryForegroundHex;
    tertiaryForegroundHsl = primaryForegroundHsl;
    tertiaryHoverHsl = primaryHoverHsl;
    tertiarySoftHsl = primarySoftHsl;
    tertiaryContrastRatio = primaryPair.ratio;
  }

  const pickCanvasReadableInk = (
    scale: ShadeEntry[],
    preferredHex: string,
    canvasHex: string
  ): string => {
    if (getContrastRatio(preferredHex, canvasHex) >= 4.5) {
      return hexToHslCss(preferredHex);
    }
    const order: ShadeStep[] = isDark
      ? ["300", "200", "100", "50", "400"]
      : ["700", "800", "900", "950", "600"];
    for (const st of order) {
      const entry = scale.find((e) => e.step === st);
      if (entry && getContrastRatio(entry.hex, canvasHex) >= 4.5) {
        return entry.hsl;
      }
    }
    return isDark ? n("100") : n("900");
  };

  const primaryInkHsl = pickCanvasReadableInk(
    scales.primary,
    primaryActiveHex,
    backgroundHex
  );
  const secondaryInkHsl = pickCanvasReadableInk(
    config.colorCount >= 2 ? scales.secondary : scales.neutral,
    config.colorCount >= 2
      ? secondaryActiveHex
      : hslCssToHex(isDark ? n("300") : n("700")),
    backgroundHex
  );
  const tertiaryInkHsl = pickCanvasReadableInk(
    config.colorCount === 3
      ? scales.tertiary
      : config.colorCount >= 2
      ? scales.secondary
      : scales.primary,
    config.colorCount === 3
      ? tertiaryActiveHex
      : config.colorCount >= 2
      ? secondaryActiveHex
      : primaryActiveHex,
    backgroundHex
  );

  const ringHsl = isDarkAchromaticPrimary ? p("300") : p("400");
  const ringHex = hslCssToHex(ringHsl);
  const destructiveHsl = "4 74% 49%";
  const destructiveHex = hslCssToHex(destructiveHsl);
  const destructiveForegroundHsl = "0 0% 100%";
  const destructiveForegroundHex = "#FFFFFF";
  const successHsl = "158 52% 36%";
  const successForegroundHsl = "0 0% 100%";
  const warningHsl = "42 82% 49%";
  const warningForegroundHsl = n("950");

  // 3. Expressive surface accent variables
  const expressiveCardTint = isDark
    ? `hsl(${primaryActiveHsl} / 0.11)`
    : `hsl(${primaryActiveHsl} / 0.06)`;
  const expressiveBorder = isDark
    ? `hsl(${primaryActiveHsl} / 0.32)`
    : `hsl(${primaryActiveHsl} / 0.24)`;
  const expressiveTabBg = `hsl(${primarySoftHsl})`;
  const expressiveTabFg = isDark ? `hsl(${p("100")})` : `hsl(${p("900")})`;

  // 4. Geometry, borders, density, scrollbars
  const effectiveBorderMode: BorderMode =
    config.borderMode === "none" || config.borderWidthPx === 0
      ? "none"
      : config.borderMode;
  const widthPx = config.borderWidthPx > 0 ? config.borderWidthPx : 1;
  const baseSurfaceBorderPx =
    effectiveBorderMode === "all" || effectiveBorderMode === "surfaces"
      ? widthPx
      : effectiveBorderMode === "subtle"
      ? 0.5
      : 0;
  const baseControlBorderPx =
    effectiveBorderMode === "none" || effectiveBorderMode === "surfaces"
      ? 0
      : effectiveBorderMode === "subtle"
      ? 0.5
      : widthPx;
  const activeWidth = effectiveBorderMode === "subtle" ? 0.5 : widthPx;

  const surfaceBorderPx =
    config.borderCards !== undefined
      ? config.borderCards
        ? activeWidth
        : 0
      : baseSurfaceBorderPx;
  const panelBorderPx =
    config.borderPanels !== undefined
      ? config.borderPanels
        ? activeWidth
        : 0
      : surfaceBorderPx;
  const controlBorderPx =
    config.borderControls !== undefined
      ? config.borderControls
        ? activeWidth
        : 0
      : baseControlBorderPx;
  const buttonBorderPx =
    config.borderButtons !== undefined
      ? config.borderButtons
        ? activeWidth
        : 0
      : controlBorderPx;
  const badgeBorderPx =
    config.borderBadges !== undefined
      ? config.borderBadges
        ? activeWidth
        : 0
      : surfaceBorderPx;
  const tableBorderPx =
    config.borderTables !== undefined
      ? config.borderTables
        ? activeWidth
        : 0
      : surfaceBorderPx;

  const inputsFilled =
    config.fillInputs ??
    (effectiveBorderMode === "none" ||
      effectiveBorderMode === "surfaces" ||
      controlBorderPx === 0);
  const inputBg = inputsFilled
    ? isDark
      ? "rgba(255, 255, 255, 0.06)"
      : "hsl(var(--foreground) / 0.045)"
    : "transparent";

  const buttonRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
  const controlRadiusCss = `${config.controlRadiusPx}px`;
  const buttonRadiusCss = `${buttonRadius}px`;
  const boxRadiusCss = `${config.controlRadiusPx >= 999 ? 20 : Math.min(config.controlRadiusPx, 16)}px`;
  const itemRadiusCss = `${config.controlRadiusPx >= 999 ? 9999 : Math.min(config.controlRadiusPx, 14)}px`;
  const cardRadiusCss = `${config.cardRadiusPx}px`;

  const density: DensityMode = config.density ?? "comfortable";
  const densityControlHeightPx =
    config.controlHeightPx ??
    (density === "compact" ? 32 : density === "spacious" ? 40 : 36);
  const densityControlSmHeightPx = Math.max(24, densityControlHeightPx - 4);
  const densityControlLgHeightPx = densityControlHeightPx + 4;
  const densityControlPx = Math.round(densityControlHeightPx * 0.38);
  const densityControlFontPx =
    densityControlHeightPx <= 28
      ? 11.5
      : densityControlHeightPx <= 32
      ? 12
      : densityControlHeightPx <= 36
      ? 13
      : densityControlHeightPx <= 40
      ? 14
      : 15;
  const densityControlGapPx = densityControlHeightPx <= 32 ? 6 : 8;
  const scrollbarStyle: ScrollbarStyle = config.scrollbarStyle ?? "minimal";
  const scrollbarSizeCss =
    scrollbarStyle === "minimal"
      ? "4px"
      : scrollbarStyle === "thin"
      ? "6px"
      : "10px";

  // 5. Per-surface gated shadows
  const rawShadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    isDark,
    surfaceBorderPx > 0
  );
  const shadows: ElevationScaleTokens = {
    input: config.shadowInputs === false ? "none" : rawShadows.input,
    control: config.shadowControls === false ? "none" : rawShadows.control,
    card: config.shadowCards === false ? "none" : rawShadows.card,
    raised: config.shadowCards === false ? "none" : rawShadows.raised,
    elevated: config.shadowPopovers === false ? "none" : rawShadows.elevated,
    floating: config.shadowPopovers === false ? "none" : rawShadows.floating,
    modal: config.shadowPopovers === false ? "none" : rawShadows.modal,
  };

  // 6. Glass, rims, gradients, glows
  const alphaByOpacity: Record<
    GlassOpacity,
    { surface: number; popover: number; sidebar: number }
  > = isDark
    ? {
        dense: { surface: 0.72, popover: 0.82, sidebar: 0.76 },
        balanced: { surface: 0.52, popover: 0.68, sidebar: 0.62 },
        sheer: { surface: 0.34, popover: 0.54, sidebar: 0.48 },
      }
    : {
        dense: { surface: 0.82, popover: 0.88, sidebar: 0.84 },
        balanced: { surface: 0.64, popover: 0.76, sidebar: 0.72 },
        sheer: { surface: 0.46, popover: 0.64, sidebar: 0.58 },
      };
  const gAlpha = alphaByOpacity[config.glassOpacity];
  const glassSaturation = config.materialMode === "liquid" ? "185%" : "145%";

  const glassRim =
    config.specularRim === "off"
      ? "0 0 #0000"
      : config.specularRim === "subtle"
      ? isDark
        ? "inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.06)"
        : "inset 0 1px 0 0 rgba(255,255,255,0.65), inset 0 0 0 1px rgba(255,255,255,0.38)"
      : isDark
      ? "inset 0 1px 0 0 rgba(255,255,255,0.24), inset 0 -1px 0 0 rgba(255,255,255,0.05), inset 0 0 0 1px rgba(255,255,255,0.11)"
      : "inset 0 1px 0 0 rgba(255,255,255,0.92), inset 0 -1px 0 0 rgba(15,23,42,0.04), inset 0 0 0 1px rgba(255,255,255,0.62)";

  const btnSpecularRim =
    config.specularRim === "off"
      ? "0 0 #0000"
      : config.specularRim === "crisp" || config.buttonFillStyle !== "solid"
      ? isDark
        ? "inset 0 1px 0 0 rgba(255,255,255,0.26), inset 0 -1px 0 0 rgba(0,0,0,0.22)"
        : "inset 0 1px 0 0 rgba(255,255,255,0.34), inset 0 -1px 0 0 rgba(0,0,0,0.08)"
      : "0 0 #0000";

  const angle = config.gradientAngle;
  const pLight = p(PREV_STEP_MAP[effectivePrimaryStep]);
  const pDeep = p(NEXT_STEP_MAP[effectivePrimaryStep]);
  const sLight =
    config.colorCount >= 2
      ? sec(PREV_STEP_MAP[config.secondaryStepUsed])
      : isDark
      ? n("700")
      : n("100");
  const sDeep =
    config.colorCount >= 2
      ? sec(NEXT_STEP_MAP[config.secondaryStepUsed])
      : isDark
      ? n("900")
      : n("300");
  const tLight =
    config.colorCount === 3 ? ter(PREV_STEP_MAP[config.tertiaryStepUsed]) : sLight;
  const tDeep =
    config.colorCount === 3 ? ter(NEXT_STEP_MAP[config.tertiaryStepUsed]) : sDeep;

  const btnTonalGradPrimary = `linear-gradient(${angle}, hsl(${pLight}) 0%, hsl(var(--primary)) 48%, hsl(${pDeep}) 100%)`;
  const btnTonalGradSecondary = `linear-gradient(${angle}, hsl(${sLight}) 0%, hsl(var(--secondary)) 48%, hsl(${sDeep}) 100%)`;
  const btnTonalGradTertiary = `linear-gradient(${angle}, hsl(${tLight}) 0%, hsl(var(--tertiary)) 48%, hsl(${tDeep}) 100%)`;
  const btnTonalGradDestructive = `linear-gradient(${angle}, #f87171 0%, hsl(var(--destructive)) 50%, #b91c1c 100%)`;

  // Use actual chromatic scale stops for blend gradients so colorUsage="minimal" never pulls light-gray stops
  const chromSecondaryHsl = hexToHslCss(rawSecondaryPair.bgHex);
  const chromTertiaryHsl = hexToHslCss(rawTertiaryPair.bgHex);

  const btnBlendGradPrimary =
    config.colorCount === 3
      ? `linear-gradient(${angle}, hsl(${primaryActiveHsl}) 0%, hsl(${chromSecondaryHsl}) 52%, hsl(${chromTertiaryHsl}) 100%)`
      : config.colorCount === 2
      ? `linear-gradient(${angle}, hsl(${primaryActiveHsl}) 0%, hsl(${chromSecondaryHsl}) 100%)`
      : `linear-gradient(${angle}, hsl(${pLight}) 0%, hsl(${pDeep}) 100%)`;
  const btnBlendGradSecondary =
    config.colorCount === 3
      ? `linear-gradient(${angle}, hsl(${chromSecondaryHsl}) 0%, hsl(${chromTertiaryHsl}) 100%)`
      : `linear-gradient(${angle}, hsl(${sLight}) 0%, hsl(${sDeep}) 100%)`;
  const btnBlendGradTertiary =
    config.colorCount === 3
      ? `linear-gradient(${angle}, hsl(${chromTertiaryHsl}) 0%, hsl(${primaryActiveHsl}) 100%)`
      : `linear-gradient(${angle}, hsl(${tLight}) 0%, hsl(${tDeep}) 100%)`;

  const primaryBlendStops =
    config.colorCount === 3
      ? [primaryActiveHex, rawSecondaryPair.bgHex, rawTertiaryPair.bgHex]
      : config.colorCount === 2
      ? [primaryActiveHex, rawSecondaryPair.bgHex]
      : [hslCssToHex(pLight), hslCssToHex(pDeep)];
  const secondaryBlendStops =
    config.colorCount === 3
      ? [rawSecondaryPair.bgHex, rawTertiaryPair.bgHex]
      : [hslCssToHex(sLight), hslCssToHex(sDeep)];
  const tertiaryBlendStops =
    config.colorCount === 3
      ? [rawTertiaryPair.bgHex, primaryActiveHex]
      : [hslCssToHex(tLight), hslCssToHex(tDeep)];

  const btnBlendFgPrimaryHex = pickBestGradientForeground(primaryBlendStops, darkInkHex);
  const btnBlendFgPrimaryHsl = hexToHslCss(btnBlendFgPrimaryHex);
  const btnBlendFgSecondaryHex = pickBestGradientForeground(secondaryBlendStops, darkInkHex);
  const btnBlendFgSecondaryHsl = hexToHslCss(btnBlendFgSecondaryHex);
  const btnBlendFgTertiaryHex = pickBestGradientForeground(tertiaryBlendStops, darkInkHex);
  const btnBlendFgTertiaryHsl = hexToHslCss(btnBlendFgTertiaryHex);

  const auroraBloom =
    "radial-gradient(120% 140% at 18% 0%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0) 54%)";
  const btnAuroraGradPrimary = `${auroraBloom}, ${btnBlendGradPrimary}`;
  const btnAuroraGradSecondary = `${auroraBloom}, ${btnBlendGradSecondary}`;
  const btnAuroraGradTertiary = `${auroraBloom}, ${btnBlendGradTertiary}`;

  const softAlpha = isDark ? "0.2" : "0.14";
  const softAlphaEnd = isDark ? "0.24" : "0.18";
  const btnSoftGradPrimary = `linear-gradient(${angle}, hsl(var(--primary) / ${softAlpha}) 0%, hsl(var(--secondary) / ${softAlpha}) 50%, hsl(var(--tertiary) / ${softAlphaEnd}) 100%)`;
  const btnSoftGradSecondary = `linear-gradient(${angle}, hsl(var(--secondary) / ${softAlpha}) 0%, hsl(var(--tertiary) / ${softAlphaEnd}) 100%)`;
  const btnSoftGradTertiary = `linear-gradient(${angle}, hsl(var(--tertiary) / ${softAlpha}) 0%, hsl(var(--primary) / ${softAlphaEnd}) 100%)`;

  const glowAlpha1 =
    config.buttonGlow === "vivid"
      ? isDark
        ? "0.52"
        : "0.38"
      : config.buttonGlow === "soft"
      ? isDark
        ? "0.34"
        : "0.24"
      : "0";
  const glowAlpha2 =
    config.buttonGlow === "vivid"
      ? isDark
        ? "0.38"
        : "0.28"
      : config.buttonGlow === "soft"
      ? isDark
        ? "0.22"
        : "0.15"
      : "0";

  const makeRoleGlow = (v1: string, v2: string) =>
    config.buttonGlow === "none"
      ? "0 0 #0000"
      : `0 6px 22px -4px hsl(var(${v1}) / ${glowAlpha1}), 0 2px 10px -2px hsl(var(${v2}) / ${glowAlpha2})`;

  const btnGlowPrimary = makeRoleGlow(
    "--primary",
    config.colorCount >= 2 ? "--secondary" : "--primary"
  );
  const btnGlowSecondary = makeRoleGlow(
    "--secondary",
    config.colorCount === 3 ? "--tertiary" : "--secondary"
  );
  const btnGlowTertiary = makeRoleGlow("--tertiary", "--primary");
  const btnGlowDestructive =
    config.buttonGlow === "none"
      ? "0 0 #0000"
      : `0 6px 20px -4px rgba(239, 68, 68, ${glowAlpha1})`;

  return {
    mode,
    isDark,

    effectivePrimaryStep,
    effectivePrimaryInkMode,
    isDarkAchromaticPrimary,
    primaryActiveHex,
    primaryActiveHsl,
    primaryForegroundHex,
    primaryForegroundHsl,
    primaryContrastRatio,
    primaryHoverHsl,
    primaryHoverHex,
    primarySoftHsl,
    primarySoftHex,
    primaryInkHsl,

    effectiveSecondaryStep,
    secondaryActiveHex,
    secondaryActiveHsl,
    secondaryForegroundHex,
    secondaryForegroundHsl,
    secondaryContrastRatio,
    secondaryHoverHsl,
    secondarySoftHsl,
    secondaryInkHsl,

    effectiveTertiaryStep,
    tertiaryActiveHex,
    tertiaryActiveHsl,
    tertiaryForegroundHex,
    tertiaryForegroundHsl,
    tertiaryContrastRatio,
    tertiaryHoverHsl,
    tertiarySoftHsl,
    tertiaryInkHsl,

    backgroundHsl,
    backgroundHex,
    sidebarBgHsl,
    sidebarBgHex: hslCssToHex(sidebarBgHsl),
    foregroundHsl,
    foregroundHex: hslCssToHex(foregroundHsl),
    cardHsl,
    cardHex: hslCssToHex(cardHsl),
    cardForegroundHsl: foregroundHsl,
    cardForegroundHex: hslCssToHex(foregroundHsl),
    popoverHsl: cardHsl,
    popoverHex: hslCssToHex(cardHsl),
    popoverForegroundHsl: foregroundHsl,
    popoverForegroundHex: hslCssToHex(foregroundHsl),
    mutedHsl,
    mutedHex: hslCssToHex(mutedHsl),
    mutedForegroundHsl,
    mutedForegroundHex: hslCssToHex(mutedForegroundHsl),
    accentHsl,
    accentHex: hslCssToHex(accentHsl),
    accentForegroundHsl,
    accentForegroundHex: hslCssToHex(accentForegroundHsl),
    borderHsl,
    borderHex: hslCssToHex(borderHsl),
    inputHsl: borderHsl,
    inputHex: hslCssToHex(borderHsl),
    inputBg,
    inputsFilled,

    ringHsl,
    ringHex,
    destructiveHsl,
    destructiveHex,
    destructiveForegroundHsl,
    destructiveForegroundHex,
    successHsl,
    successForegroundHsl,
    warningHsl,
    warningForegroundHsl,

    colorUsage: activeColorUsage,
    expressiveCardTint,
    expressiveBorder,
    expressiveTabBg,
    expressiveTabFg,

    effectiveBorderMode,
    surfaceBorderPx,
    panelBorderPx,
    controlBorderPx,
    buttonBorderPx,
    badgeBorderPx,
    tableBorderPx,
    controlRadiusCss,
    buttonRadiusCss,
    boxRadiusCss,
    itemRadiusCss,
    cardRadiusCss,
    density,
    densityControlHeightPx,
    densityControlSmHeightPx,
    densityControlLgHeightPx,
    densityControlPx,
    densityControlFontPx,
    densityControlGapPx,
    scrollbarStyle,
    scrollbarSizeCss,

    shadows,

    glassSurfaceAlpha: gAlpha.surface,
    glassPopoverAlpha: gAlpha.popover,
    glassSidebarAlpha: gAlpha.sidebar,
    glassSaturation,
    glassRim,
    btnSpecularRim,
    btnTonalGradPrimary,
    btnTonalGradSecondary,
    btnTonalGradTertiary,
    btnTonalGradDestructive,
    btnBlendGradPrimary,
    btnBlendGradSecondary,
    btnBlendGradTertiary,
    btnBlendFgPrimaryHsl,
    btnBlendFgPrimaryHex,
    btnBlendFgSecondaryHsl,
    btnBlendFgSecondaryHex,
    btnBlendFgTertiaryHsl,
    btnBlendFgTertiaryHex,
    btnAuroraGradPrimary,
    btnAuroraGradSecondary,
    btnAuroraGradTertiary,
    btnSoftGradPrimary,
    btnSoftGradSecondary,
    btnSoftGradTertiary,
    btnGlowPrimary,
    btnGlowSecondary,
    btnGlowTertiary,
    btnGlowDestructive,

    fontDisplayCss: getCssFontFamilyValue(config.displayFont, "sans"),
    fontSansCss: getCssFontFamilyValue(config.bodyFont, "sans"),
    fontMonoCss: getCssFontFamilyValue(config.monoFont, "mono"),
  };
}

export function resolveDualModeTokens(
  config: DesignSystemConfig,
  scales: Pick<ComputedScales, "primary" | "secondary" | "tertiary" | "neutral">
): DualModeResolvedTokens {
  return {
    light: resolveModeTokens(config, scales, "light"),
    dark: resolveModeTokens(config, scales, "dark"),
  };
}

export function getRootDataAttributes(
  config: DesignSystemConfig,
  resolved: ResolvedModeTokens
): Record<string, string> {
  return {
    colorUsage: resolved.colorUsage,
    density: resolved.density,
    scrollbarStyle: resolved.scrollbarStyle,
    textCase: config.textCase ?? "natural",
    inputVariant: config.inputVariant ?? "outline-box",
    borderContrast: config.borderContrast ?? "balanced",
    borders: resolved.effectiveBorderMode,
    fillCards: String(config.fillCards !== false),
    fillInputs: String(resolved.inputsFilled),
    fillBadges: String(config.fillBadges !== false),
    fillTables: String(config.fillTables !== false),
    borderTables: String(resolved.tableBorderPx > 0),
    borderButtons: String(resolved.buttonBorderPx > 0),
    material: config.materialMode,
    materialCards: String(config.materialCards !== false),
    materialButtons: String(config.materialButtons !== false),
    materialPopovers: String(config.materialPopovers !== false),
    btnFill: config.buttonFillStyle,
    gradPrimary: String(config.gradientPrimary !== false),
    gradSecondary: String(config.gradientSecondary !== false),
    gradDestructive: String(config.gradientDestructive === true),
    gradBadges: String(config.gradientBadges === true),
    btnGlow: config.buttonGlow,
    specular: config.specularRim,
    ambient: config.ambientGlow,
  };
}
