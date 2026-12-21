import type { DesignSystemConfig } from "@/context/DesignSystemContext";

type FieldKind = "string" | "hex" | "enum" | "boolean" | "number" | "snapNumber";

export interface ConfigFieldSpec {
  kind: FieldKind;
  options?: readonly (string | number)[];
  coerceNumericToString?: boolean;
  min?: number;
  max?: number;
  round?: boolean;
  decimals?: number;
  pillSnapAt?: number;
  maxLength?: number;
  snapTargets?: readonly number[];
  /** Whether included in .uid preset config payload */
  inUid: boolean;
  /** Optional conditional inclusion rule for .uid export */
  uidCondition?: "secondary" | "tertiary" | "defined";
  /** Optional fallback value when undefined during .uid export */
  uidDefault?: unknown;
  /** Whether included in AI_PRESET_PROMPT JSON schema */
  inAiPrompt: boolean;
  /** Custom hint string for AI_PRESET_PROMPT (e.g. font guidance or curated numbers) */
  aiPromptHint?: string;
}

const SHADE_STEP_OPTIONS = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
] as const;

const INK_MODE_OPTIONS = ["auto", "light", "dark"] as const;

export const NEUTRAL_TONE_OPTIONS = [
  "oled",
  "carbon",
  "onyx",
  "obsidian",
  "charcoal",
  "graphite",
  "deep",
  "balanced",
  "elevated",
  "soft",
  "mist",
] as const;

export const ICON_LIBRARY_OPTIONS = [
  "lucide",
  "phosphor",
  "material",
  "ionicons",
  "remix",
  "tabler",
  "carbon",
  "heroicons",
  "radix",
  "iconoir",
  "octicons",
  "bootstrap",
] as const;

export const GLASS_BLUR_TARGETS = [8, 14, 22, 32] as const;

/**
 * Single source of truth for all DesignSystemConfig fields.
 * Compile-time exhaustiveness via `satisfies Record<keyof DesignSystemConfig, ConfigFieldSpec>`
 * ensures `tsc -b` fails whenever a new field is added to DesignSystemConfig without updating this registry.
 */
export const CONFIG_SCHEMA = {
  systemName: {
    kind: "string",
    maxLength: 60,
    inUid: false,
    inAiPrompt: false,
  },
  presetId: {
    kind: "string",
    maxLength: 60,
    inUid: false,
    inAiPrompt: false,
  },
  mode: {
    kind: "enum",
    options: ["light", "dark", "system", "preset"] as const,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: '"light" | "dark"',
  },
  presetMode: {
    kind: "enum",
    options: ["light", "dark", "system"] as const,
    inUid: true,
    inAiPrompt: false,
  },
  language: {
    kind: "enum",
    options: ["en", "es"] as const,
    inUid: false,
    inAiPrompt: false,
  },
  direction: {
    kind: "enum",
    options: ["ltr", "rtl"] as const,
    inUid: true,
    inAiPrompt: true,
  },

  // Color Roles & Harmony
  colorCount: {
    kind: "enum",
    options: [1, 2, 3] as const,
    inUid: true,
    inAiPrompt: true,
  },
  harmonyMode: {
    kind: "enum",
    options: ["manual", "tonal", "analogous", "split-complementary", "triadic"] as const,
    inUid: true,
    inAiPrompt: false,
  },
  primaryScaleKey: {
    kind: "string",
    inUid: true,
    inAiPrompt: false,
  },
  primaryHex: {
    kind: "hex",
    inUid: true,
    inAiPrompt: true,
  },
  primaryStepUsed: {
    kind: "enum",
    options: SHADE_STEP_OPTIONS,
    coerceNumericToString: true,
    inUid: true,
    inAiPrompt: true,
  },
  primaryInkMode: {
    kind: "enum",
    options: INK_MODE_OPTIONS,
    inUid: true,
    inAiPrompt: true,
  },
  adaptPrimaryStepInDark: {
    kind: "boolean",
    inUid: true,
    uidDefault: false,
    inAiPrompt: true,
  },
  secondaryScaleKey: {
    kind: "string",
    inUid: true,
    uidCondition: "secondary",
    inAiPrompt: false,
  },
  secondaryHex: {
    kind: "hex",
    inUid: true,
    uidCondition: "secondary",
    inAiPrompt: true,
  },
  secondaryStepUsed: {
    kind: "enum",
    options: SHADE_STEP_OPTIONS,
    coerceNumericToString: true,
    inUid: true,
    uidCondition: "secondary",
    inAiPrompt: true,
  },
  secondaryInkMode: {
    kind: "enum",
    options: INK_MODE_OPTIONS,
    inUid: true,
    uidCondition: "secondary",
    inAiPrompt: true,
  },
  tertiaryScaleKey: {
    kind: "string",
    inUid: true,
    uidCondition: "tertiary",
    inAiPrompt: false,
  },
  tertiaryHex: {
    kind: "hex",
    inUid: true,
    uidCondition: "tertiary",
    inAiPrompt: true,
  },
  tertiaryStepUsed: {
    kind: "enum",
    options: SHADE_STEP_OPTIONS,
    coerceNumericToString: true,
    inUid: true,
    uidCondition: "tertiary",
    inAiPrompt: true,
  },
  tertiaryInkMode: {
    kind: "enum",
    options: INK_MODE_OPTIONS,
    inUid: true,
    uidCondition: "tertiary",
    inAiPrompt: true,
  },
  neutralScaleKey: {
    kind: "string",
    inUid: true,
    inAiPrompt: false,
  },
  neutralHex: {
    kind: "hex",
    inUid: true,
    inAiPrompt: true,
  },
  neutralTone: {
    kind: "enum",
    options: NEUTRAL_TONE_OPTIONS,
    inUid: true,
    inAiPrompt: true,
  },
  accentHex: {
    kind: "hex",
    inUid: false,
    inAiPrompt: false,
  },
  canvasPureWhite: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  surfaceLightnessOffset: {
    kind: "number",
    min: -12,
    max: 12,
    round: true,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "-12..12 (default 0)",
  },
  colorUsage: {
    kind: "enum",
    options: ["minimal", "balanced", "expressive"] as const,
    inUid: true,
    uidDefault: "balanced",
    inAiPrompt: true,
  },

  // Typography
  displayFont: {
    kind: "string",
    inUid: true,
    inAiPrompt: true,
    aiPromptHint:
      '"Any Google Font (e.g. Inter, Plus Jakarta Sans, Sora, DM Sans, Space Grotesk, Manrope, Outfit, Newsreader, Playfair Display, Fraunces, Instrument Serif, Lora) | Apple SF Pro | Segoe UI | System UI"',
  },
  bodyFont: {
    kind: "string",
    inUid: true,
    inAiPrompt: true,
    aiPromptHint:
      '"Any Google Font (e.g. Inter, Roboto, DM Sans, Plus Jakarta Sans, IBM Plex Sans, Manrope, Archivo) | Apple SF Pro | Segoe UI | System UI"',
  },
  monoFont: {
    kind: "string",
    inUid: true,
    inAiPrompt: true,
    aiPromptHint:
      '"Any Google Font Mono (e.g. JetBrains Mono, IBM Plex Mono, Roboto Mono, Space Mono, Share Tech Mono) | System Mono"',
  },
  headingWeight: {
    kind: "enum",
    options: ["300", "400", "500", "600", "700", "800"] as const,
    coerceNumericToString: true,
    inUid: true,
    inAiPrompt: true,
  },
  headingTracking: {
    kind: "enum",
    options: ["-0.04em", "-0.03em", "-0.02em", "-0.01em", "0em"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  baseFontSizePx: {
    kind: "number",
    min: 12,
    max: 20,
    round: true,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "14 | 15 | 16",
  },
  typeScaleRatio: {
    kind: "number",
    min: 1.05,
    max: 1.8,
    round: false,
    decimals: 3,
    inUid: true,
    uidDefault: 1.25,
    inAiPrompt: true,
    aiPromptHint: "1.067 | 1.125 | 1.2 | 1.25 | 1.333 | 1.414 | 1.5 | 1.618",
  },
  textCase: {
    kind: "enum",
    options: ["natural", "labels-upper", "ui-upper", "lowercase"] as const,
    inUid: true,
    uidDefault: "natural",
    inAiPrompt: true,
  },

  // Borders & Surfaces
  borderMode: {
    kind: "enum",
    options: ["none", "subtle", "controls", "surfaces", "all"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  borderCards: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  borderPanels: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  borderControls: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  borderButtons: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  borderBadges: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  borderTables: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  controlRadiusPx: {
    kind: "number",
    min: 0,
    max: 32,
    round: true,
    pillSnapAt: 999,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "0 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 9999",
  },
  buttonRadiusPx: {
    kind: "number",
    min: 0,
    max: 32,
    round: true,
    pillSnapAt: 999,
    inUid: true,
    uidCondition: "defined",
    inAiPrompt: true,
    aiPromptHint: "0 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 9999",
  },
  cardRadiusPx: {
    kind: "number",
    min: 0,
    max: 40,
    round: true,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "0 | 4 | 8 | 12 | 16 | 20 | 24",
  },
  borderWidthPx: {
    kind: "number",
    min: 0,
    max: 4,
    round: false,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "0 | 0.5 | 1 | 1.5 | 2",
  },
  borderContrast: {
    kind: "enum",
    options: ["hairline", "balanced", "high"] as const,
    inUid: true,
    uidDefault: "balanced",
    inAiPrompt: true,
  },
  inputVariant: {
    kind: "enum",
    options: ["outline-box", "filled-underline", "bevel"] as const,
    inUid: true,
    uidDefault: "outline-box",
    inAiPrompt: true,
  },
  density: {
    kind: "enum",
    options: ["compact", "comfortable", "spacious"] as const,
    inUid: true,
    uidDefault: "comfortable",
    inAiPrompt: true,
  },
  controlHeightPx: {
    kind: "number",
    min: 28,
    max: 44,
    round: true,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "28 | 32 | 36 | 40 | 44",
  },
  scrollbarStyle: {
    kind: "enum",
    options: ["minimal", "thin", "classic"] as const,
    inUid: true,
    uidDefault: "minimal",
    inAiPrompt: true,
  },
  surfaceStyle: {
    kind: "enum",
    options: ["flat", "outline", "tonal"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  fillCards: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  fillInputs: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  fillBadges: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  fillTables: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },

  // Shadows
  hasShadow: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  shadowCards: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  shadowControls: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  shadowInputs: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  shadowPopovers: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  shadowSize: {
    kind: "enum",
    options: ["xs", "sm", "md", "lg", "xl", "inset", "hard"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  shadowStrength: {
    kind: "enum",
    options: ["soft", "normal", "medium", "strong"] as const,
    inUid: true,
    inAiPrompt: true,
  },

  // Materials, Glass & Gradients
  materialMode: {
    kind: "enum",
    options: ["matte", "glass", "liquid"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  materialCards: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  materialButtons: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  materialPopovers: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: true,
  },
  glassBlurPx: {
    kind: "snapNumber",
    snapTargets: GLASS_BLUR_TARGETS,
    inUid: true,
    inAiPrompt: true,
  },
  glassOpacity: {
    kind: "enum",
    options: ["dense", "balanced", "sheer"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  buttonFillStyle: {
    kind: "enum",
    options: [
      "solid",
      "glossy",
      "gradient-tonal",
      "gradient-blend",
      "ai-aurora",
      "gradient-border",
      "gradient-soft",
      "glass",
    ] as const,
    inUid: true,
    inAiPrompt: true,
  },
  gradientPrimary: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: false,
  },
  gradientSecondary: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: false,
  },
  gradientDestructive: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: false,
  },
  gradientBadges: {
    kind: "boolean",
    inUid: true,
    inAiPrompt: false,
  },
  buttonGlow: {
    kind: "enum",
    options: ["none", "soft", "vivid"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  gradientAngle: {
    kind: "enum",
    options: ["135deg", "90deg", "180deg", "25deg"] as const,
    inUid: true,
    inAiPrompt: false,
  },
  specularRim: {
    kind: "enum",
    options: ["off", "subtle", "crisp"] as const,
    inUid: true,
    inAiPrompt: true,
  },
  ambientGlow: {
    kind: "enum",
    options: ["none", "subtle", "aurora"] as const,
    inUid: true,
    inAiPrompt: true,
  },

  // Iconography
  iconLibrary: {
    kind: "enum",
    options: ICON_LIBRARY_OPTIONS,
    inUid: true,
    inAiPrompt: true,
  },
  iconStyle: {
    kind: "enum",
    options: ["outline", "solid"] as const,
    inUid: true,
    inAiPrompt: false,
  },
  iconStrokeWidth: {
    kind: "number",
    min: 1,
    max: 3,
    round: false,
    inUid: true,
    inAiPrompt: true,
    aiPromptHint: "1.25 | 1.5 | 1.75 | 2 | 2.25",
  },
  phosphorWeight: {
    kind: "enum",
    options: ["thin", "light", "regular", "bold", "fill", "duotone"] as const,
    inUid: true,
    inAiPrompt: false,
  },
  iconSizePx: {
    kind: "number",
    min: 12,
    max: 28,
    round: true,
    inUid: true,
    inAiPrompt: false,
  },
  iconCategory: {
    kind: "string",
    inUid: true,
    inAiPrompt: false,
  },
  iconContainerStyle: {
    kind: "enum",
    options: ["none", "soft", "tonal", "circle", "outline"] as const,
    inUid: true,
    inAiPrompt: true,
  },
} as const satisfies Record<keyof DesignSystemConfig, ConfigFieldSpec>;

export type ConfigKey = keyof typeof CONFIG_SCHEMA;

/**
 * Normalizes hex color inputs:
 * - #RGB -> #RRGGBB uppercase (e.g. #0af -> #00AAFF)
 * - #RRGGBB -> #RRGGBB uppercase
 * - #RRGGBBAA -> #RRGGBB uppercase (strips alpha)
 */
export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{8}$/.test(trimmed)) {
    return trimmed.slice(0, 7).toUpperCase();
  }
  return null;
}

function snapToNearest(value: number, targets: readonly number[]): number {
  let best = targets[0];
  let bestDiff = Math.abs(value - best);
  for (let i = 1; i < targets.length; i++) {
    const diff = Math.abs(value - targets[i]);
    if (diff < bestDiff) {
      best = targets[i];
      bestDiff = diff;
    }
  }
  return best;
}

/**
 * Validates and leniently coerces a raw config record against CONFIG_SCHEMA.
 */
export function sanitizeConfigRecord(
  raw: Record<string, unknown>
): Partial<DesignSystemConfig> {
  const out: Record<string, unknown> = {};

  for (const key of Object.keys(CONFIG_SCHEMA) as ConfigKey[]) {
    const spec: ConfigFieldSpec = CONFIG_SCHEMA[key];
    const val = raw[key];
    if (val === undefined || val === null) continue;

    switch (spec.kind) {
      case "string": {
        if (typeof val === "string" && val.trim()) {
          const trimmed = val.trim();
          out[key] = spec.maxLength ? trimmed.slice(0, spec.maxLength) : trimmed;
        }
        break;
      }
      case "hex": {
        const hex = normalizeHexColor(val);
        if (hex) out[key] = hex;
        break;
      }
      case "boolean": {
        if (typeof val === "boolean") out[key] = val;
        break;
      }
      case "enum": {
        const options = spec.options ?? [];
        if (options.includes(val as string | number)) {
          out[key] = val;
        } else if (
          spec.coerceNumericToString &&
          typeof val === "number" &&
          Number.isFinite(val)
        ) {
          const asStr = String(val);
          if (options.includes(asStr)) {
            out[key] = asStr;
          }
        }
        break;
      }
      case "number": {
        if (typeof val === "number" && Number.isFinite(val)) {
          if (spec.pillSnapAt !== undefined && val >= spec.pillSnapAt) {
            out[key] = 9999;
          } else {
            const min = spec.min ?? -Infinity;
            const max = spec.max ?? Infinity;
            const n = spec.round ? Math.round(val) : val;
            const clamped = Math.max(min, Math.min(max, n));
            out[key] =
              spec.decimals !== undefined
                ? Number(clamped.toFixed(spec.decimals))
                : clamped;
          }
        }
        break;
      }
      case "snapNumber": {
        if (
          typeof val === "number" &&
          Number.isFinite(val) &&
          spec.snapTargets &&
          spec.snapTargets.length > 0
        ) {
          out[key] = snapToNearest(val, spec.snapTargets);
        }
        break;
      }
    }
  }

  // Legacy mode alias handling (theme, appearance, colorScheme, darkMode)
  if (out.mode === undefined) {
    if (
      raw.theme === "dark" ||
      raw.appearance === "dark" ||
      raw.colorScheme === "dark" ||
      raw.darkMode === true
    ) {
      out.mode = "dark";
    } else if (
      raw.theme === "light" ||
      raw.appearance === "light" ||
      raw.colorScheme === "light" ||
      raw.darkMode === false
    ) {
      out.mode = "light";
    }
  }

  return out as Partial<DesignSystemConfig>;
}

/**
 * Serializes DesignSystemConfig into the `.uid` preset `config` object using CONFIG_SCHEMA,
 * preserving conditional output for secondary* (colorCount >= 2), tertiary* (colorCount === 3),
 * and optional buttonRadiusPx.
 */
export function serializeUidConfig(
  config: DesignSystemConfig,
  resolvedMode: "light" | "dark"
): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  for (const key of Object.keys(CONFIG_SCHEMA) as ConfigKey[]) {
    const spec: ConfigFieldSpec = CONFIG_SCHEMA[key];
    if (!spec.inUid) continue;

    if (spec.uidCondition === "secondary" && config.colorCount < 2) continue;
    if (spec.uidCondition === "tertiary" && config.colorCount !== 3) continue;

    if (key === "mode") {
      out.mode = resolvedMode;
      continue;
    }

    const val = config[key];
    if (spec.uidCondition === "defined" && val === undefined) continue;

    out[key] = val !== undefined ? val : spec.uidDefault;
  }

  return out;
}

/**
 * Generates the JSON `"config": { ... }` schema block for AI_PRESET_PROMPT from CONFIG_SCHEMA.
 */
export function buildAiPresetSchemaBlock(): string {
  const lines: string[] = [];

  for (const key of Object.keys(CONFIG_SCHEMA) as ConfigKey[]) {
    const spec: ConfigFieldSpec = CONFIG_SCHEMA[key];
    if (!spec.inAiPrompt) continue;

    let typeExpr: string;
    if (spec.aiPromptHint) {
      typeExpr = spec.aiPromptHint;
    } else if (spec.kind === "hex") {
      typeExpr = '"#HEX"';
    } else if (spec.kind === "boolean") {
      typeExpr = "true | false";
    } else if (spec.kind === "snapNumber" && spec.snapTargets) {
      typeExpr = spec.snapTargets.join(" | ");
    } else if (spec.kind === "enum" && spec.options) {
      typeExpr = spec.options
        .map((o) => (typeof o === "string" ? `"${o}"` : String(o)))
        .join(" | ");
    } else {
      typeExpr = '""';
    }

    lines.push(`    "${key}": ${typeExpr}`);
  }

  return lines.join(",\n");
}
