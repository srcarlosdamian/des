export type ShadeStep = "50" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900" | "950";

export const SHADE_STEPS: ShadeStep[] = [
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
];

export interface ShadeEntry {
  step: ShadeStep;
  hex: string;
  hsl: string; // "H S% L%" format for Tailwind CSS variables
  isLight: boolean;
}

export interface NamedColorScale {
  key: string;
  name: string;
  category: "editorial" | "neutral" | "vibrant";
  description: string;
  shades: Record<ShadeStep, string>;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 100, g: 103, b: 189 };
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function hexToHslTuple(hex: string): { h: number; s: number; l: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) [r, g, b] = [c, x, 0];
  else if (h >= 60 && h < 120) [r, g, b] = [x, c, 0];
  else if (h >= 120 && h < 180) [r, g, b] = [0, c, x];
  else if (h >= 180 && h < 240) [r, g, b] = [0, x, c];
  else if (h >= 240 && h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hexToHslCss(hex: string): string {
  const { h, s, l } = hexToHslTuple(hex);
  return `${h} ${s}% ${l}%`;
}

/**
 * Clamps saturation to keep neutral scales subtly tinted (cool, warm, etc.)
 * without ever becoming vivid or neon.
 */
export function clampNeutralHex(hex: string, maxSaturation = 18): string {
  const { h, s, l } = hexToHslTuple(hex);
  if (s <= maxSaturation) return hex.toUpperCase();
  return hslToHex(h, maxSaturation, l);
}

/**
 * WCAG 2.1 relative luminance (0 = black, 1 = white).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * WCAG 2.1 contrast ratio between two HEX colors (1 to 21).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Automatically chooses the higher-contrast foreground (#FFFFFF or darkInk)
 * and, if needed, adjusts the background lightness so it meets WCAG AA (4.5:1).
 */
export function resolveAccessiblePair(
  bgHex: string,
  darkInkHex: string,
  inkMode: "auto" | "dark" | "light" = "auto",
  minRatio = 4.5
): { bgHex: string; fgHex: string; ratio: number; adjusted: boolean } {
  const lightInkHex = "#FFFFFF";
  const ratioWithDark = getContrastRatio(bgHex, darkInkHex);
  const ratioWithLight = getContrastRatio(bgHex, lightInkHex);

  const fgHex =
    inkMode === "dark"
      ? darkInkHex
      : inkMode === "light"
      ? lightInkHex
      : ratioWithDark >= ratioWithLight
      ? darkInkHex
      : lightInkHex;

  const initialRatio = fgHex === darkInkHex ? ratioWithDark : ratioWithLight;
  if (initialRatio >= minRatio) {
    return { bgHex, fgHex, ratio: initialRatio, adjusted: false };
  }

  const { h, s, l } = hexToHslTuple(bgHex);
  const shouldDarken = fgHex === lightInkHex;
  let nextL = l;
  let candidate = bgHex;

  for (let i = 0; i < 45; i++) {
    nextL = shouldDarken ? Math.max(8, nextL - 2) : Math.min(94, nextL + 2);
    candidate = hslToHex(h, s, nextL);
    const r = getContrastRatio(candidate, fgHex);
    if (r >= minRatio) {
      return { bgHex: candidate, fgHex, ratio: r, adjusted: true };
    }
  }

  return {
    bgHex: candidate,
    fgHex,
    ratio: getContrastRatio(candidate, fgHex),
    adjusted: true,
  };
}

export function isLightHex(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.34;
}

export type ColorHarmonyMode =
  | "manual"
  | "tonal"
  | "analogous"
  | "split-complementary"
  | "triadic";

/**
 * Derives harmonious Secondary and Tertiary base HEX colors from a Primary HEX
 * using tonal spot rotation or classic color-wheel harmonies.
 */
export function deriveHarmonyHexes(
  primaryHex: string,
  mode: Exclude<ColorHarmonyMode, "manual">
): { secondaryHex: string; tertiaryHex: string } {
  const { h, s, l } = hexToHslTuple(primaryHex);
  const clamp = (val: number, min: number, max: number) =>
    Math.max(min, Math.min(max, Math.round(val)));
  const wrapHue = (deg: number) => ((deg % 360) + 360) % 360;

  // Keep derived base colors balanced around step-500 lightness (46-54%)
  const baseL = clamp(l, 46, 54);
  const effectiveS = s < 8 ? 48 : s;

  switch (mode) {
    case "tonal":
      // Tonal Spot: calm analogous secondary + 60° counterbalance tertiary
      return {
        secondaryHex: hslToHex(
          wrapHue(h + 18),
          clamp(effectiveS * 0.5, 22, 48),
          baseL
        ),
        tertiaryHex: hslToHex(
          wrapHue(h + 62),
          clamp(effectiveS * 0.76, 34, 72),
          baseL
        ),
      };
    case "analogous":
      return {
        secondaryHex: hslToHex(
          wrapHue(h + 32),
          clamp(effectiveS * 0.85, 30, 78),
          baseL
        ),
        tertiaryHex: hslToHex(
          wrapHue(h - 32),
          clamp(effectiveS * 0.82, 30, 76),
          baseL
        ),
      };
    case "split-complementary":
      return {
        secondaryHex: hslToHex(
          wrapHue(h + 150),
          clamp(effectiveS * 0.72, 28, 72),
          baseL
        ),
        tertiaryHex: hslToHex(
          wrapHue(h + 210),
          clamp(effectiveS * 0.74, 28, 74),
          baseL
        ),
      };
    case "triadic":
      return {
        secondaryHex: hslToHex(
          wrapHue(h + 120),
          clamp(effectiveS * 0.72, 28, 74),
          baseL
        ),
        tertiaryHex: hslToHex(
          wrapHue(h + 240),
          clamp(effectiveS * 0.72, 28, 74),
          baseL
        ),
      };
  }
}

/**
 * Generates a cohesive 50-950 Tailwind-style scale from any base HEX color,
 * preserving exact preset scales if the hex matches a known scale anchor.
 */
export function generateScaleFromHex(baseHex: string, presetScale?: Record<ShadeStep, string>): ShadeEntry[] {
  if (presetScale) {
    return SHADE_STEPS.map((step) => {
      const hex = presetScale[step];
      return {
        step,
        hex,
        hsl: hexToHslCss(hex),
        isLight: isLightHex(hex),
      };
    });
  }

  // Check if baseHex matches any shade in our curated scales
  for (const scale of ALL_COLOR_SCALES) {
    const values = Object.values(scale.shades).map((v) => v.toUpperCase());
    if (values.includes(baseHex.toUpperCase())) {
      return SHADE_STEPS.map((step) => {
        const hex = scale.shades[step];
        return {
          step,
          hex,
          hsl: hexToHslCss(hex),
          isLight: isLightHex(hex),
        };
      });
    }
  }

  const { h, s } = hexToHslTuple(baseHex);
  const isAchromatic = s <= 6;

  const lightnessMap: Record<ShadeStep, number> = {
    "50": 97,
    "100": 93,
    "200": 86,
    "300": 76,
    "400": 64,
    "500": 52,
    "600": 43,
    "700": 34,
    "800": 26,
    "900": 19,
    "950": 11,
  };

  return SHADE_STEPS.map((step) => {
    const targetL = lightnessMap[step];
    let targetS = s;
    if (!isAchromatic) {
      if (step === "50") targetS = Math.min(95, Math.round(s * 0.85 + 10));
      else if (step === "100") targetS = Math.min(92, Math.round(s * 0.9 + 6));
      else if (step === "900" || step === "950") targetS = Math.min(90, Math.round(s * 0.88));
    }
    const hex = hslToHex(h, targetS, targetL);
    return {
      step,
      hex,
      hsl: hexToHslCss(hex),
      isLight: isLightHex(hex),
    };
  });
}

export const EDITORIAL_SCALES: NamedColorScale[] = [
  {
    key: "coffee",
    name: "Coffee",
    category: "editorial",
    description: "Warm editorial beige to deep espresso ink (#483434)",
    shades: {
      "50": "#F4F1EC",
      "100": "#EBE7E0",
      "200": "#DBD5CC",
      "300": "#C9C1B6",
      "400": "#B0A497",
      "500": "#96887A",
      "600": "#7A6A5F",
      "700": "#65544B",
      "800": "#56453E",
      "900": "#4E3B37",
      "950": "#483434",
    },
  },
  {
    key: "blossom",
    name: "Blossom",
    category: "editorial",
    description: "Pastel blossom pink (#FB9BE4) to rich berry",
    shades: {
      "50": "#FEE6FE",
      "100": "#FCD2FA",
      "200": "#FDB9F2",
      "300": "#FB9BE4",
      "400": "#FB83CF",
      "500": "#F75FAD",
      "600": "#DE3889",
      "700": "#B80064",
      "800": "#980554",
      "900": "#7E0043",
      "950": "#4F0028",
    },
  },
  {
    key: "soft-lime",
    name: "Soft Lime",
    category: "editorial",
    description: "Soft lemon-lime (#DEEF5D) to deep olive moss",
    shades: {
      "50": "#FAFEEB",
      "100": "#F2F98F",
      "200": "#EAF08E",
      "300": "#DEEF5D",
      "400": "#D0E342",
      "500": "#B6CC1F",
      "600": "#8FA312",
      "700": "#6B7B12",
      "800": "#546114",
      "900": "#465115",
      "950": "#262D07",
    },
  },
  {
    key: "lavender",
    name: "Lavender",
    category: "editorial",
    description: "Calm lavender (#A9ADE2) to deep indigo plum",
    shades: {
      "50": "#F1F2FA",
      "100": "#E0E2F5",
      "200": "#C6C9EA",
      "300": "#A9ADE2",
      "400": "#888BD4",
      "500": "#6467BD",
      "600": "#494CA4",
      "700": "#3A3C7F",
      "800": "#2C2E5E",
      "900": "#202142",
      "950": "#14152A",
    },
  },
  {
    key: "sage",
    name: "Sage",
    category: "editorial",
    description: "Soft sage mint (#97D2BD) to deep pine",
    shades: {
      "50": "#ECF7F3",
      "100": "#D4EDE4",
      "200": "#BBE0D3",
      "300": "#97D2BD",
      "400": "#66C1A1",
      "500": "#3EA782",
      "600": "#2B8867",
      "700": "#206A50",
      "800": "#1B523F",
      "900": "#163F31",
      "950": "#0C271E",
    },
  },
  {
    key: "peach",
    name: "Peach",
    category: "editorial",
    description: "Warm apricot peach (#F79D78) to terracotta clay",
    shades: {
      "50": "#FEF2EC",
      "100": "#FDE1D4",
      "200": "#FBBC9F",
      "300": "#F79D78",
      "400": "#EF7D52",
      "500": "#E35B2B",
      "600": "#BE441C",
      "700": "#973517",
      "800": "#752B15",
      "900": "#592313",
      "950": "#37140A",
    },
  },
];

export const TAILWIND_SCALES: NamedColorScale[] = [
  {
    key: "zinc",
    name: "Zinc",
    category: "neutral",
    description: "Cool industrial neutral gray (shadcn default)",
    shades: {
      "50": "#FAFAFA", "100": "#F4F4F5", "200": "#E4E4E7", "300": "#D4D4D8", "400": "#A1A1AA",
      "500": "#71717A", "600": "#52525B", "700": "#3F3F46", "800": "#27272A", "900": "#18181B", "950": "#09090B",
    },
  },
  {
    key: "slate",
    name: "Slate",
    category: "neutral",
    description: "Bluish slate gray for technical dashboards",
    shades: {
      "50": "#F8FAFC", "100": "#F1F5F9", "200": "#E2E8F0", "300": "#CBD5E1", "400": "#94A3B8",
      "500": "#64748B", "600": "#475569", "700": "#334155", "800": "#1E293B", "900": "#0F172A", "950": "#020617",
    },
  },
  {
    key: "neutral",
    name: "Neutral",
    category: "neutral",
    description: "Pure achromatic gray without color undertones",
    shades: {
      "50": "#FAFAFA", "100": "#F5F5F5", "200": "#E5E5E5", "300": "#D4D4D4", "400": "#A3A3A3",
      "500": "#737373", "600": "#525252", "700": "#404040", "800": "#262626", "900": "#171717", "950": "#0A0A0A",
    },
  },
  {
    key: "stone",
    name: "Stone",
    category: "neutral",
    description: "Warm organic stone gray for editorial products",
    shades: {
      "50": "#FAFAF9", "100": "#F5F5F4", "200": "#E7E5E4", "300": "#D6D3D1", "400": "#A8A29E",
      "500": "#78716C", "600": "#57534E", "700": "#44403C", "800": "#292524", "900": "#1C1917", "950": "#0C0A09",
    },
  },
  {
    key: "gray",
    name: "Gray",
    category: "neutral",
    description: "Balanced standard UI gray",
    shades: {
      "50": "#F9FAFB", "100": "#F3F4F6", "200": "#E5E7EB", "300": "#D1D5DB", "400": "#9CA3AF",
      "500": "#6B7280", "600": "#4B5563", "700": "#374151", "800": "#1F2937", "900": "#111827", "950": "#030712",
    },
  },
  {
    key: "red",
    name: "Red",
    category: "vibrant",
    description: "Semantic red for critical alerts and destructive actions",
    shades: {
      "50": "#FEF2F2", "100": "#FEE2E2", "200": "#FECACA", "300": "#FCA5A5", "400": "#F87171",
      "500": "#EF4444", "600": "#DC2626", "700": "#B91C1C", "800": "#991B1B", "900": "#7F1D1D", "950": "#450A0A",
    },
  },
  {
    key: "orange",
    name: "Orange",
    category: "vibrant",
    description: "Vibrant orange for warm highlights and indicators",
    shades: {
      "50": "#FFF7ED", "100": "#FFEDD5", "200": "#FED7AA", "300": "#FDBA74", "400": "#FB923C",
      "500": "#F97316", "600": "#EA580C", "700": "#C2410C", "800": "#9A3412", "900": "#7C2D12", "950": "#431407",
    },
  },
  {
    key: "amber",
    name: "Amber",
    category: "vibrant",
    description: "Golden amber for warnings and pending states",
    shades: {
      "50": "#FFFBEB", "100": "#FEF3C7", "200": "#FDE68A", "300": "#FCD34D", "400": "#FBBF24",
      "500": "#F59E0B", "600": "#D97706", "700": "#B45309", "800": "#92400E", "900": "#78350F", "950": "#451A03",
    },
  },
  {
    key: "yellow",
    name: "Yellow",
    category: "vibrant",
    description: "Bright yellow for highlights, badges, and notes",
    shades: {
      "50": "#FEFCE8", "100": "#FEF9C3", "200": "#FEF08A", "300": "#FDE047", "400": "#FACC15",
      "500": "#EAB308", "600": "#CA8A04", "700": "#A16207", "800": "#854D0E", "900": "#713F12", "950": "#422006",
    },
  },
  {
    key: "lime",
    name: "Lime",
    category: "vibrant",
    description: "Crisp lime green for creative accents",
    shades: {
      "50": "#F7FEE7", "100": "#ECFCCB", "200": "#D9F99D", "300": "#BEF264", "400": "#A3E635",
      "500": "#84CC16", "600": "#65A30D", "700": "#4D7C0F", "800": "#3F6212", "900": "#365314", "950": "#1A2E05",
    },
  },
  {
    key: "green",
    name: "Green",
    category: "vibrant",
    description: "Balanced green for confirmations and positive metrics",
    shades: {
      "50": "#F0FDF4", "100": "#DCFCE7", "200": "#BBF7D0", "300": "#86EFAC", "400": "#4ADE80",
      "500": "#22C55E", "600": "#16A34A", "700": "#15803D", "800": "#166534", "900": "#14532D", "950": "#052E16",
    },
  },
  {
    key: "emerald",
    name: "Emerald",
    category: "vibrant",
    description: "Refined emerald for success states and finance",
    shades: {
      "50": "#ECFDF5", "100": "#D1FAE5", "200": "#A7F3D0", "300": "#6EE7B7", "400": "#34D399",
      "500": "#10B981", "600": "#059669", "700": "#047857", "800": "#065F46", "900": "#064E3B", "950": "#022C22",
    },
  },
  {
    key: "teal",
    name: "Teal",
    category: "vibrant",
    description: "Calm teal for analytics and clinical interfaces",
    shades: {
      "50": "#F0FDFA", "100": "#CCFBF1", "200": "#99F6E4", "300": "#5EEAD4", "400": "#2DD4BF",
      "500": "#14B8A6", "600": "#0D9488", "700": "#0F766E", "800": "#115E59", "900": "#134E4A", "950": "#042F2E",
    },
  },
  {
    key: "cyan",
    name: "Cyan",
    category: "vibrant",
    description: "Luminous technical cyan for telemetry and AI",
    shades: {
      "50": "#ECFEFF", "100": "#CFFAFE", "200": "#A5F3FC", "300": "#67E8F9", "400": "#22D3EE",
      "500": "#06B6D4", "600": "#0891B2", "700": "#0E7490", "800": "#155E75", "900": "#164E63", "950": "#083344",
    },
  },
  {
    key: "sky",
    name: "Sky",
    category: "vibrant",
    description: "Clean sky blue for links and active states",
    shades: {
      "50": "#F0F9FF", "100": "#E0F2FE", "200": "#BAE6FD", "300": "#7DD3FC", "400": "#38BDF8",
      "500": "#0EA5E9", "600": "#0284C7", "700": "#0369A1", "800": "#075985", "900": "#0C4A6E", "950": "#082F49",
    },
  },
  {
    key: "blue",
    name: "Blue",
    category: "vibrant",
    description: "Universal blue for primary B2B actions and links",
    shades: {
      "50": "#EFF6FF", "100": "#DBEAFE", "200": "#BFDBFE", "300": "#93C5FD", "400": "#60A5FA",
      "500": "#3B82F6", "600": "#2563EB", "700": "#1D4ED8", "800": "#1E40AF", "900": "#1E3A8A", "950": "#172554",
    },
  },
  {
    key: "indigo",
    name: "Indigo",
    category: "vibrant",
    description: "Deep indigo for modern software products",
    shades: {
      "50": "#EEF2FF", "100": "#E0E7FF", "200": "#C7D2FE", "300": "#A5B4FC", "400": "#818CF8",
      "500": "#6366F1", "600": "#4F46E5", "700": "#4338CA", "800": "#3730A3", "900": "#312E81", "950": "#1E1B4B",
    },
  },
  {
    key: "violet",
    name: "Violet",
    category: "vibrant",
    description: "Modern violet for creative and AI workflows",
    shades: {
      "50": "#F5F3FF", "100": "#EDE9FE", "200": "#DDD6FE", "300": "#C4B5FD", "400": "#A78BFA",
      "500": "#8B5CF6", "600": "#7C3AED", "700": "#6D28D9", "800": "#5B21B6", "900": "#4C1D95", "950": "#2E1065",
    },
  },
  {
    key: "purple",
    name: "Purple",
    category: "vibrant",
    description: "Expressive purple for bold creative accents",
    shades: {
      "50": "#FAF5FF", "100": "#F3E8FF", "200": "#E9D5FF", "300": "#D8B4FE", "400": "#C084FC",
      "500": "#A855F7", "600": "#9333EA", "700": "#7E22CE", "800": "#6B21A8", "900": "#581C87", "950": "#3B0764",
    },
  },
  {
    key: "fuchsia",
    name: "Fuchsia",
    category: "vibrant",
    description: "Vibrant fuchsia for bold editorial accents",
    shades: {
      "50": "#FDF4FF", "100": "#FAE8FF", "200": "#F5D0FE", "300": "#F0ABFC", "400": "#E879F9",
      "500": "#D946EF", "600": "#C026D3", "700": "#A21CAF", "800": "#86198F", "900": "#701A75", "950": "#4A044E",
    },
  },
  {
    key: "pink",
    name: "Pink",
    category: "vibrant",
    description: "Warm contemporary pink for consumer brands",
    shades: {
      "50": "#FDF2F8", "100": "#FCE7F3", "200": "#FBCFE8", "300": "#F9A8D4", "400": "#F472B6",
      "500": "#EC4899", "600": "#DB2777", "700": "#BE185D", "800": "#9D174D", "900": "#831843", "950": "#500724",
    },
  },
  {
    key: "rose",
    name: "Rose",
    category: "vibrant",
    description: "Crisp crimson rose for highlighted actions",
    shades: {
      "50": "#FFF1F2", "100": "#FFE4E6", "200": "#FECDD3", "300": "#FDA4AF", "400": "#FB7185",
      "500": "#F43F5E", "600": "#E11D48", "700": "#BE123C", "800": "#9F1239", "900": "#881337", "950": "#4C0519",
    },
  },
];

export const ALL_COLOR_SCALES: NamedColorScale[] = [...EDITORIAL_SCALES, ...TAILWIND_SCALES];

/**
 * Ensures Primary CTA maintains >= 3:1 contrast against the target mode's canvas.
 * If a near-black primary is rendered on dark canvas (or near-white on light),
 * steps along the same scale until it passes >= 4.5:1 and picks readable foreground ink.
 */
export function resolveModePrimary(
  scale: ShadeEntry[],
  activeHex: string,
  activeFgHex: string,
  canvasHex: string,
  mode: "light" | "dark",
  darkInkHex = "#151617"
): { hex: string; hsl: string; fgHex: string; fgHsl: string; ratio: number; adapted: boolean } {
  const currentRatio = getContrastRatio(activeHex, canvasHex);
  if (currentRatio >= 3.0 || scale.length === 0) {
    return {
      hex: activeHex,
      hsl: hexToHslCss(activeHex),
      fgHex: activeFgHex,
      fgHsl: hexToHslCss(activeFgHex),
      ratio: currentRatio,
      adapted: false,
    };
  }

  const { r, g, b } = hexToRgb(activeHex);
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  const isAchromatic = spread < 24;

  const candidates =
    mode === "dark"
      ? [...scale].reverse().filter((e) => getRelativeLuminance(e.hex) > getRelativeLuminance(canvasHex))
      : [...scale].filter((e) => getRelativeLuminance(e.hex) < getRelativeLuminance(canvasHex));

  const best = isAchromatic
    ? scale[mode === "dark" ? 0 : scale.length - 1]
    : candidates.find((e) => getContrastRatio(e.hex, canvasHex) >= 4.5) ??
      candidates[candidates.length - 1] ??
      scale[mode === "dark" ? 0 : scale.length - 1];

  const pair = resolveAccessiblePair(best.hex, darkInkHex, "auto", 4.5);
  return {
    hex: pair.bgHex,
    hsl: hexToHslCss(pair.bgHex),
    fgHex: pair.fgHex,
    fgHsl: hexToHslCss(pair.fgHex),
    ratio: getContrastRatio(pair.bgHex, canvasHex),
    adapted: true,
  };
}
