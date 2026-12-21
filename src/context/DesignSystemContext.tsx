import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ALL_COLOR_SCALES,
  clampNeutralHex,
  deriveHarmonyHexes,
  generateScaleFromHex,
  getContrastRatio,
  hexToHslCss,
  hexToHslTuple,
  hslToHex,
  resolveAccessiblePair,
  resolveModePrimary,
  type ColorHarmonyMode,
  type ShadeEntry,
  type ShadeStep,
} from "@/lib/colorEngine";
import { ensureFontLoaded, getCssFontFamilyValue } from "@/lib/fontCatalog";
import {
  restoreOriginalEnglish,
  startAutoTranslateObserver,
  stopAutoTranslateObserver,
  translatePageToSpanish,
} from "@/lib/autoTranslate";
import { parseCssOrDesignMd, type ImportSummary } from "@/lib/cssImporter";
import type { IconCategoryKey } from "@/components/ds/LiveIcon";

export type ShadowSize = "xs" | "sm" | "md" | "lg" | "xl" | "inset" | "hard";
export type ShadowStrength = "soft" | "normal" | "medium" | "strong";
export type IconLibraryChoice =
  | "phosphor"
  | "lucide"
  | "heroicons"
  | "radix"
  | "material"
  | "carbon"
  | "remix"
  | "tabler"
  | "iconoir"
  | "ionicons"
  | "octicons"
  | "bootstrap";
export type IconVariantStyle = "outline" | "solid";
export type IconContainerStyle = "none" | "soft" | "tonal" | "circle" | "outline";
export type PrimaryInkMode = "dark" | "auto" | "light";
export type SurfaceStyle = "flat" | "outline" | "tonal";
export type BorderMode = "none" | "subtle" | "controls" | "surfaces" | "all";
export type ColorCount = 1 | 2 | 3;
export type MaterialMode = "matte" | "glass" | "liquid";
export type GlassOpacity = "dense" | "balanced" | "sheer";
export type ButtonFillStyle =
  | "solid"
  | "glossy"
  | "gradient-tonal"
  | "gradient-blend"
  | "ai-aurora"
  | "gradient-border"
  | "gradient-soft"
  | "glass";
export type ButtonGlow = "none" | "soft" | "vivid";
export type GradientAngle = "135deg" | "90deg" | "180deg" | "25deg";
export type SpecularRim = "off" | "subtle" | "crisp";
export type AmbientGlow = "none" | "subtle" | "aurora";
export type InputVariant = "outline-box" | "filled-underline" | "bevel";
export type BorderContrast = "hairline" | "balanced" | "high";
export type DensityMode = "compact" | "comfortable" | "spacious";
export type ScrollbarStyle = "minimal" | "thin" | "classic";
export type ColorUsage = "minimal" | "balanced" | "expressive";

/** Viewing mode chosen by the user (top-left dropdown in UID). "preset" follows the preset's own mode. */
export type ThemeMode = "preset" | "system" | "light" | "dark";
/** The design mode that belongs to the preset itself (right sidebar, exported in .uid). */
export type PresetMode = "system" | "light" | "dark";
export type AppLanguage = "en" | "es";
export type TextCaseMode = "natural" | "labels-upper" | "ui-upper" | "lowercase";

export interface DesignSystemConfig {
  systemName: string;
  presetId: string;
  mode: ThemeMode;
  presetMode: PresetMode;
  language: AppLanguage;
  direction: "ltr" | "rtl";

  // Color Roles & Harmony (1, 2, or 3 chromatic scales)
  colorCount: ColorCount;
  harmonyMode: ColorHarmonyMode;
  primaryScaleKey: string;
  primaryHex: string;
  primaryStepUsed: ShadeStep;
  primaryInkMode: PrimaryInkMode;
  adaptPrimaryStepInDark?: boolean;
  secondaryScaleKey: string;
  secondaryHex: string;
  secondaryStepUsed: ShadeStep;
  secondaryInkMode: PrimaryInkMode;
  tertiaryScaleKey: string;
  tertiaryHex: string;
  tertiaryStepUsed: ShadeStep;
  tertiaryInkMode: PrimaryInkMode;
  neutralScaleKey: string;
  neutralHex: string;
  neutralTone:
    | "oled"
    | "carbon"
    | "onyx"
    | "obsidian"
    | "charcoal"
    | "graphite"
    | "deep"
    | "balanced"
    | "elevated"
    | "soft"
    | "mist";
  accentHex: string;
  canvasPureWhite: boolean;
  surfaceLightnessOffset: number;
  colorUsage?: ColorUsage;

  // Typography
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  headingWeight: "300" | "400" | "500" | "600" | "700" | "800";
  headingTracking: "-0.04em" | "-0.03em" | "-0.02em" | "-0.01em" | "0em";
  baseFontSizePx: number;
  textCase?: TextCaseMode;

  // Borders & Surfaces
  borderMode: BorderMode;
  borderCards?: boolean;
  borderPanels?: boolean;
  borderControls?: boolean;
  borderButtons?: boolean;
  borderBadges?: boolean;
  borderTables?: boolean;
  controlRadiusPx: number;
  buttonRadiusPx?: number;
  cardRadiusPx: number;
  borderWidthPx: number;
  borderContrast?: BorderContrast;
  inputVariant?: InputVariant;
  density?: DensityMode;
  controlHeightPx?: number;
  scrollbarStyle?: ScrollbarStyle;
  surfaceStyle: SurfaceStyle;
  fillCards?: boolean;
  fillInputs?: boolean;
  fillBadges?: boolean;
  fillTables?: boolean;

  // Shadows
  hasShadow: boolean;
  shadowCards?: boolean;
  shadowControls?: boolean;
  shadowInputs?: boolean;
  shadowPopovers?: boolean;
  shadowSize: ShadowSize;
  shadowStrength: ShadowStrength;

  // Materials, Glass & Gradients
  materialMode: MaterialMode;
  materialCards?: boolean;
  materialButtons?: boolean;
  materialPopovers?: boolean;
  glassBlurPx: 8 | 14 | 22 | 32;
  glassOpacity: GlassOpacity;
  buttonFillStyle: ButtonFillStyle;
  gradientPrimary?: boolean;
  gradientSecondary?: boolean;
  gradientDestructive?: boolean;
  gradientBadges?: boolean;
  buttonGlow: ButtonGlow;
  gradientAngle: GradientAngle;
  specularRim: SpecularRim;
  ambientGlow: AmbientGlow;

  // Iconography
  iconLibrary: IconLibraryChoice;
  iconStyle: IconVariantStyle;
  iconStrokeWidth: number;
  phosphorWeight: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  iconSizePx: number;
  iconCategory: IconCategoryKey;
  iconContainerStyle: IconContainerStyle;
}

export interface DesignSystemPreset {
  id: string;
  name: string;
  group: string;
  config: Partial<DesignSystemConfig>;
}

export const DEFAULT_CONFIG: DesignSystemConfig = {
  presetMode: "light",
  systemName: "Des",
  presetId: "custom",
  mode: "preset",
  language: "en",
  direction: "ltr",

  colorCount: 2,
  harmonyMode: "manual",
  primaryScaleKey: "custom",
  primaryHex: "#5B5DF1",
  primaryStepUsed: "500",
  primaryInkMode: "light",
  adaptPrimaryStepInDark: false,
  secondaryScaleKey: "custom",
  secondaryHex: "#308266",
  secondaryStepUsed: "500",
  secondaryInkMode: "auto",
  tertiaryScaleKey: "custom",
  tertiaryHex: "#E9D272",
  tertiaryStepUsed: "300",
  tertiaryInkMode: "auto",
  neutralScaleKey: "custom",
  neutralHex: "#858585",
  neutralTone: "balanced",
  accentHex: "#A9ADE2",
  canvasPureWhite: true,
  surfaceLightnessOffset: 0,
  colorUsage: "balanced",

  displayFont: "Sora",
  bodyFont: "Archivo",
  monoFont: "JetBrains Mono",
  headingWeight: "300",
  headingTracking: "-0.02em",
  baseFontSizePx: 16,

  borderMode: "none",
  controlRadiusPx: 8,
  cardRadiusPx: 16,
  borderWidthPx: 0,
  borderContrast: "balanced",
  inputVariant: "outline-box",
  density: "comfortable",
  scrollbarStyle: "minimal",
  textCase: "natural",
  surfaceStyle: "flat",

  hasShadow: false,
  shadowSize: "sm",
  shadowStrength: "soft",

  materialMode: "matte",
  glassBlurPx: 14,
  glassOpacity: "balanced",
  buttonFillStyle: "solid",
  gradientPrimary: true,
  gradientSecondary: true,
  gradientDestructive: false,
  gradientBadges: false,
  buttonGlow: "none",
  gradientAngle: "135deg",
  specularRim: "off",
  ambientGlow: "none",

  iconLibrary: "lucide",
  iconStyle: "outline",
  iconStrokeWidth: 1.75,
  phosphorWeight: "regular",
  iconSizePx: 16,
  iconCategory: "all",
  iconContainerStyle: "soft",
};

const toPresetMode = (m: ThemeMode | undefined): PresetMode =>
  m === "dark" || m === "light" || m === "system" ? m : "light";

function resolvePrimaryStepForMode(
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

export const DESIGN_PRESETS: DesignSystemPreset[] = [
  {
    id: "uid",
    name: "Des",
    group: "Studio",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#171717",
      primaryStepUsed: "900",
      primaryInkMode: "auto",
      neutralScaleKey: "custom",
      neutralHex: "#737373",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      controlRadiusPx: 8,
      cardRadiusPx: 12,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      materialMode: "matte",
      iconLibrary: "lucide",
      iconSizePx: 15,
      iconContainerStyle: "soft",
    },
  },
  // === AI COMPANIES ===
  {
    id: "anthropic",
    name: "Anthropic",
    group: "AI",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#D97757",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: true,
      secondaryScaleKey: "custom",
      secondaryHex: "#D4A27F",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Newsreader",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 16,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderContrast: "hairline",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 14,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: false,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      iconLibrary: "lucide",
      phosphorWeight: "regular",
      iconSizePx: 16,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "lovable",
    name: "Lovable",
    group: "AI",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1E52F1",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: true,
      secondaryScaleKey: "custom",
      secondaryHex: "#F43F8E",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#FE7B02",
      tertiaryStepUsed: "500",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#8C877B",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.03em",
      baseFontSizePx: 15,
      density: "comfortable",
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderContrast: "hairline",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      materialMode: "matte",
      buttonFillStyle: "gradient-blend",
      buttonGlow: "soft",
      gradientAngle: "135deg",
      specularRim: "off",
      ambientGlow: "subtle",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.75,
      iconSizePx: 16,
      iconContainerStyle: "soft",
    },
  },
  // === TECH & DESIGN SYSTEMS ===
  {
    id: "ibm-carbon",
    name: "IBM Carbon",
    group: "Enterprise",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#0F62FE",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#8A3FFC",
      secondaryStepUsed: "600",
      secondaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#6F6F6F",
      neutralTone: "balanced",
      canvasPureWhite: true,
      displayFont: "IBM Plex Sans",
      bodyFont: "IBM Plex Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 14,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      borderContrast: "balanced",
      inputVariant: "filled-underline",
      density: "compact",
      textCase: "labels-upper",
      controlRadiusPx: 0,
      cardRadiusPx: 0,
      borderWidthPx: 1,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      iconLibrary: "carbon",
      iconSizePx: 16,
      iconContainerStyle: "none",
    },
  },
  {
    id: "linear",
    name: "Linear",
    group: "Developer",
    config: {
      mode: "dark",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#5E6AD2",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#8B5CF6",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#6B6F76",
      neutralTone: "obsidian",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "500",
      headingTracking: "-0.03em",
      baseFontSizePx: 14,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "hairline",
      density: "compact",
      controlRadiusPx: 6,
      cardRadiusPx: 10,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: false,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "normal",
      buttonFillStyle: "glossy",
      specularRim: "subtle",
      iconLibrary: "lucide",
      iconSizePx: 14,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "material-3",
    name: "Material 3",
    group: "System",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#6750A4",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: true,
      secondaryScaleKey: "custom",
      secondaryHex: "#625B71",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#7D5260",
      tertiaryStepUsed: "500",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#79747E",
      neutralTone: "elevated",
      canvasPureWhite: false,
      displayFont: "Roboto",
      bodyFont: "Roboto",
      monoFont: "Roboto Mono",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 16,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: true,
      borderBadges: false,
      borderTables: false,
      borderContrast: "balanced",
      inputVariant: "filled-underline",
      density: "spacious",
      controlRadiusPx: 4,
      buttonRadiusPx: 9999,
      cardRadiusPx: 20,
      borderWidthPx: 1,
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      iconLibrary: "material",
      iconStyle: "outline",
      iconSizePx: 18,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "apple-os",
    name: "Apple OS",
    group: "System",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#007AFF",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#8E8E93",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Apple SF Pro",
      bodyFont: "Apple SF Pro",
      monoFont: "System Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      borderMode: "subtle",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderContrast: "hairline",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 14,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: false,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "soft",
      materialMode: "glass",
      materialCards: false,
      materialButtons: false,
      materialPopovers: true,
      glassBlurPx: 22,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      specularRim: "subtle",
      ambientGlow: "none",
      iconLibrary: "ionicons",
      iconSizePx: 16,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "microsoft-fluent",
    name: "Microsoft Fluent",
    group: "System",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#0078D4",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: true,
      secondaryScaleKey: "custom",
      secondaryHex: "#00B7C3",
      secondaryStepUsed: "600",
      secondaryInkMode: "auto",
      neutralScaleKey: "custom",
      neutralHex: "#8A8886",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Segoe UI",
      bodyFont: "Segoe UI",
      monoFont: "Cascadia Code",
      headingWeight: "600",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      textCase: "labels-upper",
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      controlRadiusPx: 4,
      cardRadiusPx: 8,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      materialMode: "glass",
      materialCards: false,
      materialButtons: false,
      materialPopovers: true,
      glassBlurPx: 22,
      glassOpacity: "dense",
      specularRim: "subtle",
      iconLibrary: "remix",
      iconSizePx: 16,
      iconContainerStyle: "none",
    },
  },
  {
    id: "stripe",
    name: "Stripe",
    group: "Fintech",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#635BFF",
      primaryStepUsed: "400",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#00D4B6",
      secondaryStepUsed: "600",
      secondaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#697386",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      controlRadiusPx: 6,
      cardRadiusPx: 10,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: true,
      shadowPopovers: true,
      shadowSize: "xs",
      shadowStrength: "normal",
      iconLibrary: "heroicons",
      iconSizePx: 15,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "notion",
    name: "Notion",
    group: "Productivity",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#2383E2",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#787774",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      controlRadiusPx: 6,
      cardRadiusPx: 8,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      hasShadow: true,
      shadowCards: false,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "normal",
      iconLibrary: "lucide",
      iconSizePx: 15,
      iconContainerStyle: "none",
    },
  },
  {
    id: "figma",
    name: "Figma",
    group: "Design",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#0D99FF",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#9747FF",
      secondaryStepUsed: "400",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#14AE5C",
      tertiaryStepUsed: "600",
      tertiaryInkMode: "auto",
      neutralScaleKey: "custom",
      neutralHex: "#757575",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      textCase: "labels-upper",
      borderMode: "all",
      borderCards: true,
      borderControls: false,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      borderContrast: "hairline",
      density: "compact",
      controlRadiusPx: 6,
      cardRadiusPx: 10,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: false,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "normal",
      iconLibrary: "radix",
      iconSizePx: 15,
      iconContainerStyle: "none",
    },
  },
  {
    id: "spotify",
    name: "Spotify",
    group: "Brand",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1DB954",
      primaryStepUsed: "500",
      primaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#727272",
      neutralTone: "onyx",
      displayFont: "Plus Jakarta Sans",
      bodyFont: "DM Sans",
      monoFont: "JetBrains Mono",
      headingWeight: "700",
      headingTracking: "-0.03em",
      baseFontSizePx: 15,
      borderMode: "none",
      borderCards: false,
      borderControls: false,
      borderButtons: false,
      borderBadges: false,
      borderTables: false,
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 8,
      borderWidthPx: 0,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: false,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "lg",
      shadowStrength: "strong",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "airbnb",
    name: "Airbnb",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FF385C",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#717171",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Figtree",
      bodyFont: "Figtree",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "balanced",
      density: "spacious",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconContainerStyle: "none",
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#E1306C",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#F77737",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#FCAF45",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#737373",
      neutralTone: "oled",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      borderMode: "subtle",
      borderCards: true,
      borderControls: false,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      controlRadiusPx: 10,
      cardRadiusPx: 16,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      buttonFillStyle: "gradient-blend",
      buttonGlow: "none",
      gradientAngle: "135deg",
      iconLibrary: "lucide",
      phosphorWeight: "regular",
      iconSizePx: 17,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "framer",
    name: "Framer",
    group: "Design",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#0055FF",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#0099FF",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#8855FF",
      tertiaryStepUsed: "500",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#737373",
      neutralTone: "carbon",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.03em",
      baseFontSizePx: 15,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderContrast: "hairline",
      controlRadiusPx: 10,
      cardRadiusPx: 16,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "normal",
      materialMode: "glass",
      materialCards: false,
      materialButtons: false,
      materialPopovers: true,
      glassBlurPx: 14,
      glassOpacity: "dense",
      buttonFillStyle: "glossy",
      buttonGlow: "soft",
      gradientAngle: "135deg",
      specularRim: "subtle",
      iconLibrary: "lucide",
      iconSizePx: 15,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "nothing",
    name: "Nothing",
    group: "Minimal",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#D71921",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#737373",
      neutralTone: "oled",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "DotGothic16",
      bodyFont: "Inter",
      monoFont: "Space Mono",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 14,
      textCase: "labels-upper",
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 20,
      borderWidthPx: 1,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      iconLibrary: "tabler",
      iconSizePx: 16,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "industrial",
    name: "Industrial",
    group: "Developer",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FF540A",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: false,
      neutralScaleKey: "custom",
      neutralHex: "#737373",
      neutralTone: "graphite",
      canvasPureWhite: false,
      surfaceLightnessOffset: 2,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.03em",
      baseFontSizePx: 14,
      density: "compact",
      textCase: "labels-upper",
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 12,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      materialMode: "matte",
      buttonFillStyle: "solid",
      buttonGlow: "soft",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "carbon",
      iconSizePx: 15,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "wikipedia",
    name: "Wikipedia",
    group: "Knowledge",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#2C58AF",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#7E858B",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Source Serif 4",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "flat",
      fillCards: false,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 2,
      buttonRadiusPx: 2,
      cardRadiusPx: 2,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 14,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 15,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "visionos",
    name: "visionOS",
    group: "Glass",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#0A84FF",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#8E8E93",
      neutralTone: "graphite",
      displayFont: "Apple SF Pro",
      bodyFont: "Apple SF Pro",
      monoFont: "System Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 16,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderContrast: "hairline",
      density: "spacious",
      controlHeightPx: 40,
      controlRadiusPx: 9999,
      cardRadiusPx: 28,
      borderWidthPx: 0.5,
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: false,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "lg",
      shadowStrength: "normal",
      materialMode: "glass",
      materialCards: true,
      materialButtons: true,
      materialPopovers: true,
      glassBlurPx: 32,
      glassOpacity: "balanced",
      buttonFillStyle: "glass",
      specularRim: "crisp",
      ambientGlow: "none",
      iconLibrary: "ionicons",
      iconSizePx: 17,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "macos-aqua",
    name: "Mac OS 2001",
    group: "Retro",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1E7CF5",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#9EA4AE",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: -2,
      displayFont: "Apple SF Pro",
      bodyFont: "Apple SF Pro",
      monoFont: "System Mono",
      headingWeight: "600",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      textCase: "labels-upper",
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "balanced",
      inputVariant: "bevel",
      density: "compact",
      controlRadiusPx: 4,
      buttonRadiusPx: 9999,
      cardRadiusPx: 12,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "normal",
      materialMode: "glass",
      materialCards: false,
      materialButtons: false,
      materialPopovers: true,
      glassBlurPx: 14,
      glassOpacity: "dense",
      buttonFillStyle: "glossy",
      buttonGlow: "soft",
      specularRim: "crisp",
      ambientGlow: "none",
      iconLibrary: "ionicons",
      iconSizePx: 16,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "windows-98",
    name: "Windows 98",
    group: "Retro",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#000080",
      primaryStepUsed: "800",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#008080",
      secondaryStepUsed: "800",
      secondaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#C0C0C0",
      neutralTone: "elevated",
      canvasPureWhite: false,
      surfaceLightnessOffset: -4,
      displayFont: "Tahoma",
      bodyFont: "Tahoma",
      monoFont: "Courier Prime",
      headingWeight: "700",
      headingTracking: "0em",
      baseFontSizePx: 14,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "high",
      inputVariant: "bevel",
      density: "compact",
      controlHeightPx: 28,
      controlRadiusPx: 0,
      cardRadiusPx: 0,
      borderWidthPx: 2,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "hard",
      shadowStrength: "strong",
      materialMode: "matte",
      iconLibrary: "carbon",
      iconSizePx: 16,
      iconContainerStyle: "none",
    },
  },
  {
    id: "nokia-2000",
    name: "Nokia 2000",
    group: "Retro",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#3D6B1E",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#7FA650",
      neutralTone: "mist",
      canvasPureWhite: false,
      surfaceLightnessOffset: -4,
      displayFont: "Share Tech Mono",
      bodyFont: "Share Tech Mono",
      monoFont: "Share Tech Mono",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 14,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      textCase: "ui-upper",
      controlRadiusPx: 0,
      cardRadiusPx: 0,
      borderWidthPx: 2,
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: false,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "hard",
      shadowStrength: "medium",
      materialMode: "matte",
      iconLibrary: "carbon",
      iconSizePx: 16,
      iconContainerStyle: "none",
    },
  },
  {
    id: "metal-gear",
    name: "Metal Gear Solid",
    group: "Retro",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#3CE69A",
      primaryStepUsed: "400",
      primaryInkMode: "dark",
      adaptPrimaryStepInDark: false,
      secondaryScaleKey: "custom",
      secondaryHex: "#22D3EE",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#F59E0B",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#1E6B55",
      neutralTone: "soft",
      canvasPureWhite: false,
      surfaceLightnessOffset: -2,
      displayFont: "Barlow Condensed",
      bodyFont: "Barlow",
      monoFont: "Share Tech Mono",
      headingWeight: "600",
      headingTracking: "0em",
      baseFontSizePx: 15,
      density: "compact",
      textCase: "ui-upper",
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "high",
      inputVariant: "outline-box",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      borderWidthPx: 1,
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      materialMode: "matte",
      buttonFillStyle: "solid",
      buttonGlow: "vivid",
      specularRim: "off",
      ambientGlow: "subtle",
      iconLibrary: "carbon",
      iconSizePx: 15,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "windows-vista",
    name: "Windows Vista · 2007",
    group: "Retro",
    config: {
      mode: "dark",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1D8FE1",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#2E9E5B",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#64748B",
      neutralTone: "graphite",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Segoe UI",
      bodyFont: "Segoe UI",
      monoFont: "System Mono",
      headingWeight: "400",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      density: "comfortable",
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      controlRadiusPx: 4,
      buttonRadiusPx: 4,
      cardRadiusPx: 8,
      borderWidthPx: 1,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: true,
      shadowCards: true,
      shadowControls: true,
      shadowInputs: false,
      shadowPopovers: true,
      shadowSize: "md",
      shadowStrength: "medium",
      materialMode: "glass",
      materialCards: true,
      materialButtons: true,
      materialPopovers: true,
      glassBlurPx: 22,
      glassOpacity: "balanced",
      buttonFillStyle: "glossy",
      buttonGlow: "soft",
      specularRim: "crisp",
      ambientGlow: "subtle",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "ecommerce",
    name: "Ecommerce",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#441D24",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#F4F88C",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#D2C7B2",
      tertiaryStepUsed: "300",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#8C7F7D",
      neutralTone: "balanced",
      colorUsage: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "IBM Plex Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 16,
      textCase: "natural",
      density: "spacious",
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 12,
      borderWidthPx: 0.5,
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      gradientAngle: "135deg",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "artificial-intelligence",
    name: "Artificial Intelligence",
    group: "AI",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#3B82F6",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#C4B5FD",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#F97316",
      tertiaryStepUsed: "500",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "oled",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 16,
      buttonRadiusPx: 9999,
      cardRadiusPx: 24,
      hasShadow: true,
      shadowSize: "md",
      shadowStrength: "normal",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "gradient-blend",
      gradientPrimary: true,
      gradientSecondary: false,
      gradientDestructive: false,
      gradientBadges: false,
      buttonGlow: "soft",
      specularRim: "off",
      ambientGlow: "aurora",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "crypto-meme",
    name: "Crypto",
    group: "Web3",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FF4D94",
      primaryStepUsed: "400",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#3ED6B5",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#CBE5FF",
      tertiaryStepUsed: "300",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "obsidian",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Space Grotesk",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1.5,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 9999,
      buttonRadiusPx: 9999,
      cardRadiusPx: 24,
      hasShadow: true,
      shadowSize: "lg",
      shadowStrength: "medium",
      materialMode: "glass",
      glassBlurPx: 22,
      glassOpacity: "dense",
      buttonFillStyle: "gradient-blend",
      gradientPrimary: true,
      gradientSecondary: true,
      gradientDestructive: false,
      gradientBadges: true,
      buttonGlow: "soft",
      specularRim: "subtle",
      ambientGlow: "subtle",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "neobank",
    name: "Neobank",
    group: "Fintech",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#E85D2A",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#7A3422",
      secondaryStepUsed: "800",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#F3B69D",
      tertiaryStepUsed: "300",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Playfair Display",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: false,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 44,
      scrollbarStyle: "minimal",
      controlRadiusPx: 8,
      buttonRadiusPx: 10,
      cardRadiusPx: 16,
      hasShadow: true,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "gradient-blend",
      gradientPrimary: true,
      gradientSecondary: false,
      gradientDestructive: false,
      gradientBadges: false,
      buttonGlow: "soft",
      specularRim: "off",
      ambientGlow: "aurora",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "ai-agent",
    name: "AI Agent",
    group: "AI",
    config: {
      mode: "dark",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#7473D9",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#A1C6EA",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryHex: "#2C2D32",
      tertiaryStepUsed: "600",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "obsidian",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Apple SF Pro",
      bodyFont: "Apple SF Pro",
      monoFont: "Space Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "subtle",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 9999,
      buttonRadiusPx: 9999,
      cardRadiusPx: 24,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "glass",
      glassBlurPx: 14,
      glassOpacity: "dense",
      buttonFillStyle: "ai-aurora",
      gradientPrimary: true,
      gradientSecondary: false,
      gradientDestructive: false,
      gradientBadges: true,
      buttonGlow: "vivid",
      specularRim: "subtle",
      ambientGlow: "aurora",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "elenaring",
    name: "Elenaring",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#F385FF",
      primaryStepUsed: "300",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#C885FF",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#171717",
      tertiaryStepUsed: "900",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "soft",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.01em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1.5,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 10,
      cardRadiusPx: 16,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "gradient-tonal",
      buttonGlow: "none",
      gradientAngle: "90deg",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "editorial-blog",
    name: "Editorial Blog",
    group: "Editorial",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#141413",
      primaryStepUsed: "950",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#FA7B35",
      secondaryStepUsed: "500",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#DFEC4A",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Newsreader",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "subtle",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 9999,
      buttonRadiusPx: 9999,
      cardRadiusPx: 0,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "bauhaus",
    name: "Bauhaus",
    group: "Minimal",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FBD659",
      primaryStepUsed: "400",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#262624",
      secondaryStepUsed: "900",
      secondaryInkMode: "light",
      tertiaryHex: "#F4F3F0",
      tertiaryStepUsed: "300",
      neutralScaleKey: "custom",
      neutralHex: "#7A7872",
      neutralTone: "balanced",
      colorUsage: "minimal",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      displayFont: "Jost",
      bodyFont: "DM Sans",
      monoFont: "Space Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: false,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 44,
      scrollbarStyle: "minimal",
      controlRadiusPx: 9999,
      buttonRadiusPx: 9999,
      cardRadiusPx: 12,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "none",
    },
  },
  {
    id: "document",
    name: "Document",
    group: "Minimal",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#141414",
      primaryStepUsed: "950",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#141414",
      secondaryStepUsed: "900",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#71717A",
      tertiaryStepUsed: "500",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "soft",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Space Grotesk",
      bodyFont: "Space Grotesk",
      monoFont: "JetBrains Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: false,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1.5,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 8,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "pixel-mono",
    name: "Pixel Mono",
    group: "Retro",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#F5F5F5",
      primaryStepUsed: "50",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#A3A3A3",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#404040",
      tertiaryStepUsed: "600",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "oled",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Silkscreen",
      bodyFont: "Space Mono",
      monoFont: "Press Start 2P",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 14,
      textCase: "ui-upper",
      surfaceStyle: "outline",
      fillCards: false,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 2,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      scrollbarStyle: "minimal",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      hasShadow: false,
      shadowSize: "hard",
      shadowStrength: "strong",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 2.25,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "teenage-engineering",
    name: "Teenage Engineering",
    group: "Design",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#2444E5",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#D53815",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#E9A620",
      tertiaryStepUsed: "500",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "oled",
      colorUsage: "expressive",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "Share Tech Mono",
      headingWeight: "300",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: false,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1.5,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      scrollbarStyle: "minimal",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "cozy-game",
    name: "Cozy Game",
    group: "Retro",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#523522",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#BDBA45",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#FFD23F",
      tertiaryStepUsed: "400",
      neutralScaleKey: "custom",
      neutralHex: "#7A6A58",
      neutralTone: "elevated",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Fredoka",
      bodyFont: "Fredoka",
      monoFont: "Space Mono",
      headingWeight: "600",
      headingTracking: "0em",
      baseFontSizePx: 15,
      textCase: "ui-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 2,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 16,
      buttonRadiusPx: 9999,
      cardRadiusPx: 24,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "circle",
    },
  },
  {
    id: "ms-dos",
    name: "MS-DOS",
    group: "Retro",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#CCCCCC",
      primaryStepUsed: "100",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#888888",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#444444",
      tertiaryStepUsed: "600",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "oled",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "VT323",
      bodyFont: "IBM Plex Mono",
      monoFont: "VT323",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 16,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: false,
      fillInputs: false,
      fillBadges: true,
      fillTables: false,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1.5,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      controlHeightPx: 28,
      scrollbarStyle: "classic",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "carbon",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "geos-86",
    name: "GEOS '86",
    group: "Retro",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#141414",
      primaryStepUsed: "950",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#4B3EE0",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#8A6D2F",
      tertiaryStepUsed: "500",
      neutralScaleKey: "custom",
      neutralHex: "#6E7A66",
      neutralTone: "elevated",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Silkscreen",
      bodyFont: "IBM Plex Mono",
      monoFont: "VT323",
      headingWeight: "400",
      headingTracking: "0em",
      baseFontSizePx: 14,
      textCase: "natural",
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 2,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      controlHeightPx: 28,
      scrollbarStyle: "classic",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      hasShadow: true,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "carbon",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "obsidian",
    name: "Obsidian",
    group: "Minimal",
    config: {
      mode: "dark",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#244989",
      primaryStepUsed: "700",
      primaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "oled",
      colorUsage: "minimal",
      canvasPureWhite: false,
      surfaceLightnessOffset: 0,
      displayFont: "Google Sans",
      bodyFont: "Inter",
      monoFont: "Noto Mono",
      headingWeight: "500",
      headingTracking: "-0.03em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "subtle",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: false,
      borderWidthPx: 0.5,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 12,
      cardRadiusPx: 16,
      hasShadow: false,
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "gradient-tonal",
      gradientPrimary: true,
      gradientSecondary: true,
      gradientDestructive: false,
      gradientBadges: false,
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "sentry",
    name: "Sentry",
    group: "Developer",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#6C5FC7",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#9E8CFC",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#F5B841",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#6E637A",
      neutralTone: "obsidian",
      canvasPureWhite: false,
      surfaceLightnessOffset: 2,
      colorUsage: "balanced",
      displayFont: "Rubik",
      bodyFont: "Rubik",
      monoFont: "JetBrains Mono",
      headingWeight: "500",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "compact",
      scrollbarStyle: "minimal",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 8,
      hasShadow: false,
      materialMode: "matte",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 14,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "shadcn",
    name: "shadcn/ui",
    group: "Developer",
    config: {
      mode: "light",
      colorCount: 1,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#18181B",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      adaptPrimaryStepInDark: true,
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "balanced",
      canvasPureWhite: true,
      surfaceLightnessOffset: 0,
      colorUsage: "minimal",
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 8,
      hasShadow: true,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "none",
    },
  },
  {
    id: "k-beauty",
    name: "K-Beauty",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#18181B",
      primaryStepUsed: "950",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#7D5A4F",
      secondaryStepUsed: "600",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#5E6B5C",
      tertiaryStepUsed: "600",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      colorUsage: "minimal",
      canvasPureWhite: false,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "DM Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "500",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 4,
      buttonRadiusPx: 4,
      cardRadiusPx: 0,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.5,
      iconContainerStyle: "none",
    },
  },
  {
    id: "highlighter",
    name: "Newsprint",
    group: "Knowledge",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FFFF66",
      primaryStepUsed: "300",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#62692B",
      secondaryStepUsed: "600",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#111111",
      tertiaryStepUsed: "950",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "balanced",
      colorUsage: "minimal",
      canvasPureWhite: true,
      displayFont: "Playfair Display",
      bodyFont: "IBM Plex Mono",
      monoFont: "IBM Plex Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "ui-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "spacious",
      controlHeightPx: 40,
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 12,
      cardRadiusPx: 16,
      hasShadow: true,
      shadowSize: "hard",
      shadowStrength: "strong",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "architecture",
    name: "Architecture",
    group: "Architecture",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#292524",
      primaryStepUsed: "800",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#D2C4B2",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#9B6241",
      tertiaryStepUsed: "600",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#8B857E",
      neutralTone: "balanced",
      colorUsage: "balanced",
      canvasPureWhite: false,
      displayFont: "Newsreader",
      bodyFont: "DM Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 16,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: false,
      borderMode: "surfaces",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 6,
      buttonRadiusPx: 6,
      cardRadiusPx: 8,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "none",
    },
  },
  {
    id: "fresh-food",
    name: "Fresh Food",
    group: "Food",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#164A36",
      primaryStepUsed: "800",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#D9F99D",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#E07A5F",
      tertiaryStepUsed: "500",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      colorUsage: "balanced",
      canvasPureWhite: false,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "DM Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "600",
      headingTracking: "-0.03em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "surfaces",
      borderCards: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "comfortable",
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 16,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.75,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "wellness",
    name: "Wellness",
    group: "Wellness",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#9BB5CE",
      primaryStepUsed: "400",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#F3F4F6",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#1F2937",
      tertiaryStepUsed: "900",
      neutralScaleKey: "custom",
      neutralHex: "#64748B",
      neutralTone: "balanced",
      colorUsage: "minimal",
      canvasPureWhite: true,
      displayFont: "Newsreader",
      bodyFont: "DM Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: false,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 12,
      buttonRadiusPx: 9999,
      cardRadiusPx: 0,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.25,
      iconContainerStyle: "none",
    },
  },
  {
    id: "biotech",
    name: "Biotech",
    group: "Biotech",
    config: {
      mode: "dark",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#203D41",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#E4EE96",
      secondaryStepUsed: "300",
      secondaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "balanced",
      colorUsage: "balanced",
      canvasPureWhite: true,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "DM Sans",
      monoFont: "IBM Plex Mono",
      headingWeight: "500",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "labels-upper",
      surfaceStyle: "tonal",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderPanels: false,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: false,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "comfortable",
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 12,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.5,
      iconContainerStyle: "outline",
    },
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    group: "Developer",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#F38020",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#FAAD3F",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#E11D48",
      tertiaryStepUsed: "500",
      neutralScaleKey: "custom",
      neutralHex: "#71717A",
      neutralTone: "obsidian",
      colorUsage: "minimal",
      canvasPureWhite: false,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "600",
      headingTracking: "-0.03em",
      baseFontSizePx: 16,
      textCase: "labels-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "surfaces",
      borderCards: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 8,
      buttonRadiusPx: 9999,
      cardRadiusPx: 12,
      hasShadow: false,
      shadowSize: "sm",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.5,
      iconContainerStyle: "none",
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    group: "Messaging",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#25D366",
      primaryStepUsed: "500",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#111B21",
      secondaryStepUsed: "900",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#128C7E",
      tertiaryStepUsed: "600",
      neutralScaleKey: "custom",
      neutralHex: "#7A746E",
      neutralTone: "elevated",
      colorUsage: "minimal",
      canvasPureWhite: false,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "IBM Plex Mono",
      headingWeight: "500",
      headingTracking: "-0.03em",
      baseFontSizePx: 16,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderControls: true,
      borderButtons: true,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 12,
      buttonRadiusPx: 9999,
      cardRadiusPx: 24,
      hasShadow: true,
      shadowSize: "sm",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "dense",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "wise",
    name: "Wise",
    group: "Fintech",
    config: {
      mode: "light",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#9FE870",
      primaryStepUsed: "400",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#163300",
      secondaryStepUsed: "900",
      secondaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#6A7368",
      neutralTone: "balanced",
      colorUsage: "balanced",
      canvasPureWhite: true,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "IBM Plex Mono",
      headingWeight: "800",
      headingTracking: "-0.04em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "controls",
      borderCards: false,
      borderPanels: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: false,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "spacious",
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
      buttonRadiusPx: 9999,
      cardRadiusPx: 16,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 2,
      iconContainerStyle: "soft",
    },
  },
  {
    id: "adobe",
    name: "Adobe",
    group: "Design",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#EB1000",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#1473E6",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#2C2C2C",
      tertiaryStepUsed: "800",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#747474",
      neutralTone: "charcoal",
      colorUsage: "minimal",
      canvasPureWhite: true,
      displayFont: "Inter",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "700",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderPanels: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "comfortable",
      scrollbarStyle: "thin",
      controlRadiusPx: 6,
      buttonRadiusPx: 9999,
      cardRadiusPx: 12,
      hasShadow: true,
      shadowSize: "sm",
      shadowStrength: "normal",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "ableton",
    name: "Ableton",
    group: "Audio",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#FF764D",
      primaryStepUsed: "500",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#00D2D3",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#FFE126",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#7A7A7A",
      neutralTone: "graphite",
      colorUsage: "balanced",
      canvasPureWhite: false,
      displayFont: "Space Grotesk",
      bodyFont: "Inter",
      monoFont: "IBM Plex Mono",
      headingWeight: "600",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      textCase: "labels-upper",
      surfaceStyle: "flat",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderPanels: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "high",
      inputVariant: "outline-box",
      density: "compact",
      controlHeightPx: 32,
      scrollbarStyle: "minimal",
      controlRadiusPx: 2,
      buttonRadiusPx: 2,
      cardRadiusPx: 2,
      hasShadow: false,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 14,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "google",
    name: "Google",
    group: "Brand",
    config: {
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1A73E8",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#1E8E3E",
      secondaryStepUsed: "600",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#F9AB00",
      tertiaryStepUsed: "400",
      tertiaryInkMode: "dark",
      neutralScaleKey: "custom",
      neutralHex: "#5F6368",
      neutralTone: "balanced",
      colorUsage: "balanced",
      canvasPureWhite: true,
      displayFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      headingWeight: "500",
      headingTracking: "-0.02em",
      baseFontSizePx: 15,
      textCase: "natural",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderPanels: true,
      borderControls: true,
      borderButtons: false,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 1,
      borderContrast: "balanced",
      inputVariant: "outline-box",
      density: "comfortable",
      scrollbarStyle: "minimal",
      controlRadiusPx: 12,
      buttonRadiusPx: 9999,
      cardRadiusPx: 16,
      hasShadow: true,
      shadowSize: "xs",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "material",
      iconStyle: "outline",
      iconSizePx: 16,
      iconStrokeWidth: 1.75,
      iconContainerStyle: "none",
    },
  },
  {
    id: "winamp",
    name: "Winamp",
    group: "Retro",
    config: {
      mode: "dark",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#22FF33",
      primaryStepUsed: "500",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#E89B24",
      secondaryStepUsed: "500",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#1E3AE6",
      tertiaryStepUsed: "600",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#5A607A",
      neutralTone: "graphite",
      colorUsage: "balanced",
      canvasPureWhite: false,
      displayFont: "Silkscreen",
      bodyFont: "IBM Plex Mono",
      monoFont: "IBM Plex Mono",
      headingWeight: "400",
      headingTracking: "-0.02em",
      baseFontSizePx: 14,
      textCase: "ui-upper",
      surfaceStyle: "outline",
      fillCards: true,
      fillInputs: true,
      fillBadges: true,
      fillTables: true,
      borderMode: "all",
      borderCards: true,
      borderPanels: true,
      borderControls: true,
      borderButtons: true,
      borderBadges: true,
      borderTables: true,
      borderWidthPx: 2,
      borderContrast: "high",
      inputVariant: "bevel",
      density: "compact",
      controlHeightPx: 32,
      scrollbarStyle: "classic",
      controlRadiusPx: 0,
      buttonRadiusPx: 0,
      cardRadiusPx: 0,
      hasShadow: true,
      shadowSize: "inset",
      shadowStrength: "strong",
      materialMode: "matte",
      glassBlurPx: 8,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconSizePx: 14,
      iconStrokeWidth: 2,
      iconContainerStyle: "none",
    },
  },
];

export interface ComputedScales {
  primary: ShadeEntry[
];
  secondary: ShadeEntry[
];
  tertiary: ShadeEntry[
];
  neutral: ShadeEntry[
];
  accent: ShadeEntry[
];
  primaryActiveHex: string;
  primaryForegroundHex: string;
  primaryContrastRatio: number;
  secondaryActiveHex: string;
  secondaryForegroundHex: string;
  secondaryContrastRatio: number;
  tertiaryActiveHex: string;
  tertiaryForegroundHex: string;
  tertiaryContrastRatio: number;
}

interface DesignSystemContextValue {
  config: DesignSystemConfig;
  resolvedMode: "light" | "dark";
  scales: ComputedScales;
  isSpanish: boolean;
  translating: boolean;
  enableSpanishAutoTranslate: () => Promise<void>;
  restoreEnglish: () => void;
  updateConfig: (partial: Partial<DesignSystemConfig>) => void;
  applyPreset: (presetId: string) => void;
  importPresetJson: (raw: string) => {
    ok: boolean;
    name?: string;
    summary?: ImportSummary;
    warnings?: string[];
    error?: string;
  };
  revolveColors: () => void;
  resetConfig: () => void;
}

const STORAGE_KEY = "des_studio_system_v8";

const DesignSystemContext = createContext<DesignSystemContextValue | null>(null);

export interface ElevationScaleTokens {
  input: string;
  control: string;
  card: string;
  raised: string;
  elevated: string;
  floating: string;
  modal: string;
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

  // Calibrated intensity multipliers (Subtle / Balanced / Pronounced / High Contrast)
  const keyBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.2, normal: 0.34, medium: 0.48, strong: 0.64 }
    : { soft: 0.03, normal: 0.06, medium: 0.1, strong: 0.16 };

  const ambBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.26, normal: 0.42, medium: 0.58, strong: 0.76 }
    : { soft: 0.04, normal: 0.08, medium: 0.13, strong: 0.21 };

  const rimBaseMap: Record<ShadowStrength, number> = isDark
    ? { soft: 0.04, normal: 0.065, medium: 0.095, strong: 0.13 }
    : { soft: 0, normal: 0, medium: 0, strong: 0 };

  const k = keyBaseMap[strength
];
  const amb = ambBaseMap[strength
];
  const rim = rimBaseMap[strength
];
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

  // Z-altitude geometry profiles (inputs & controls stay tight across all profiles; surfaces scale progressively)
  const profileMap: Record<
    Exclude<ShadowSize, "inset" | "hard">,
    {
      ctrlY: number;
      ctrlBlur: number;
      card: [number, number, number, number
]; // [ambY, ambBlur, keyY, keyBlur]
      raised: [number, number, number, number
];
      elevated: [number, number, number, number
];
      modal: [number, number, number, number
];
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

  const g = profileMap[size
];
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

const VALID_STEPS = new Set<ShadeStep>([
  "50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950",
]);
const VALID_SHADOW_SIZES = new Set<ShadowSize>(["xs", "sm", "md", "lg", "xl", "inset", "hard"]);
const VALID_SHADOW_STRENGTHS = new Set<ShadowStrength>(["soft", "normal", "medium", "strong"]);
const VALID_GLASS_OPACITY = new Set<GlassOpacity>(["dense", "balanced", "sheer"]);
const VALID_BLUR = new Set<8 | 14 | 22 | 32>([8, 14, 22, 32]);
const VALID_MATERIAL = new Set<MaterialMode>(["matte", "glass", "liquid"]);
const VALID_BORDER_MODE = new Set<BorderMode>(["none", "subtle", "controls", "surfaces", "all"]);
const VALID_BORDER_CONTRAST = new Set<BorderContrast>(["hairline", "balanced", "high"]);
const VALID_COLOR_USAGE = new Set<ColorUsage>(["minimal", "balanced", "expressive"]);
const VALID_INPUT_VARIANT = new Set<InputVariant>(["outline-box", "filled-underline", "bevel"]);
const VALID_DENSITY = new Set<DensityMode>(["compact", "comfortable", "spacious"]);
const VALID_SCROLLBAR_STYLE = new Set<ScrollbarStyle>(["minimal", "thin", "classic"]);
const VALID_TEXT_CASE = new Set<TextCaseMode>(["natural", "labels-upper", "ui-upper", "lowercase"]);
const VALID_SURFACE = new Set<SurfaceStyle>(["flat", "outline", "tonal"]);
const VALID_INK = new Set<PrimaryInkMode>(["dark", "auto", "light"]);
const VALID_BTN_FILL = new Set<ButtonFillStyle>([
  "solid", "glossy", "gradient-tonal", "gradient-blend", "ai-aurora", "gradient-border", "gradient-soft", "glass",
]);
const VALID_BTN_GLOW = new Set<ButtonGlow>(["none", "soft", "vivid"]);
const VALID_SPECULAR = new Set<SpecularRim>(["off", "subtle", "crisp"]);
const VALID_AMBIENT = new Set<AmbientGlow>(["none", "subtle", "aurora"]);
const VALID_HARMONY = new Set<ColorHarmonyMode>(["manual", "tonal", "analogous", "split-complementary", "triadic"]);
const VALID_NEUTRAL_TONE = new Set<NonNullable<DesignSystemConfig["neutralTone"]>>([
  "oled", "carbon", "onyx", "obsidian", "charcoal", "graphite", "deep", "balanced", "elevated", "soft", "mist",
]);
const VALID_HEADING_WEIGHT = new Set<DesignSystemConfig["headingWeight"]>(["300", "400", "500", "600", "700", "800"]);
const VALID_HEADING_TRACKING = new Set<DesignSystemConfig["headingTracking"]>(["-0.04em", "-0.03em", "-0.02em", "-0.01em", "0em"]);
const VALID_GRADIENT_ANGLE = new Set<GradientAngle>(["135deg", "90deg", "180deg", "25deg"]);
const VALID_ICON_LIBS = new Set<IconLibraryChoice>([
  "lucide", "phosphor", "material", "ionicons", "remix", "tabler", "carbon", "heroicons", "radix", "iconoir", "octicons", "bootstrap",
]);
const VALID_ICON_CONTAINERS = new Set<IconContainerStyle>(["none", "soft", "tonal", "circle", "outline"]);
const VALID_PHOSPHOR_WEIGHTS = new Set<DesignSystemConfig["phosphorWeight"]>(["thin", "light", "regular", "bold", "fill", "duotone"]);

const isValidHex = (v: unknown): v is string =>
  typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v.trim());

export function sanitizePartialConfig(raw: Record<string, unknown>): Partial<DesignSystemConfig> {
  const out: Partial<DesignSystemConfig> = {};
  if (typeof raw.systemName === "string" && raw.systemName.trim()) {
    out.systemName = raw.systemName.trim().slice(0, 60);
  }
  if (typeof raw.presetId === "string" && raw.presetId.trim()) {
    out.presetId = raw.presetId.trim().slice(0, 60);
  }
  if (raw.language === "en" || raw.language === "es") {
    out.language = raw.language;
  }
  if (VALID_HARMONY.has(raw.harmonyMode as ColorHarmonyMode)) {
    out.harmonyMode = raw.harmonyMode as ColorHarmonyMode;
  }
  if (typeof raw.primaryScaleKey === "string" && raw.primaryScaleKey.trim()) out.primaryScaleKey = raw.primaryScaleKey.trim();
  if (typeof raw.secondaryScaleKey === "string" && raw.secondaryScaleKey.trim()) out.secondaryScaleKey = raw.secondaryScaleKey.trim();
  if (typeof raw.tertiaryScaleKey === "string" && raw.tertiaryScaleKey.trim()) out.tertiaryScaleKey = raw.tertiaryScaleKey.trim();
  if (typeof raw.neutralScaleKey === "string" && raw.neutralScaleKey.trim()) out.neutralScaleKey = raw.neutralScaleKey.trim();
  if (raw.mode === "light" || raw.mode === "dark" || raw.mode === "system" || raw.mode === "preset") {
    out.mode = raw.mode;
  } else if (raw.theme === "dark" || raw.appearance === "dark" || raw.colorScheme === "dark" || raw.darkMode === true) {
    out.mode = "dark";
  } else if (raw.theme === "light" || raw.appearance === "light" || raw.colorScheme === "light" || raw.darkMode === false) {
    out.mode = "light";
  }
  if (raw.presetMode === "light" || raw.presetMode === "dark" || raw.presetMode === "system") {
    out.presetMode = raw.presetMode;
  }
  if (raw.direction === "ltr" || raw.direction === "rtl") out.direction = raw.direction;
  if (raw.colorCount === 1 || raw.colorCount === 2 || raw.colorCount === 3) out.colorCount = raw.colorCount;
  if (isValidHex(raw.primaryHex)) out.primaryHex = raw.primaryHex.trim().toUpperCase();
  if (isValidHex(raw.secondaryHex)) out.secondaryHex = raw.secondaryHex.trim().toUpperCase();
  if (isValidHex(raw.tertiaryHex)) out.tertiaryHex = raw.tertiaryHex.trim().toUpperCase();
  if (isValidHex(raw.neutralHex)) out.neutralHex = raw.neutralHex.trim().toUpperCase();
  if (isValidHex(raw.accentHex)) out.accentHex = raw.accentHex.trim().toUpperCase();
  if (VALID_STEPS.has(raw.primaryStepUsed as ShadeStep)) out.primaryStepUsed = raw.primaryStepUsed as ShadeStep;
  if (VALID_STEPS.has(raw.secondaryStepUsed as ShadeStep)) out.secondaryStepUsed = raw.secondaryStepUsed as ShadeStep;
  if (VALID_STEPS.has(raw.tertiaryStepUsed as ShadeStep)) out.tertiaryStepUsed = raw.tertiaryStepUsed as ShadeStep;
  if (VALID_INK.has(raw.primaryInkMode as PrimaryInkMode)) out.primaryInkMode = raw.primaryInkMode as PrimaryInkMode;
  if (VALID_INK.has(raw.secondaryInkMode as PrimaryInkMode)) out.secondaryInkMode = raw.secondaryInkMode as PrimaryInkMode;
  if (VALID_INK.has(raw.tertiaryInkMode as PrimaryInkMode)) out.tertiaryInkMode = raw.tertiaryInkMode as PrimaryInkMode;
  if (typeof raw.adaptPrimaryStepInDark === "boolean") out.adaptPrimaryStepInDark = raw.adaptPrimaryStepInDark;
  if (VALID_NEUTRAL_TONE.has(raw.neutralTone as DesignSystemConfig["neutralTone"])) {
    out.neutralTone = raw.neutralTone as DesignSystemConfig["neutralTone"];
  }
  if (typeof raw.canvasPureWhite === "boolean") out.canvasPureWhite = raw.canvasPureWhite;
  if (typeof raw.surfaceLightnessOffset === "number" && Number.isFinite(raw.surfaceLightnessOffset)) {
    out.surfaceLightnessOffset = Math.max(-12, Math.min(12, Math.round(raw.surfaceLightnessOffset)));
  }
  if (typeof raw.displayFont === "string" && raw.displayFont.trim()) out.displayFont = raw.displayFont.trim();
  if (typeof raw.bodyFont === "string" && raw.bodyFont.trim()) out.bodyFont = raw.bodyFont.trim();
  if (typeof raw.monoFont === "string" && raw.monoFont.trim()) out.monoFont = raw.monoFont.trim();
  if (VALID_HEADING_WEIGHT.has(raw.headingWeight as DesignSystemConfig["headingWeight"])) {
    out.headingWeight = raw.headingWeight as DesignSystemConfig["headingWeight"];
  }
  if (VALID_HEADING_TRACKING.has(raw.headingTracking as DesignSystemConfig["headingTracking"])) {
    out.headingTracking = raw.headingTracking as DesignSystemConfig["headingTracking"];
  }
  if (typeof raw.baseFontSizePx === "number" && Number.isFinite(raw.baseFontSizePx)) {
    out.baseFontSizePx = Math.max(12, Math.min(20, Math.round(raw.baseFontSizePx)));
  }
  if (VALID_BORDER_MODE.has(raw.borderMode as BorderMode)) out.borderMode = raw.borderMode as BorderMode;
  if (VALID_BORDER_CONTRAST.has(raw.borderContrast as BorderContrast)) out.borderContrast = raw.borderContrast as BorderContrast;
  if (VALID_COLOR_USAGE.has(raw.colorUsage as ColorUsage)) out.colorUsage = raw.colorUsage as ColorUsage;
  if (VALID_INPUT_VARIANT.has(raw.inputVariant as InputVariant)) out.inputVariant = raw.inputVariant as InputVariant;
  if (VALID_DENSITY.has(raw.density as DensityMode)) out.density = raw.density as DensityMode;
  if (VALID_SCROLLBAR_STYLE.has(raw.scrollbarStyle as ScrollbarStyle)) out.scrollbarStyle = raw.scrollbarStyle as ScrollbarStyle;
  if (VALID_TEXT_CASE.has(raw.textCase as TextCaseMode)) out.textCase = raw.textCase as TextCaseMode;
  if (VALID_SURFACE.has(raw.surfaceStyle as SurfaceStyle)) out.surfaceStyle = raw.surfaceStyle as SurfaceStyle;
  for (const k of [
    "borderCards", "borderPanels", "borderControls", "borderButtons", "borderBadges", "borderTables",
    "fillCards", "fillInputs", "fillBadges", "fillTables",
    "hasShadow", "shadowCards", "shadowControls", "shadowInputs", "shadowPopovers",
    "materialCards", "materialButtons", "materialPopovers",
    "gradientPrimary", "gradientSecondary", "gradientDestructive", "gradientBadges",
  ] as const) {
    if (typeof raw[k] === "boolean") (out as Record<string, unknown>)[k] = raw[k];
  }
  if (typeof raw.controlRadiusPx === "number" && Number.isFinite(raw.controlRadiusPx)) {
    out.controlRadiusPx = raw.controlRadiusPx >= 999 ? 9999 : Math.max(0, Math.min(32, Math.round(raw.controlRadiusPx)));
  }
  if (typeof raw.buttonRadiusPx === "number" && Number.isFinite(raw.buttonRadiusPx)) {
    out.buttonRadiusPx = raw.buttonRadiusPx >= 999 ? 9999 : Math.max(0, Math.min(32, Math.round(raw.buttonRadiusPx)));
  }
  if (typeof raw.cardRadiusPx === "number" && Number.isFinite(raw.cardRadiusPx)) {
    out.cardRadiusPx = Math.max(0, Math.min(40, Math.round(raw.cardRadiusPx)));
  }
  if (typeof raw.borderWidthPx === "number" && Number.isFinite(raw.borderWidthPx)) {
    out.borderWidthPx = Math.max(0, Math.min(4, raw.borderWidthPx));
  }
  if (VALID_SHADOW_SIZES.has(raw.shadowSize as ShadowSize)) out.shadowSize = raw.shadowSize as ShadowSize;
  if (VALID_SHADOW_STRENGTHS.has(raw.shadowStrength as ShadowStrength)) out.shadowStrength = raw.shadowStrength as ShadowStrength;
  if (VALID_MATERIAL.has(raw.materialMode as MaterialMode)) out.materialMode = raw.materialMode as MaterialMode;
  if (VALID_BLUR.has(raw.glassBlurPx as 8 | 14 | 22 | 32)) out.glassBlurPx = raw.glassBlurPx as 8 | 14 | 22 | 32;
  if (VALID_GLASS_OPACITY.has(raw.glassOpacity as GlassOpacity)) out.glassOpacity = raw.glassOpacity as GlassOpacity;
  if (VALID_BTN_FILL.has(raw.buttonFillStyle as ButtonFillStyle)) out.buttonFillStyle = raw.buttonFillStyle as ButtonFillStyle;
  if (VALID_BTN_GLOW.has(raw.buttonGlow as ButtonGlow)) out.buttonGlow = raw.buttonGlow as ButtonGlow;
  if (VALID_GRADIENT_ANGLE.has(raw.gradientAngle as GradientAngle)) out.gradientAngle = raw.gradientAngle as GradientAngle;
  if (VALID_SPECULAR.has(raw.specularRim as SpecularRim)) out.specularRim = raw.specularRim as SpecularRim;
  if (VALID_AMBIENT.has(raw.ambientGlow as AmbientGlow)) out.ambientGlow = raw.ambientGlow as AmbientGlow;
  if (VALID_ICON_LIBS.has(raw.iconLibrary as IconLibraryChoice)) out.iconLibrary = raw.iconLibrary as IconLibraryChoice;
  if (typeof raw.iconSizePx === "number" && Number.isFinite(raw.iconSizePx)) {
    out.iconSizePx = Math.max(12, Math.min(28, Math.round(raw.iconSizePx)));
  }
  if (VALID_ICON_CONTAINERS.has(raw.iconContainerStyle as IconContainerStyle)) out.iconContainerStyle = raw.iconContainerStyle as IconContainerStyle;
  if (VALID_PHOSPHOR_WEIGHTS.has(raw.phosphorWeight as DesignSystemConfig["phosphorWeight"])) out.phosphorWeight = raw.phosphorWeight as DesignSystemConfig["phosphorWeight"];
  if (typeof raw.iconCategory === "string" && raw.iconCategory.trim()) out.iconCategory = raw.iconCategory.trim() as IconCategoryKey;
  if (raw.iconStyle === "outline" || raw.iconStyle === "solid") out.iconStyle = raw.iconStyle;
  if (typeof raw.iconStrokeWidth === "number" && Number.isFinite(raw.iconStrokeWidth)) {
    out.iconStrokeWidth = Math.max(1, Math.min(3, raw.iconStrokeWidth));
  }
  return out;
}

export function encodeShareConfigUrl(
  config: DesignSystemConfig,
  exportFormat?: string
): string {
  const payload = JSON.stringify(config);
  const bytes = new TextEncoder().encode(payload);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const url = new URL(window.location.href);
  url.searchParams.set("s", b64);
  if (exportFormat) {
    url.searchParams.set("export", exportFormat);
  }
  return url.toString();
}

export function decodeShareConfigFromLocation(): Partial<DesignSystemConfig> | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const raw = params.get("s") || hashParams.get("s");
    if (!raw) return null;
    const norm = raw.replace(/-/g, "+").replace(/_/g, "/");
    const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return sanitizePartialConfig(parsed);
  } catch {
    return null;
  }
}

export const DesignSystemProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<DesignSystemConfig>(() => {
    const shared = decodeShareConfigFromLocation();
    if (shared) {
      const hydrated: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        ...shared,
        presetMode: toPresetMode(shared.presetMode ?? shared.mode),
        mode: shared.mode ?? "preset",
        presetId: shared.presetId ?? "custom",
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(hydrated));
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("s");
        if (cleanUrl.hash.includes("s=")) {
          const hp = new URLSearchParams(cleanUrl.hash.replace(/^#/, ""));
          hp.delete("s");
          cleanUrl.hash = hp.toString() ? `#${hp.toString()}` : "";
        }
        window.history.replaceState({}, "", cleanUrl.toString());
      } catch {
        // ignore
      }
      return hydrated;
    }
    try {
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith("des_") && k !== STORAGE_KEY) {
          localStorage.removeItem(k);
        }
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          if (parsed.presetId === "carlosdamian.com-preset") {
            parsed.presetId = "des-preset";
          }
          const sanitized = sanitizePartialConfig(parsed);
          const presetId = typeof parsed.presetId === "string" ? parsed.presetId : "custom";
          const pm = DESIGN_PRESETS.find((pr) => pr.id === presetId)?.config.mode;
          const fallbackPresetMode = pm === "dark" || pm === "light" ? pm : "light";
          return {
            ...DEFAULT_CONFIG,
            ...sanitized,
            presetId,
            presetMode: sanitized.presetMode ?? fallbackPresetMode,
            mode: sanitized.mode ?? "preset",
          };
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CONFIG;
  });
  const [isSpanish, setIsSpanish] = useState(false);
  const [translating, setTranslating] = useState(false);

  const enableSpanishAutoTranslate = async () => {
    setTranslating(true);
    try {
      await translatePageToSpanish();
      startAutoTranslateObserver();
      setIsSpanish(true);
    } finally {
      setTranslating(false);
    }
  };

  const restoreEnglish = () => {
    restoreOriginalEnglish();
    setIsSpanish(false);
  };

  useEffect(() => {
    document.documentElement.lang = isSpanish ? "es" : config.language;
  }, [isSpanish, config.language]);

  useEffect(() => {
    return () => {
      stopAutoTranslateObserver();
    };
  }, []);

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolvedMode: "light" | "dark" =
    config.mode === "preset"
      ? config.presetMode === "system"
        ? systemPrefersDark
          ? "dark"
          : "light"
        : config.presetMode
      : config.mode === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : config.mode;

  const updateConfig = (partial: Partial<DesignSystemConfig>) => {
    setConfig((prev) => {
      const next: DesignSystemConfig = {
        ...prev,
        presetId: partial.presetId ?? "custom",
        ...partial,
      };

      if (partial.neutralHex !== undefined) {
        next.neutralHex = clampNeutralHex(partial.neutralHex, 100);
        if (partial.canvasPureWhite === undefined) {
          next.canvasPureWhite = false;
        }
      }

      // Auto-bump to at least 2 active colors when selecting a multi-color gradient
      if (
        partial.buttonFillStyle !== undefined &&
        (partial.buttonFillStyle === "gradient-blend" ||
          partial.buttonFillStyle === "ai-aurora" ||
          partial.buttonFillStyle === "gradient-border" ||
          partial.buttonFillStyle === "gradient-soft") &&
        next.colorCount < 2
      ) {
        next.colorCount = 2;
      }

      // Auto-pair sensible optical defaults when toggling materialMode so glass refracts immediately
      if (partial.materialMode !== undefined) {
        if (partial.materialMode !== "matte" && prev.materialMode === "matte") {
          if (partial.specularRim === undefined && next.specularRim === "off") {
            next.specularRim = partial.materialMode === "liquid" ? "crisp" : "subtle";
          }
          if (partial.ambientGlow === undefined && next.ambientGlow === "none") {
            next.ambientGlow = partial.materialMode === "liquid" ? "aurora" : "subtle";
          }
        } else if (partial.materialMode === "matte" && prev.materialMode !== "matte") {
          if (partial.specularRim === undefined) next.specularRim = "off";
          if (partial.ambientGlow === undefined) next.ambientGlow = "none";
        }
      }

      // Sync borderMode & borderWidthPx so setting width=0 disables borders and enabling borders restores >=1px
      if (
        partial.borderWidthPx !== undefined &&
        partial.borderWidthPx === 0 &&
        partial.borderMode === undefined
      ) {
        next.borderMode = "none";
      } else if (
        partial.borderMode !== undefined &&
        partial.borderMode !== "none" &&
        next.borderWidthPx === 0
      ) {
        next.borderWidthPx = 1;
      }

      // If user explicitly edited secondary or tertiary scale/hex manually, switch harmony to manual
      const editedSecondaryOrTertiaryManually =
        (partial.secondaryScaleKey !== undefined ||
          partial.secondaryHex !== undefined ||
          partial.tertiaryScaleKey !== undefined ||
          partial.tertiaryHex !== undefined) &&
        partial.harmonyMode === undefined;

      if (editedSecondaryOrTertiaryManually) {
        next.harmonyMode = "manual";
      }

      // Auto-harmonize Secondary & Tertiary whenever harmonyMode is non-manual and Primary or Harmony changes
      const shouldDeriveHarmony =
        next.harmonyMode !== "manual" &&
        (partial.harmonyMode !== undefined ||
          partial.primaryHex !== undefined ||
          partial.primaryScaleKey !== undefined ||
          partial.colorCount !== undefined);

      if (shouldDeriveHarmony && next.harmonyMode !== "manual") {
        const derived = deriveHarmonyHexes(next.primaryHex, next.harmonyMode);
        next.secondaryScaleKey = "custom";
        next.secondaryHex = derived.secondaryHex;
        next.tertiaryScaleKey = "custom";
        next.tertiaryHex = derived.tertiaryHex;
      }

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
        ...DEFAULT_CONFIG,
        systemName: prev.systemName,
        language: prev.language,
        ...preset.config,
        presetMode: toPresetMode(preset.config.mode),
        mode: "preset",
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

  const coerceGeminiRawConfig = (
    rawObj: Record<string, unknown>
  ): { normalized: Record<string, unknown>; warnings: string[] } => {
    const out: Record<string, unknown> = { ...rawObj };
    const coerced: string[] = [];
    const ignored: string[] = [];

    const aliases: Record<string, string> = {
      primaryColor: "primaryHex",
      secondaryColor: "secondaryHex",
      tertiaryColor: "tertiaryHex",
      neutralColor: "neutralHex",
      fontDisplay: "displayFont",
      fontBody: "bodyFont",
      fontMono: "monoFont",
      radius: "controlRadiusPx",
      controlHeight: "controlHeightPx",
    };
    for (const [alias, canonical] of Object.entries(aliases)) {
      if (out[alias] !== undefined && out[canonical] === undefined) {
        out[canonical] = out[alias];
        delete out[alias];
        coerced.push(`${alias}→${canonical}`);
      }
    }

    for (const hexKey of ["primaryHex", "secondaryHex", "tertiaryHex", "neutralHex", "accentHex"]) {
      const v = out[hexKey];
      if (typeof v === "string") {
        const t = v.trim();
        if (/^[0-9a-fA-F]{6}$/.test(t) || /^[0-9a-fA-F]{3}$/.test(t)) {
          out[hexKey] = `#${t}`;
          coerced.push(hexKey);
        }
      }
    }

    for (const numKey of [
      "baseFontSizePx",
      "borderWidthPx",
      "controlRadiusPx",
      "buttonRadiusPx",
      "cardRadiusPx",
      "glassBlurPx",
      "iconStrokeWidth",
      "iconSizePx",
      "colorCount",
      "controlHeightPx",
      "surfaceLightnessOffset",
    ]) {
      const v = out[numKey];
      if (typeof v === "string") {
        const n = parseFloat(v.replace(/px$/i, "").trim());
        if (Number.isFinite(n)) {
          out[numKey] = n;
          coerced.push(numKey);
        }
      }
    }

    if (typeof out.headingWeight === "number") {
      out.headingWeight = String(out.headingWeight);
      coerced.push("headingWeight");
    }
    if (typeof out.primaryStepUsed === "number") {
      out.primaryStepUsed = String(out.primaryStepUsed);
    }
    if (typeof out.secondaryStepUsed === "number") {
      out.secondaryStepUsed = String(out.secondaryStepUsed);
    }
    if (typeof out.tertiaryStepUsed === "number") {
      out.tertiaryStepUsed = String(out.tertiaryStepUsed);
    }

    if (out.density === "normal" || out.density === "default") {
      out.density = "comfortable";
      coerced.push("density");
    } else if (out.density === "relaxed" || out.density === "loose") {
      out.density = "spacious";
      coerced.push("density");
    }

    if (out.shadowSize === "none") {
      out.hasShadow = false;
      delete out.shadowSize;
      coerced.push("shadowSize");
    }

    for (const k of Object.keys(out)) {
      if (!(k in DEFAULT_CONFIG) && k !== "name" && k !== "config" && k !== "_vision") {
        ignored.push(k);
      }
    }

    const warnings: string[] = [];
    if (coerced.length > 0) {
      warnings.push(`Adjusted: ${coerced.slice(0, 4).join(", ")}${coerced.length > 4 ? "…" : ""}`);
    }
    if (ignored.length > 0) {
      warnings.push(`Ignored unknown: ${ignored.slice(0, 4).join(", ")}${ignored.length > 4 ? ` (+${ignored.length - 4})` : ""}`);
    }
    return { normalized: out, warnings };
  };

  const importPresetJson = (
    raw: string
  ): { ok: boolean; name?: string; summary?: ImportSummary; warnings?: string[]; error?: string } => {
    try {
      if (!raw || !raw.trim()) {
        return { ok: false, error: "Paste CSS, DESIGN.md, JSON, or upload a file before importing." };
      }
      const normalized = raw
        .trim()
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'");
      const fencedMatch = normalized.match(/```(?:json|uid)?\s*([\s\S]*?)```/i);
      const fenced = (fencedMatch ? fencedMatch[1] : normalized).trim();

      let parsed: Record<string, unknown> | null = null;
      let cssSummary: ImportSummary | undefined;
      let cssName: string | undefined;
      const warnings: string[] = [];

      const firstBrace = fenced.indexOf("{");
      const lastBrace = fenced.lastIndexOf("}");
      const looksLikeJson =
        firstBrace !== -1 &&
        lastBrace > firstBrace &&
        (fenced.startsWith("{") || Boolean(fencedMatch));

      if (looksLikeJson) {
        try {
          const jsonSlice = fenced
            .slice(firstBrace, lastBrace + 1)
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/^\s*\/\/.*$/gm, "")
            .replace(/,\s*([}\]])/g, "$1");
          const candidate = JSON.parse(jsonSlice) as Record<string, unknown>;
          if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
            parsed = candidate;
          }
        } catch {
          // Fall back to CSS / DESIGN.md parser if JSON was malformed
          warnings.push("JSON syntax had issues — fell back to CSS/DESIGN.md parser");
        }
      }

      if (!parsed) {
        const cssRes = parseCssOrDesignMd(raw);
        if (!cssRes.ok || !cssRes.patch) {
          return { ok: false, error: cssRes.error ?? "Could not parse CSS, DESIGN.md, or JSON." };
        }
        parsed = cssRes.patch as Record<string, unknown>;
        cssSummary = cssRes.summary;
        cssName = cssRes.name;
      }

      const rawCfgObj =
        parsed.config &&
        typeof parsed.config === "object" &&
        !Array.isArray(parsed.config)
          ? (parsed.config as Record<string, unknown>)
          : parsed;
      const { normalized: coercedCfg, warnings: coerceWarnings } = coerceGeminiRawConfig(rawCfgObj);
      warnings.push(...coerceWarnings);

      const cleanCfg = sanitizePartialConfig(coercedCfg);
      if (Object.keys(cleanCfg).length === 0) {
        return {
          ok: false,
          error: "No valid Des design tokens found. Check that AI returned valid Des JSON or CSS.",
        };
      }

      // Guard: if primaryHex is near-black/charcoal and AI left step at 400/500/600,
      // promote to 900/950 so DES doesn't render a black CTA as medium gray.
      // Likewise in dark mode, if primaryHex is near-white and step is 400/500/600,
      // promote to 50 with dark ink so white CTAs don't turn gray.
      if (cleanCfg.primaryHex) {
        const hex = cleanCfg.primaryHex.replace("#", "");
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const step = cleanCfg.primaryStepUsed ?? "500";
        if (maxC <= 45 && (step === "400" || step === "500" || step === "600")) {
          cleanCfg.primaryStepUsed = maxC <= 25 ? "950" : "900";
          if (!cleanCfg.primaryInkMode || cleanCfg.primaryInkMode === "dark") {
            cleanCfg.primaryInkMode = "light";
          }
        } else if (minC >= 220 && (step === "400" || step === "500" || step === "600")) {
          cleanCfg.primaryStepUsed = "50";
          if (!cleanCfg.primaryInkMode || cleanCfg.primaryInkMode === "light") {
            cleanCfg.primaryInkMode = "dark";
          }
        }
      }

      // Guard: common-sense visibility — never leave cards, inputs, or badges/avatars
      // with both fill=false and border=false (or outline surface without borders).
      const hasBorderWidth = (cleanCfg.borderWidthPx ?? DEFAULT_CONFIG.borderWidthPx) > 0;
      const effectiveBorderMode = cleanCfg.borderMode ?? DEFAULT_CONFIG.borderMode;
      const bordersActive = hasBorderWidth && effectiveBorderMode !== "none";
      if (cleanCfg.surfaceStyle === "outline" && !bordersActive) {
        cleanCfg.borderMode = "subtle";
        cleanCfg.borderWidthPx = cleanCfg.borderWidthPx && cleanCfg.borderWidthPx > 0 ? cleanCfg.borderWidthPx : 1;
        cleanCfg.borderCards = true;
      }
      if (cleanCfg.fillCards === false && (!bordersActive || cleanCfg.borderCards === false)) {
        cleanCfg.fillCards = true;
      }
      if (cleanCfg.fillInputs === false && (!bordersActive || cleanCfg.borderControls === false)) {
        cleanCfg.fillInputs = true;
      }
      if (cleanCfg.fillBadges === false && (!bordersActive || cleanCfg.borderBadges === false)) {
        cleanCfg.fillBadges = true;
      }

      const importedName =
        typeof parsed.name === "string" && parsed.name.trim()
          ? parsed.name.trim().slice(0, 60)
          : cleanCfg.systemName || cssName;

      const DARK_ONLY_TONES = new Set(["oled", "carbon", "onyx", "obsidian", "charcoal", "graphite"]);
      const explicitMode = cleanCfg.presetMode ?? (cleanCfg.mode && cleanCfg.mode !== "preset" ? cleanCfg.mode : undefined);
      const inferredMode: "system" | "light" | "dark" =
        explicitMode ??
        (cleanCfg.neutralTone && DARK_ONLY_TONES.has(cleanCfg.neutralTone) ? "dark" : "light");

      setConfig((prev) => {
        const next: DesignSystemConfig = {
          ...DEFAULT_CONFIG,
          ...cleanCfg,
          systemName: importedName ?? prev.systemName,
          language: prev.language,
          presetMode: toPresetMode(inferredMode),
          mode: "preset",
          presetId: "custom",
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return {
        ok: true,
        name: importedName,
        summary: cssSummary,
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    } catch {
      return {
        ok: false,
        error: "Could not parse input. Paste globals.css, DESIGN.md, or a .uid / JSON preset.",
      };
    }
  };

  const revolveColors = () => {
    setConfig((prev) => {
      if (prev.colorCount === 1) return prev;

      let next: DesignSystemConfig;
      if (prev.colorCount === 2) {
        next = {
          ...prev,
          presetId: "custom",
          harmonyMode: "manual",
          primaryScaleKey: prev.secondaryScaleKey,
          primaryHex: prev.secondaryHex,
          primaryStepUsed: prev.secondaryStepUsed,
          secondaryScaleKey: prev.primaryScaleKey,
          secondaryHex: prev.primaryHex,
          secondaryStepUsed: prev.primaryStepUsed,
        };
      } else {
        next = {
          ...prev,
          presetId: "custom",
          harmonyMode: "manual",
          primaryScaleKey: prev.secondaryScaleKey,
          primaryHex: prev.secondaryHex,
          primaryStepUsed: prev.secondaryStepUsed,
          secondaryScaleKey: prev.tertiaryScaleKey,
          secondaryHex: prev.tertiaryHex,
          secondaryStepUsed: prev.tertiaryStepUsed,
          tertiaryScaleKey: prev.primaryScaleKey,
          tertiaryHex: prev.primaryHex,
          tertiaryStepUsed: prev.primaryStepUsed,
        };
      }

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const resetConfig = () => {
    const uidPreset = DESIGN_PRESETS.find((p) => p.id === "uid");
    const next: DesignSystemConfig = uidPreset
      ? {
          ...DEFAULT_CONFIG,
          ...uidPreset.config,
          presetMode: toPresetMode(uidPreset.config.mode),
          mode: "preset",
          presetId: "uid",
        }
      : DEFAULT_CONFIG;
    setConfig(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const scales = useMemo<ComputedScales>(() => {
    const neutralPreset = ALL_COLOR_SCALES.find(
      (s) => s.key === config.neutralScaleKey
    )?.shades;
    const primaryPreset = ALL_COLOR_SCALES.find(
      (s) => s.key === config.primaryScaleKey
    )?.shades;
    const secondaryPreset = ALL_COLOR_SCALES.find(
      (s) => s.key === config.secondaryScaleKey
    )?.shades;
    const tertiaryPreset = ALL_COLOR_SCALES.find(
      (s) => s.key === config.tertiaryScaleKey
    )?.shades;

    const clampedNeutral = clampNeutralHex(config.neutralHex || "#737373", 100);
    const neutral = generateScaleFromHex(
      clampedNeutral,
      config.neutralScaleKey !== "custom" ? neutralPreset : undefined
    );
    if (config.neutralScaleKey === "custom") {
      const { l: neutralL } = hexToHslTuple(clampedNeutral);
      if (neutralL < 45) {
        const darkness = (45 - neutralL) / 45;
        const minL: Record<string, number> = {
          "700": 14,
          "800": 8,
          "900": 4,
          "950": 1,
        };
        for (const step of ["700", "800", "900", "950"] as const) {
          const idx = neutral.findIndex((s) => s.step === step);
          if (idx === -1) continue;
          const entry = neutral[idx];
          const { h, s, l } = hexToHslTuple(entry.hex);
          const targetL = Math.max(minL[step], l - darkness * (l - minL[step]));
          const newHex = hslToHex(h, s, targetL);
          neutral[idx] = {
            ...entry,
            hex: newHex,
            hsl: `${Math.round(h)} ${Math.round(s)}% ${Math.round(targetL)}%`,
          };
        }
      }
    }
    const primary = generateScaleFromHex(
      config.primaryHex,
      config.primaryScaleKey !== "custom" ? primaryPreset : undefined
    );
    const rawSecondary = generateScaleFromHex(
      config.secondaryHex,
      config.secondaryScaleKey !== "custom" ? secondaryPreset : undefined
    );
    const rawTertiary = generateScaleFromHex(
      config.tertiaryHex,
      config.tertiaryScaleKey !== "custom" ? tertiaryPreset : undefined
    );
    const accent = generateScaleFromHex(config.accentHex);

    // Resolve active role scales according to colorCount (1, 2, or 3)
    const secondary = config.colorCount >= 2 ? rawSecondary : neutral;
    const tertiary =
      config.colorCount === 3
        ? rawTertiary
        : config.colorCount === 2
        ? rawSecondary
        : primary;

    const byStep = (arr: ShadeEntry[], step: ShadeStep) =>
      arr.find((s) => s.step === step) ?? arr[5
];

    const { s: primarySat } = hexToHslTuple(config.primaryHex);
    const {
      step: effectivePrimaryStep,
      inkMode: effectivePrimaryInkMode,
    } = resolvePrimaryStepForMode(
      config.primaryStepUsed,
      config.primaryInkMode,
      primarySat,
      resolvedMode === "dark",
      config.adaptPrimaryStepInDark
    );

    const primaryActive = byStep(primary, effectivePrimaryStep);
    const darkInk = byStep(neutral, "950").hex;

    const primaryPair = resolveAccessiblePair(
      primaryActive.hex,
      darkInk,
      effectivePrimaryInkMode
    );

    const effectiveSecondaryStep: ShadeStep =
      config.colorCount >= 2
        ? config.secondaryStepUsed
        : resolvedMode === "dark"
        ? "800"
        : "200";
    const secondaryActive = byStep(secondary, effectiveSecondaryStep);
    const secondaryPair = resolveAccessiblePair(
      secondaryActive.hex,
      darkInk,
      config.secondaryInkMode
    );

    const effectiveTertiaryStep: ShadeStep =
      config.colorCount === 3
        ? config.tertiaryStepUsed
        : config.colorCount === 2
        ? config.secondaryStepUsed
        : config.primaryStepUsed;
    const tertiaryActive = byStep(tertiary, effectiveTertiaryStep);
    const tertiaryPair = resolveAccessiblePair(
      tertiaryActive.hex,
      darkInk,
      config.tertiaryInkMode
    );

    return {
      primary,
      secondary,
      tertiary,
      neutral,
      accent,
      primaryActiveHex: primaryPair.bgHex,
      primaryForegroundHex: primaryPair.fgHex,
      primaryContrastRatio: primaryPair.ratio,
      secondaryActiveHex: secondaryPair.bgHex,
      secondaryForegroundHex: secondaryPair.fgHex,
      secondaryContrastRatio: secondaryPair.ratio,
      tertiaryActiveHex: tertiaryPair.bgHex,
      tertiaryForegroundHex: tertiaryPair.fgHex,
      tertiaryContrastRatio: tertiaryPair.ratio,
    };
  }, [
    config.colorCount,
    resolvedMode,
    config.neutralScaleKey,
    config.neutralHex,
    config.primaryScaleKey,
    config.primaryHex,
    config.primaryStepUsed,
    config.primaryInkMode,
    config.adaptPrimaryStepInDark,
    config.secondaryScaleKey,
    config.secondaryHex,
    config.secondaryStepUsed,
    config.secondaryInkMode,
    config.tertiaryScaleKey,
    config.tertiaryHex,
    config.tertiaryStepUsed,
    config.tertiaryInkMode,
    config.accentHex,
  ]);

  useEffect(() => {
    ensureFontLoaded(config.displayFont);
    ensureFontLoaded(config.bodyFont);
    ensureFontLoaded(config.monoFont);

    const root = document.documentElement;
    const isDark = resolvedMode === "dark";
    root.classList.toggle("dark", isDark);
    root.dir = config.direction;

    const setScaleVars = (prefix: string, entries: ShadeEntry[]) => {
      for (const e of entries) {
        root.style.setProperty(`--${prefix}-${e.step}`, e.hsl);
      }
    };

    setScaleVars("primary", scales.primary);
    setScaleVars("secondary", scales.secondary);
    setScaleVars("tertiary", scales.tertiary);
    setScaleVars("neutral", scales.neutral);
    setScaleVars("accent", scales.accent);

    const n = (step: ShadeStep) => scales.neutral.find((s) => s.step === step)!.hsl;
    const p = (step: ShadeStep) => scales.primary.find((s) => s.step === step)!.hsl;
    const sec = (step: ShadeStep) => scales.secondary.find((s) => s.step === step)!.hsl;
    const ter = (step: ShadeStep) => scales.tertiary.find((s) => s.step === step)!.hsl;

    const hslCssToHex = (hslCss: string): string => {
      const parts = hslCss.trim().split(/\s+/);
      const h = parseFloat(parts[0] ?? "0") || 0;
      const s = parseFloat(parts[1] ?? "0") || 0;
      const l = parseFloat(parts[2] ?? "50") || 0;
      return hslToHex(h, s, l);
    };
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
      const shiftL = (hslCss: string) => {
        const delta = config.surfaceLightnessOffset ?? 0;
        if (!delta) return hslCss;
        const parts = hslCss.trim().split(/\s+/);
        if (parts.length < 3) return hslCss;
        const l = parseFloat(parts[2]);
        if (Number.isNaN(l)) return hslCss;
        const nextL = Math.max(0, Math.min(100, Math.round(l + delta)));
        return `${parts[0]} ${parts[1]} ${nextL}%`;
      };
      const shiftedBg = shiftL(lightBg);
      const shiftedCard = shiftL(lightCard);
      root.style.setProperty("--background", shiftedBg);
      root.style.setProperty("--sidebar-bg", shiftL(lightSidebar));
      root.style.setProperty("--foreground", n("950"));
      root.style.setProperty("--card", shiftedCard);
      root.style.setProperty("--card-foreground", n("950"));
      root.style.setProperty("--popover", shiftedCard);
      root.style.setProperty("--popover-foreground", n("950"));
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
      root.style.setProperty("--muted", shiftL(lightMuted));
      root.style.setProperty(
        "--muted-foreground",
        pickAccessibleMuted([shiftedBg, shiftedCard], ["600", "700", "800", "900", "950"])
      );
      root.style.setProperty("--accent", shiftL(lightAccent));
      root.style.setProperty("--accent-foreground", n("950"));
      const borderContrast = config.borderContrast ?? "balanced";
      const lightBorder =
        borderContrast === "hairline"
          ? n("100")
          : borderContrast === "high"
          ? n("400")
          : n("200");
      root.style.setProperty("--border", lightBorder);
      root.style.setProperty("--input", lightBorder);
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
      const shiftL = (hslCss: string) => {
        const delta = config.surfaceLightnessOffset ?? 0;
        if (!delta) return hslCss;
        const parts = hslCss.trim().split(/\s+/);
        if (parts.length < 3) return hslCss;
        const l = parseFloat(parts[2]);
        if (Number.isNaN(l)) return hslCss;
        const nextL = Math.max(0, Math.min(100, Math.round(l + delta)));
        return `${parts[0]} ${parts[1]} ${nextL}%`;
      };
      const shiftedDarkBg = shiftL(darkBg);
      const shiftedDarkCard = shiftL(darkCard);
      root.style.setProperty("--background", shiftedDarkBg);
      root.style.setProperty("--sidebar-bg", shiftL(darkSidebar));
      root.style.setProperty("--foreground", n("50"));
      root.style.setProperty("--card", shiftedDarkCard);
      root.style.setProperty("--card-foreground", n("50"));
      root.style.setProperty("--popover", shiftedDarkCard);
      root.style.setProperty("--popover-foreground", n("50"));
      const shiftDarkHover = (hslCss: string) => {
        const base = shiftL(hslCss);
        const parts = base.trim().split(/\s+/);
        if (parts.length < 3) return base;
        const l = parseFloat(parts[2]);
        if (Number.isNaN(l)) return base;
        const nextL = Math.min(100, Math.round(l + 6));
        return `${parts[0]} ${parts[1]} ${nextL}%`;
      };
      root.style.setProperty("--muted", shiftL(darkInteractive));
      root.style.setProperty(
        "--muted-foreground",
        pickAccessibleMuted([shiftedDarkBg, shiftedDarkCard], ["300", "200", "100", "50"])
      );
      root.style.setProperty("--accent", shiftDarkHover(darkInteractive));
      root.style.setProperty("--accent-foreground", n("50"));
      const borderContrast = config.borderContrast ?? "balanced";
      const darkBorder =
        borderContrast === "hairline"
          ? `${nHue} ${nSat} 12%`
          : borderContrast === "high"
          ? n("500")
          : darkInteractive;
      root.style.setProperty("--border", darkBorder);
      root.style.setProperty("--input", darkBorder);
    }

    const { s: primarySat } = hexToHslTuple(config.primaryHex);
    const {
      step: effectivePrimaryStep,
      isDarkAchromatic: isDarkAchromaticPrimary,
    } = resolvePrimaryStepForMode(
      config.primaryStepUsed,
      config.primaryInkMode,
      primarySat,
      isDark,
      config.adaptPrimaryStepInDark
    );
    const primaryHoverHsl = isDarkAchromaticPrimary
      ? p("200")
      : p(nextStepMap[effectivePrimaryStep]);
    const primarySoftHsl = isDark
      ? primarySat <= 8
        ? p("800")
        : p("900")
      : p("100");

    const activeColorUsage: ColorUsage = config.colorUsage ?? "balanced";
    root.dataset.colorUsage = activeColorUsage;

    const effectivePrimarySoft =
      activeColorUsage === "minimal"
        ? isDark
          ? n("900")
          : n("100")
        : activeColorUsage === "expressive"
        ? isDark
          ? p("900")
          : p("100")
        : primarySoftHsl;

    const activeCanvasHex =
      scales.neutral.find((e) => e.step === (isDark ? "950" : "50"))?.hex ??
      (isDark ? "#09090B" : "#FFFFFF");
    const modePrimary = resolveModePrimary(
      scales.primary,
      scales.primaryActiveHex,
      scales.primaryForegroundHex,
      isDark ? activeCanvasHex : config.canvasPureWhite ? "#FFFFFF" : activeCanvasHex,
      isDark ? "dark" : "light"
    );

    root.style.setProperty("--primary", modePrimary.hsl);
    root.style.setProperty("--primary-hover", primaryHoverHsl);
    root.style.setProperty("--primary-soft", effectivePrimarySoft);
    root.style.setProperty("--primary-foreground", modePrimary.fgHsl);

    if (config.colorCount >= 2) {
      root.style.setProperty("--secondary", hexToHslCss(scales.secondaryActiveHex));
      root.style.setProperty("--secondary-hover", sec(nextStepMap[config.secondaryStepUsed]));
      root.style.setProperty("--secondary-soft", isDark ? sec("900") : sec("100"));
      root.style.setProperty("--secondary-foreground", hexToHslCss(scales.secondaryForegroundHex));
    } else {
      root.style.setProperty("--secondary", isDark ? n("800") : n("200"));
      root.style.setProperty("--secondary-hover", isDark ? n("700") : n("300"));
      root.style.setProperty("--secondary-soft", isDark ? n("900") : n("100"));
      root.style.setProperty("--secondary-foreground", isDark ? n("50") : n("950"));
    }

    if (config.colorCount === 3) {
      root.style.setProperty("--tertiary", hexToHslCss(scales.tertiaryActiveHex));
      root.style.setProperty("--tertiary-hover", ter(nextStepMap[config.tertiaryStepUsed]));
      root.style.setProperty("--tertiary-soft", isDark ? ter("900") : ter("100"));
      root.style.setProperty("--tertiary-foreground", hexToHslCss(scales.tertiaryForegroundHex));
    } else if (config.colorCount >= 2) {
      root.style.setProperty("--tertiary", hexToHslCss(scales.secondaryActiveHex));
      root.style.setProperty("--tertiary-hover", sec(nextStepMap[config.secondaryStepUsed]));
      root.style.setProperty("--tertiary-soft", isDark ? sec("900") : sec("100"));
      root.style.setProperty("--tertiary-foreground", hexToHslCss(scales.secondaryForegroundHex));
    } else if (activeColorUsage === "minimal") {
      root.style.setProperty("--tertiary", isDark ? n("700") : n("300"));
      root.style.setProperty("--tertiary-hover", isDark ? n("600") : n("400"));
      root.style.setProperty("--tertiary-soft", isDark ? n("900") : n("100"));
      root.style.setProperty("--tertiary-foreground", isDark ? n("50") : n("950"));
    } else {
      root.style.setProperty("--tertiary", hexToHslCss(scales.primaryActiveHex));
      root.style.setProperty("--tertiary-hover", primaryHoverHsl);
      root.style.setProperty("--tertiary-soft", effectivePrimarySoft);
      root.style.setProperty("--tertiary-foreground", hexToHslCss(scales.primaryForegroundHex));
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
    const effectiveCanvasHex = isDark
      ? activeCanvasHex
      : config.canvasPureWhite
      ? "#FFFFFF"
      : activeCanvasHex;
    root.style.setProperty(
      "--primary-ink",
      pickCanvasReadableInk(scales.primary, modePrimary.hex, effectiveCanvasHex)
    );
    root.style.setProperty(
      "--secondary-ink",
      pickCanvasReadableInk(
        config.colorCount >= 2 ? scales.secondary : scales.neutral,
        config.colorCount >= 2 ? scales.secondaryActiveHex : hslCssToHex(isDark ? n("300") : n("700")),
        effectiveCanvasHex
      )
    );
    root.style.setProperty(
      "--tertiary-ink",
      pickCanvasReadableInk(
        config.colorCount === 3
          ? scales.tertiary
          : config.colorCount >= 2
          ? scales.secondary
          : scales.primary,
        config.colorCount === 3
          ? scales.tertiaryActiveHex
          : config.colorCount >= 2
          ? scales.secondaryActiveHex
          : modePrimary.hex,
        effectiveCanvasHex
      )
    );

    root.style.setProperty("--ring", isDarkAchromaticPrimary ? p("300") : p("400"));
    root.style.setProperty("--destructive", "4 74% 49%");
    root.style.setProperty("--destructive-foreground", "0 0% 100%");
    root.style.setProperty("--success", "158 52% 36%");
    root.style.setProperty("--success-foreground", "0 0% 100%");
    root.style.setProperty("--warning", "42 82% 49%");
    root.style.setProperty("--warning-foreground", n("950"));

    const buttonRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
    root.style.setProperty("--radius", `${config.controlRadiusPx}px`);
    root.style.setProperty("--radius-button", `${buttonRadius}px`);
    root.style.setProperty(
      "--radius-box",
      `${config.controlRadiusPx >= 999 ? 20 : Math.min(config.controlRadiusPx, 16)}px`
    );
    root.style.setProperty(
      "--radius-item",
      `${config.controlRadiusPx >= 999 ? 9999 : Math.min(config.controlRadiusPx, 14)}px`
    );
    root.style.setProperty("--radius-card", `${config.cardRadiusPx}px`);

    const activeDensity: DensityMode = config.density ?? "comfortable";
    root.dataset.density = activeDensity;
    const activeScrollbarStyle: ScrollbarStyle = config.scrollbarStyle ?? "minimal";
    root.dataset.scrollbarStyle = activeScrollbarStyle;
    root.style.setProperty(
      "--scrollbar-size",
      activeScrollbarStyle === "minimal"
        ? "4px"
        : activeScrollbarStyle === "thin"
        ? "6px"
        : "10px"
    );
    root.dataset.textCase = config.textCase ?? "natural";
    root.dataset.inputVariant = config.inputVariant ?? "outline-box";
    root.dataset.borderContrast = config.borderContrast ?? "balanced";
    const effectiveControlH =
      config.controlHeightPx ??
      (activeDensity === "compact" ? 32 : activeDensity === "spacious" ? 40 : 36);
    const controlSmH = Math.max(24, effectiveControlH - 4);
    const controlLgH = effectiveControlH + 4;
    const controlPx = Math.round(effectiveControlH * 0.38);
    const controlFontPx =
      effectiveControlH <= 28
        ? 11.5
        : effectiveControlH <= 32
        ? 12
        : effectiveControlH <= 36
        ? 13
        : effectiveControlH <= 40
        ? 14
        : 15;
    const controlGapPx = effectiveControlH <= 32 ? 6 : 8;
    root.style.setProperty("--density-control-h", `${effectiveControlH}px`);
    root.style.setProperty("--density-control-sm-h", `${controlSmH}px`);
    root.style.setProperty("--density-control-lg-h", `${controlLgH}px`);
    root.style.setProperty("--density-control-px", `${controlPx}px`);
    root.style.setProperty("--density-control-font", `${controlFontPx}px`);
    root.style.setProperty("--density-control-gap", `${controlGapPx}px`);

    const effectiveMode: BorderMode =
      config.borderMode === "none" || config.borderWidthPx === 0
        ? "none"
        : config.borderMode;
    const widthPx = config.borderWidthPx > 0 ? config.borderWidthPx : 1;
    const baseSurfaceBorderPx =
      effectiveMode === "all" || effectiveMode === "surfaces"
        ? widthPx
        : effectiveMode === "subtle"
        ? 0.5
        : 0;
    const baseControlBorderPx =
      effectiveMode === "none" || effectiveMode === "surfaces"
        ? 0
        : effectiveMode === "subtle"
        ? 0.5
        : widthPx;

    const activeWidth = effectiveMode === "subtle" ? 0.5 : widthPx;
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

    root.dataset.borders = effectiveMode;
    root.style.setProperty("--border-width", `${surfaceBorderPx}px`);
    root.style.setProperty("--panel-border-width", `${panelBorderPx}px`);
    root.style.setProperty("--control-border-width", `${controlBorderPx}px`);
    root.style.setProperty("--button-border-width", `${buttonBorderPx}px`);
    root.style.setProperty("--badge-border-width", `${badgeBorderPx}px`);
    root.style.setProperty("--table-border-width", `${tableBorderPx}px`);

    const inputsFilled =
      config.fillInputs ??
      (effectiveMode === "none" || effectiveMode === "surfaces" || controlBorderPx === 0);
    root.dataset.fillCards = String(config.fillCards !== false);
    root.dataset.fillInputs = String(inputsFilled);
    root.dataset.fillBadges = String(config.fillBadges !== false);
    root.dataset.fillTables = String(config.fillTables !== false);
    root.dataset.borderTables = String(tableBorderPx > 0);
    root.dataset.borderButtons = String(buttonBorderPx > 0);
    root.style.setProperty(
      "--input-bg",
      inputsFilled
        ? isDark
          ? "rgba(255, 255, 255, 0.06)"
          : "hsl(var(--foreground) / 0.045)"
        : "transparent"
    );

    const shadows = computeShadows(
      config.hasShadow,
      config.shadowSize,
      config.shadowStrength,
      isDark,
      surfaceBorderPx > 0
    );
    root.style.setProperty(
      "--shadow-input",
      config.shadowInputs === false ? "none" : shadows.input
    );
    root.style.setProperty(
      "--shadow-control",
      config.shadowControls === false ? "none" : shadows.control
    );
    root.style.setProperty(
      "--shadow-card",
      config.shadowCards === false ? "none" : shadows.card
    );
    root.style.setProperty(
      "--shadow-raised",
      config.shadowCards === false ? "none" : shadows.raised
    );
    root.style.setProperty(
      "--shadow-elevated",
      config.shadowPopovers === false ? "none" : shadows.elevated
    );
    root.style.setProperty(
      "--shadow-floating",
      config.shadowPopovers === false ? "none" : shadows.floating
    );
    root.style.setProperty(
      "--shadow-modal",
      config.shadowPopovers === false ? "none" : shadows.modal
    );

    // Materials, Glassmorphism, Specular Rims & Button Gradients
    root.dataset.material = config.materialMode;
    root.dataset.materialCards = String(config.materialCards !== false);
    root.dataset.materialButtons = String(config.materialButtons !== false);
    root.dataset.materialPopovers = String(config.materialPopovers !== false);
    root.dataset.btnFill = config.buttonFillStyle;
    root.dataset.gradPrimary = String(config.gradientPrimary !== false);
    root.dataset.gradSecondary = String(config.gradientSecondary !== false);
    root.dataset.gradDestructive = String(config.gradientDestructive === true);
    root.dataset.gradBadges = String(config.gradientBadges === true);
    root.dataset.btnGlow = config.buttonGlow;
    root.dataset.specular = config.specularRim;
    root.dataset.ambient = config.ambientGlow;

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

    const gAlpha = alphaByOpacity[config.glassOpacity
];
    root.style.setProperty("--glass-blur", `${config.glassBlurPx}px`);
    root.style.setProperty(
      "--glass-saturation",
      config.materialMode === "liquid" ? "185%" : "145%"
    );
    root.style.setProperty("--glass-surface-alpha", String(gAlpha.surface));
    root.style.setProperty("--glass-popover-alpha", String(gAlpha.popover));
    root.style.setProperty("--glass-sidebar-alpha", String(gAlpha.sidebar));

    const rimShadow =
      config.specularRim === "off"
        ? "0 0 #0000"
        : config.specularRim === "subtle"
        ? isDark
          ? "inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.06)"
          : "inset 0 1px 0 0 rgba(255,255,255,0.65), inset 0 0 0 1px rgba(255,255,255,0.38)"
        : isDark
        ? "inset 0 1px 0 0 rgba(255,255,255,0.24), inset 0 -1px 0 0 rgba(255,255,255,0.05), inset 0 0 0 1px rgba(255,255,255,0.11)"
        : "inset 0 1px 0 0 rgba(255,255,255,0.92), inset 0 -1px 0 0 rgba(15,23,42,0.04), inset 0 0 0 1px rgba(255,255,255,0.62)";
    root.style.setProperty("--glass-rim", rimShadow);

    const btnRimShadow =
      config.specularRim === "off"
        ? "0 0 #0000"
        : config.specularRim === "crisp" || config.buttonFillStyle !== "solid"
        ? isDark
          ? "inset 0 1px 0 0 rgba(255,255,255,0.26), inset 0 -1px 0 0 rgba(0,0,0,0.22)"
          : "inset 0 1px 0 0 rgba(255,255,255,0.34), inset 0 -1px 0 0 rgba(0,0,0,0.08)"
        : "0 0 #0000";
    root.style.setProperty("--btn-specular-rim", btnRimShadow);

    const angle = config.gradientAngle;
    root.style.setProperty("--gradient-angle", angle);

    const prevStepMap: Record<ShadeStep, ShadeStep> = {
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

    const pLight = p(prevStepMap[effectivePrimaryStep]);
    const pDeep = p(nextStepMap[effectivePrimaryStep]);
    const sLight =
      config.colorCount >= 2
        ? sec(prevStepMap[config.secondaryStepUsed])
        : isDark
        ? n("700")
        : n("100");
    const sDeep =
      config.colorCount >= 2
        ? sec(nextStepMap[config.secondaryStepUsed])
        : isDark
        ? n("900")
        : n("300");
    const tLight =
      config.colorCount === 3
        ? ter(prevStepMap[config.tertiaryStepUsed])
        : sLight;
    const tDeep =
      config.colorCount === 3
        ? ter(nextStepMap[config.tertiaryStepUsed])
        : sDeep;

    // Semantic Tonal Depth Gradients
    root.style.setProperty(
      "--btn-tonal-grad-primary",
      `linear-gradient(${angle}, hsl(${pLight}) 0%, hsl(var(--primary)) 48%, hsl(${pDeep}) 100%)`
    );
    root.style.setProperty(
      "--btn-tonal-grad-secondary",
      `linear-gradient(${angle}, hsl(${sLight}) 0%, hsl(var(--secondary)) 48%, hsl(${sDeep}) 100%)`
    );
    root.style.setProperty(
      "--btn-tonal-grad-tertiary",
      `linear-gradient(${angle}, hsl(${tLight}) 0%, hsl(var(--tertiary)) 48%, hsl(${tDeep}) 100%)`
    );
    root.style.setProperty(
      "--btn-tonal-grad-destructive",
      `linear-gradient(${angle}, #f87171 0%, hsl(var(--destructive)) 50%, #b91c1c 100%)`
    );

    // Chromatic Multi-Role Blend Gradients
    const primaryBlend =
      config.colorCount === 3
        ? `linear-gradient(${angle}, hsl(var(--primary)) 0%, hsl(var(--secondary)) 52%, hsl(var(--tertiary)) 100%)`
        : config.colorCount === 2
        ? `linear-gradient(${angle}, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)`
        : `linear-gradient(${angle}, hsl(${pLight}) 0%, hsl(${pDeep}) 100%)`;
    const secondaryBlend =
      config.colorCount === 3
        ? `linear-gradient(${angle}, hsl(var(--secondary)) 0%, hsl(var(--tertiary)) 100%)`
        : `linear-gradient(${angle}, hsl(${sLight}) 0%, hsl(${sDeep}) 100%)`;
    const tertiaryBlend =
      config.colorCount === 3
        ? `linear-gradient(${angle}, hsl(var(--tertiary)) 0%, hsl(var(--primary)) 100%)`
        : `linear-gradient(${angle}, hsl(${tLight}) 0%, hsl(${tDeep}) 100%)`;

    root.style.setProperty("--btn-blend-grad-primary", primaryBlend);
    root.style.setProperty("--btn-blend-grad-secondary", secondaryBlend);
    root.style.setProperty("--btn-blend-grad-tertiary", tertiaryBlend);

    // AI Aurora Luminous Multi-Layer Gradients (top specular bloom + chromatic flow)
    const auroraBloom =
      "radial-gradient(120% 140% at 18% 0%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0) 54%)";
    root.style.setProperty(
      "--btn-aurora-grad-primary",
      `${auroraBloom}, ${primaryBlend}`
    );
    root.style.setProperty(
      "--btn-aurora-grad-secondary",
      `${auroraBloom}, ${secondaryBlend}`
    );
    root.style.setProperty(
      "--btn-aurora-grad-tertiary",
      `${auroraBloom}, ${tertiaryBlend}`
    );

    // AI Soft Iridescent Shimmer Gradients
    const softAlpha = isDark ? "0.2" : "0.14";
    const softAlphaEnd = isDark ? "0.24" : "0.18";
    root.style.setProperty(
      "--btn-soft-grad-primary",
      `linear-gradient(${angle}, hsl(var(--primary) / ${softAlpha}) 0%, hsl(var(--secondary) / ${softAlpha}) 50%, hsl(var(--tertiary) / ${softAlphaEnd}) 100%)`
    );
    root.style.setProperty(
      "--btn-soft-grad-secondary",
      `linear-gradient(${angle}, hsl(var(--secondary) / ${softAlpha}) 0%, hsl(var(--tertiary) / ${softAlphaEnd}) 100%)`
    );
    root.style.setProperty(
      "--btn-soft-grad-tertiary",
      `linear-gradient(${angle}, hsl(var(--tertiary) / ${softAlpha}) 0%, hsl(var(--primary) / ${softAlphaEnd}) 100%)`
    );

    // Chromatic Button Glow Shadows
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

    root.style.setProperty(
      "--btn-glow-primary",
      makeRoleGlow(
        "--primary",
        config.colorCount >= 2 ? "--secondary" : "--primary"
      )
    );
    root.style.setProperty(
      "--btn-glow-secondary",
      makeRoleGlow(
        "--secondary",
        config.colorCount === 3 ? "--tertiary" : "--secondary"
      )
    );
    root.style.setProperty(
      "--btn-glow-tertiary",
      makeRoleGlow("--tertiary", "--primary")
    );
    root.style.setProperty(
      "--btn-glow-destructive",
      config.buttonGlow === "none"
        ? "0 0 #0000"
        : `0 6px 20px -4px rgba(239, 68, 68, ${glowAlpha1})`
    );

    root.style.setProperty("--font-display", getCssFontFamilyValue(config.displayFont, "sans"));
    root.style.setProperty("--font-sans", getCssFontFamilyValue(config.bodyFont, "sans"));
    root.style.setProperty("--font-mono", getCssFontFamilyValue(config.monoFont, "mono"));
    root.style.setProperty("--heading-weight", config.headingWeight);
    root.style.setProperty("--heading-tracking", config.headingTracking);
    root.style.setProperty("--base-font-size", `${config.baseFontSizePx}px`);
  }, [config, resolvedMode, scales]);

  return (
    <DesignSystemContext.Provider
      value={{
        config,
        resolvedMode,
        scales,
        isSpanish,
        translating,
        enableSpanishAutoTranslate,
        restoreEnglish,
        updateConfig,
        applyPreset,
        importPresetJson,
        revolveColors,
        resetConfig,
      }}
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
