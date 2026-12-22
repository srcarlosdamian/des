import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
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
  type ColorHarmonyMode,
  type ShadeEntry,
  type ShadeStep,
} from "@/lib/colorEngine";
import { ensureFontLoaded } from "@/lib/fontCatalog";
import { parseCssOrDesignMd, type ImportSummary } from "@/lib/cssImporter";
import type { IconCategoryKey } from "@/components/ds/LiveIcon";
import {
  computeShadows,
  getRootDataAttributes,
  resolveModeTokens,
  resolvePrimaryStepForMode,
  type ElevationScaleTokens,
} from "@/lib/tokenResolver";
import { sanitizeConfigRecord } from "@/lib/configSchema";

export { computeShadows, type ElevationScaleTokens };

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
  typeScaleRatio?: number;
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
  typeScaleRatio: 1.25,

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
      primaryHex: "#D62976",
      primaryStepUsed: "600",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#C13584",
      secondaryStepUsed: "600",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#833AB4",
      tertiaryStepUsed: "600",
      tertiaryInkMode: "light",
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
      adaptPrimaryStepInDark: true,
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
      adaptPrimaryStepInDark: true,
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
      adaptPrimaryStepInDark: true,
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
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#1E1E1E",
      primaryStepUsed: "900",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#1473E6",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#EB1000",
      tertiaryStepUsed: "500",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#6E6E6E",
      neutralTone: "balanced",
      colorUsage: "minimal",
      canvasPureWhite: false,
      displayFont: "Ubuntu",
      bodyFont: "Ubuntu",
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
      borderContrast: "hairline",
      inputVariant: "outline-box",
      density: "comfortable",
      scrollbarStyle: "minimal",
      controlRadiusPx: 10,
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
      mode: "light",
      colorCount: 3,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#F5B800",
      primaryStepUsed: "400",
      primaryInkMode: "dark",
      secondaryScaleKey: "custom",
      secondaryHex: "#20B8EA",
      secondaryStepUsed: "400",
      secondaryInkMode: "dark",
      tertiaryScaleKey: "custom",
      tertiaryHex: "#4A4D52",
      tertiaryStepUsed: "800",
      tertiaryInkMode: "light",
      neutralScaleKey: "custom",
      neutralHex: "#7A7D82",
      neutralTone: "mist",
      colorUsage: "balanced",
      canvasPureWhite: false,
      surfaceLightnessOffset: -6,
      displayFont: "Jost",
      bodyFont: "Jost",
      monoFont: "IBM Plex Mono",
      headingWeight: "500",
      headingTracking: "-0.01em",
      baseFontSizePx: 14,
      textCase: "natural",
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
  isSharedPreview: boolean;
  saveSharedPreview: () => void;
  restoreSavedStudio: () => void;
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

export function sanitizePartialConfig(
  raw: Record<string, unknown>
): Partial<DesignSystemConfig> {
  return sanitizeConfigRecord(raw);
}

function resolveBasePresetConfig(presetId: string): DesignSystemConfig | null {
  const preset = DESIGN_PRESETS.find((p) => p.id === presetId);
  if (!preset) return null;
  return {
    ...DEFAULT_CONFIG,
    ...preset.config,
    presetMode: toPresetMode(preset.config.mode),
    mode: "preset",
    presetId: preset.id,
  };
}

function computeConfigDiff(
  config: DesignSystemConfig,
  base: DesignSystemConfig
): Record<string, unknown> {
  const diff: Record<string, unknown> = {};
  for (const key of Object.keys(config) as (keyof DesignSystemConfig)[]) {
    const val = config[key];
    if (val !== undefined && val !== base[key]) {
      diff[key] = val;
    }
  }
  return diff;
}

function buildCompactSharePayload(config: DesignSystemConfig): {
  v: 2;
  p?: string;
  d?: Record<string, unknown>;
} {
  const defaultDiff = computeConfigDiff(config, DEFAULT_CONFIG);
  let bestPayload: { v: 2; p?: string; d?: Record<string, unknown> } = {
    v: 2,
    ...(Object.keys(defaultDiff).length > 0 ? { d: defaultDiff } : {}),
  };
  let bestLen = JSON.stringify(bestPayload).length;

  const tryPreset = (presetId: string) => {
    const base = resolveBasePresetConfig(presetId);
    if (!base) return;
    const diff = computeConfigDiff(config, base);
    const candidate: { v: 2; p?: string; d?: Record<string, unknown> } = {
      v: 2,
      p: presetId,
      ...(Object.keys(diff).length > 0 ? { d: diff } : {}),
    };
    const len = JSON.stringify(candidate).length;
    if (len < bestLen) {
      bestLen = len;
      bestPayload = candidate;
    }
  };

  if (config.presetId && config.presetId !== "custom") {
    tryPreset(config.presetId);
  }
  if (Object.keys(defaultDiff).length > 0) {
    for (const preset of DESIGN_PRESETS) {
      if (preset.id !== config.presetId) {
        tryPreset(preset.id);
      }
    }
  }

  return bestPayload;
}

export function encodeShareConfigUrl(
  config: DesignSystemConfig,
  exportFormat?: string,
  exportScope?: "full" | "tokens" | "compact",
  includedComponentIds?: string[],
  totalComponentCount?: number,
  baseUrl?: string
): string {
  const payload = JSON.stringify(buildCompactSharePayload(config));
  const bytes = new TextEncoder().encode(payload);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const href =
    baseUrl ??
    (typeof window !== "undefined"
      ? window.location.href
      : "https://srcarlosdamian.github.io/des/");
  const url = new URL(href);
  url.searchParams.set("s", b64);
  if (exportFormat) {
    url.searchParams.set("export", exportFormat);
  }
  if (exportScope && exportScope !== "full") {
    url.searchParams.set("scope", exportScope);
  } else {
    url.searchParams.delete("scope");
  }
  if (
    includedComponentIds &&
    (totalComponentCount === undefined ||
      includedComponentIds.length < totalComponentCount)
  ) {
    url.searchParams.set("components", includedComponentIds.join(","));
  } else {
    url.searchParams.delete("components");
  }
  return url.toString();
}

export function decodeShareConfigParam(raw: string): Partial<DesignSystemConfig> | null {
  try {
    if (!raw) return null;
    const norm = raw.replace(/-/g, "+").replace(/_/g, "/");
    const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    if (parsed.v === 2) {
      const basePreset =
        typeof parsed.p === "string" ? resolveBasePresetConfig(parsed.p) : null;
      const base: DesignSystemConfig = basePreset ?? { ...DEFAULT_CONFIG };
      const rawDelta =
        parsed.d && typeof parsed.d === "object" && !Array.isArray(parsed.d)
          ? (parsed.d as Record<string, unknown>)
          : {};
      const sanitizedDelta = sanitizePartialConfig(rawDelta);
      return {
        ...base,
        ...sanitizedDelta,
      };
    }

    return sanitizePartialConfig(parsed);
  } catch {
    return null;
  }
}

export function decodeShareConfigFromLocation(): Partial<DesignSystemConfig> | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const raw = params.get("s") || hashParams.get("s");
    if (!raw) return null;
    return decodeShareConfigParam(raw);
  } catch {
    return null;
  }
}

function loadSavedConfigFromStorage(): DesignSystemConfig {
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
}

export const DesignSystemProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [initialState] = useState<{
    config: DesignSystemConfig;
    isSharedPreview: boolean;
  }>(() => {
    const shared = decodeShareConfigFromLocation();
    if (shared) {
      const hydrated: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        ...shared,
        presetMode: toPresetMode(shared.presetMode ?? shared.mode),
        mode: shared.mode ?? "preset",
        presetId: shared.presetId ?? "custom",
      };
      return { config: hydrated, isSharedPreview: true };
    }
    return { config: loadSavedConfigFromStorage(), isSharedPreview: false };
  });

  const [config, setConfig] = useState<DesignSystemConfig>(initialState.config);
  const [isSharedPreview, setIsSharedPreview] = useState<boolean>(
    initialState.isSharedPreview
  );
  const isSharedPreviewRef = useRef<boolean>(initialState.isSharedPreview);
  isSharedPreviewRef.current = isSharedPreview;

  useEffect(() => {
    if (!initialState.isSharedPreview || typeof window === "undefined") return;
    try {
      const cleanUrl = new URL(window.location.href);
      let changed = false;
      if (cleanUrl.searchParams.has("s")) {
        cleanUrl.searchParams.delete("s");
        changed = true;
      }
      if (cleanUrl.hash.includes("s=")) {
        const hp = new URLSearchParams(cleanUrl.hash.replace(/^#/, ""));
        hp.delete("s");
        cleanUrl.hash = hp.toString() ? `#${hp.toString()}` : "";
        changed = true;
      }
      if (changed) {
        window.history.replaceState({}, "", cleanUrl.toString());
      }
    } catch {
      // ignore
    }
  }, [initialState.isSharedPreview]);

  const persistConfig = (next: DesignSystemConfig) => {
    if (isSharedPreviewRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveSharedPreview = () => {
    isSharedPreviewRef.current = false;
    setIsSharedPreview(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  };

  const restoreSavedStudio = () => {
    isSharedPreviewRef.current = false;
    setIsSharedPreview(false);
    setConfig(loadSavedConfigFromStorage());
  };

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

      persistConfig(next);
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
        ...preset.config,
        language: prev.language,
        presetMode: toPresetMode(preset.config.mode),
        mode: "preset",
        presetId: preset.id,
      };
      persistConfig(next);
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
      "typeScaleRatio",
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
        persistConfig(next);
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

      persistConfig(next);
      return next;
    });
  };

  const resetConfig = () => {
    setConfig((prev) => {
      const uidPreset = DESIGN_PRESETS.find((p) => p.id === "uid");
      const next: DesignSystemConfig = uidPreset
        ? {
            ...DEFAULT_CONFIG,
            ...uidPreset.config,
            language: prev.language,
            presetMode: toPresetMode(uidPreset.config.mode),
            mode: "preset",
            presetId: "uid",
          }
        : {
            ...DEFAULT_CONFIG,
            language: prev.language,
          };
      persistConfig(next);
      return next;
    });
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
    const tokens = resolveModeTokens(config, scales, resolvedMode);
    root.classList.toggle("dark", tokens.isDark);
    root.dir = config.direction;
    root.lang = config.language;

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

    // Surfaces
    root.style.setProperty("--background", tokens.backgroundHsl);
    root.style.setProperty("--sidebar-bg", tokens.sidebarBgHsl);
    root.style.setProperty("--foreground", tokens.foregroundHsl);
    root.style.setProperty("--card", tokens.cardHsl);
    root.style.setProperty("--card-foreground", tokens.cardForegroundHsl);
    root.style.setProperty("--popover", tokens.popoverHsl);
    root.style.setProperty("--popover-foreground", tokens.popoverForegroundHsl);
    root.style.setProperty("--muted", tokens.mutedHsl);
    root.style.setProperty("--muted-foreground", tokens.mutedForegroundHsl);
    root.style.setProperty("--accent", tokens.accentHsl);
    root.style.setProperty("--accent-foreground", tokens.accentForegroundHsl);
    root.style.setProperty("--border", tokens.borderHsl);
    root.style.setProperty("--input", tokens.inputHsl);
    root.style.setProperty("--input-bg", tokens.inputBg);

    // Brand & semantic colors
    root.style.setProperty("--primary", tokens.primaryActiveHsl);
    root.style.setProperty("--primary-hover", tokens.primaryHoverHsl);
    root.style.setProperty("--primary-soft", tokens.primarySoftHsl);
    root.style.setProperty("--primary-foreground", tokens.primaryForegroundHsl);
    root.style.setProperty("--primary-ink", tokens.primaryInkHsl);

    root.style.setProperty("--secondary", tokens.secondaryActiveHsl);
    root.style.setProperty("--secondary-hover", tokens.secondaryHoverHsl);
    root.style.setProperty("--secondary-soft", tokens.secondarySoftHsl);
    root.style.setProperty("--secondary-foreground", tokens.secondaryForegroundHsl);
    root.style.setProperty("--secondary-ink", tokens.secondaryInkHsl);

    root.style.setProperty("--tertiary", tokens.tertiaryActiveHsl);
    root.style.setProperty("--tertiary-hover", tokens.tertiaryHoverHsl);
    root.style.setProperty("--tertiary-soft", tokens.tertiarySoftHsl);
    root.style.setProperty("--tertiary-foreground", tokens.tertiaryForegroundHsl);
    root.style.setProperty("--tertiary-ink", tokens.tertiaryInkHsl);

    root.style.setProperty("--ring", tokens.ringHsl);
    root.style.setProperty("--destructive", tokens.destructiveHsl);
    root.style.setProperty("--destructive-foreground", tokens.destructiveForegroundHsl);
    root.style.setProperty("--success", tokens.successHsl);
    root.style.setProperty("--success-foreground", tokens.successForegroundHsl);
    root.style.setProperty("--warning", tokens.warningHsl);
    root.style.setProperty("--warning-foreground", tokens.warningForegroundHsl);

    // Expressive surface accent variables
    root.style.setProperty("--expressive-card-tint", tokens.expressiveCardTint);
    root.style.setProperty("--expressive-border", tokens.expressiveBorder);
    root.style.setProperty("--expressive-tab-bg", tokens.expressiveTabBg);
    root.style.setProperty("--expressive-tab-fg", tokens.expressiveTabFg);

    // Geometry, radii, density, scrollbars & borders
    root.style.setProperty("--radius", tokens.controlRadiusCss);
    root.style.setProperty("--radius-button", tokens.buttonRadiusCss);
    root.style.setProperty("--radius-box", tokens.boxRadiusCss);
    root.style.setProperty("--radius-item", tokens.itemRadiusCss);
    root.style.setProperty("--radius-card", tokens.cardRadiusCss);
    root.style.setProperty("--scrollbar-size", tokens.scrollbarSizeCss);
    root.style.setProperty("--density-control-h", `${tokens.densityControlHeightPx}px`);
    root.style.setProperty("--density-control-sm-h", `${tokens.densityControlSmHeightPx}px`);
    root.style.setProperty("--density-control-lg-h", `${tokens.densityControlLgHeightPx}px`);
    root.style.setProperty("--density-control-px", `${tokens.densityControlPx}px`);
    root.style.setProperty("--density-control-font", `${tokens.densityControlFontPx}px`);
    root.style.setProperty("--density-control-gap", `${tokens.densityControlGapPx}px`);
    root.style.setProperty("--border-width", `${tokens.surfaceBorderPx}px`);
    root.style.setProperty("--panel-border-width", `${tokens.panelBorderPx}px`);
    root.style.setProperty("--control-border-width", `${tokens.controlBorderPx}px`);
    root.style.setProperty("--button-border-width", `${tokens.buttonBorderPx}px`);
    root.style.setProperty("--badge-border-width", `${tokens.badgeBorderPx}px`);
    root.style.setProperty("--table-border-width", `${tokens.tableBorderPx}px`);

    // Per-surface gated shadows
    root.style.setProperty("--shadow-input", tokens.shadows.input);
    root.style.setProperty("--shadow-control", tokens.shadows.control);
    root.style.setProperty("--shadow-card", tokens.shadows.card);
    root.style.setProperty("--shadow-raised", tokens.shadows.raised);
    root.style.setProperty("--shadow-elevated", tokens.shadows.elevated);
    root.style.setProperty("--shadow-floating", tokens.shadows.floating);
    root.style.setProperty("--shadow-modal", tokens.shadows.modal);

    // Data attributes
    const dataAttrs = getRootDataAttributes(config, tokens);
    for (const [key, value] of Object.entries(dataAttrs)) {
      root.dataset[key] = value;
    }

    // Materials, glass, rims, gradients & glows
    root.style.setProperty("--glass-blur", `${config.glassBlurPx}px`);
    root.style.setProperty("--glass-saturation", tokens.glassSaturation);
    root.style.setProperty("--glass-surface-alpha", String(tokens.glassSurfaceAlpha));
    root.style.setProperty("--glass-popover-alpha", String(tokens.glassPopoverAlpha));
    root.style.setProperty("--glass-sidebar-alpha", String(tokens.glassSidebarAlpha));
    root.style.setProperty("--glass-rim", tokens.glassRim);
    root.style.setProperty("--btn-specular-rim", tokens.btnSpecularRim);
    root.style.setProperty("--gradient-angle", config.gradientAngle);

    root.style.setProperty("--btn-tonal-grad-primary", tokens.btnTonalGradPrimary);
    root.style.setProperty("--btn-tonal-grad-secondary", tokens.btnTonalGradSecondary);
    root.style.setProperty("--btn-tonal-grad-tertiary", tokens.btnTonalGradTertiary);
    root.style.setProperty("--btn-tonal-grad-destructive", tokens.btnTonalGradDestructive);

    root.style.setProperty("--btn-blend-grad-primary", tokens.btnBlendGradPrimary);
    root.style.setProperty("--btn-blend-grad-secondary", tokens.btnBlendGradSecondary);
    root.style.setProperty("--btn-blend-grad-tertiary", tokens.btnBlendGradTertiary);
    root.style.setProperty("--btn-blend-fg-primary", tokens.btnBlendFgPrimaryHsl);
    root.style.setProperty("--btn-blend-fg-secondary", tokens.btnBlendFgSecondaryHsl);
    root.style.setProperty("--btn-blend-fg-tertiary", tokens.btnBlendFgTertiaryHsl);

    root.style.setProperty("--btn-aurora-grad-primary", tokens.btnAuroraGradPrimary);
    root.style.setProperty("--btn-aurora-grad-secondary", tokens.btnAuroraGradSecondary);
    root.style.setProperty("--btn-aurora-grad-tertiary", tokens.btnAuroraGradTertiary);

    root.style.setProperty("--btn-soft-grad-primary", tokens.btnSoftGradPrimary);
    root.style.setProperty("--btn-soft-grad-secondary", tokens.btnSoftGradSecondary);
    root.style.setProperty("--btn-soft-grad-tertiary", tokens.btnSoftGradTertiary);

    root.style.setProperty("--btn-glow-primary", tokens.btnGlowPrimary);
    root.style.setProperty("--btn-glow-secondary", tokens.btnGlowSecondary);
    root.style.setProperty("--btn-glow-tertiary", tokens.btnGlowTertiary);
    root.style.setProperty("--btn-glow-destructive", tokens.btnGlowDestructive);

    // Typography
    root.style.setProperty("--font-display", tokens.fontDisplayCss);
    root.style.setProperty("--font-sans", tokens.fontSansCss);
    root.style.setProperty("--font-mono", tokens.fontMonoCss);
    root.style.setProperty("--heading-weight", config.headingWeight);
    root.style.setProperty("--heading-tracking", config.headingTracking);
    const ratio = config.typeScaleRatio ?? 1.25;
    const basePx = config.baseFontSizePx;
    root.style.setProperty("--base-font-size", `${basePx}px`);
    root.style.setProperty("--type-scale-ratio", String(ratio));
    root.style.setProperty("--text-h3-size", `${Math.round(basePx * ratio)}px`);
    root.style.setProperty("--text-h2-size", `${Math.round(basePx * ratio * ratio)}px`);
    root.style.setProperty("--text-h1-size", `${Math.round(basePx * ratio * ratio * ratio)}px`);
    root.style.setProperty("--text-display-size", `${Math.round(basePx * ratio * ratio * ratio * ratio)}px`);
  }, [config, resolvedMode, scales]);

  return (
    <DesignSystemContext.Provider
      value={{
        config,
        resolvedMode,
        scales,
        isSharedPreview,
        saveSharedPreview,
        restoreSavedStudio,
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
