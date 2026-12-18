import type { DesignSystemConfig } from "@/context/DesignSystemContext";
import { getRelativeLuminance } from "./colorEngine";

export interface ImportSummary {
  detected: string[];
  autoFilled: string[];
  ignoredCount: number;
}

export interface CssImportResult {
  ok: boolean;
  name?: string;
  patch?: Partial<DesignSystemConfig>;
  summary?: ImportSummary;
  error?: string;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hslToHex(h: number, sPct: number, lPct: number): string {
  const hNorm = ((h % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hNorm < 60) [r, g, b] = [c, x, 0];
  else if (hNorm < 120) [r, g, b] = [x, c, 0];
  else if (hNorm < 180) [r, g, b] = [0, c, x];
  else if (hNorm < 240) [r, g, b] = [0, x, c];
  else if (hNorm < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function oklchToHex(lRaw: number, c: number, hDeg: number): string {
  const L = lRaw > 1 ? lRaw / 100 : lRaw;
  const hRad = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  const rLin = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const gLin = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bLin = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;

  const toSrgb = (u: number) => {
    const clamped = Math.max(0, Math.min(1, u));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };
  return rgbToHex(toSrgb(rLin) * 255, toSrgb(gLin) * 255, toSrgb(bLin) * 255);
}

/**
 * Converts #HEX, rgb(), hsl(), bare shadcn HSL (`220 60% 43%`), or oklch() into #RRGGBB.
 */
export function parseCssColorToHex(rawValue: string): string | null {
  const val = rawValue.replace(/\/\*[\s\S]*?\*\//g, "").trim();
  if (!val) return null;

  const hexMatch = val.match(/^#([0-9a-fA-F]{3,8})\b/);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
    }
    if (h.length >= 6) {
      return `#${h.slice(0, 6)}`.toUpperCase();
    }
  }

  const oklchMatch = val.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?/i);
  if (oklchMatch) {
    const lStr = oklchMatch[1];
    const lNum = lStr.endsWith("%") ? parseFloat(lStr) / 100 : parseFloat(lStr);
    return oklchToHex(lNum, parseFloat(oklchMatch[2]), parseFloat(oklchMatch[3]));
  }

  const hslMatch = val.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/i);
  if (hslMatch) {
    return hslToHex(parseFloat(hslMatch[1]), parseFloat(hslMatch[2]), parseFloat(hslMatch[3]));
  }

  const rgbMatch = val.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgbMatch) {
    return rgbToHex(parseFloat(rgbMatch[1]), parseFloat(rgbMatch[2]), parseFloat(rgbMatch[3]));
  }

  // Shadcn v3 bare HSL triplet: `221.2 83.2% 53.3%`
  const bareHsl = val.match(/^([\d.]+)(?:deg)?\s+([\d.]+)%\s+([\d.]+)%/i);
  if (bareHsl) {
    return hslToHex(parseFloat(bareHsl[1]), parseFloat(bareHsl[2]), parseFloat(bareHsl[3]));
  }

  return null;
}

function parseLengthPx(rawValue: string): number | null {
  const val = rawValue.trim().toLowerCase();
  if (val === "0") return 0;
  const px = val.match(/^([\d.]+)px$/);
  if (px) return Math.round(parseFloat(px[1]));
  const rem = val.match(/^([\d.]+)rem$/);
  if (rem) return Math.round(parseFloat(rem[1]) * 16);
  return null;
}

function parseFirstFont(rawValue: string): string | null {
  const first = rawValue.split(",")[0]?.replace(/['"]/g, "").trim();
  if (!first || /^(ui-sans-serif|system-ui|sans-serif|serif|monospace|inherit)$/i.test(first)) {
    return null;
  }
  return first;
}

function extractCssVars(cssText: string): {
  rootVars: Record<string, string>;
  darkVars: Record<string, string>;
  totalVars: number;
} {
  const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const rootVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};
  let totalVars = 0;

  // Match selector blocks like `:root { ... }`, `.dark { ... }`, `@theme { ... }`
  const blockRegex = /([^{}]+)\{([^{}]+)\}/g;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(clean)) !== null) {
    const selector = match[1].trim().toLowerCase();
    const body = match[2];
    const target = selector.includes(".dark") || selector.includes("data-theme=\"dark\"")
      ? darkVars
      : rootVars;

    const varRegex = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
    let vm: RegExpExecArray | null;
    while ((vm = varRegex.exec(body)) !== null) {
      target[vm[1].toLowerCase()] = vm[2].trim();
      totalVars += 1;
    }
  }

  // Fallback: raw `--var: val;` lines without braces
  if (totalVars === 0) {
    const varRegex = /(--[a-z0-9-]+)\s*:\s*([^;\n]+);?/gi;
    let vm: RegExpExecArray | null;
    while ((vm = varRegex.exec(clean)) !== null) {
      rootVars[vm[1].toLowerCase()] = vm[2].trim();
      totalVars += 1;
    }
  }

  return { rootVars, darkVars, totalVars };
}

function resolveVarColor(
  vars: Record<string, string>,
  keys: string[]
): string | null {
  for (const k of keys) {
    const raw = vars[k];
    if (!raw) continue;
    // Follow simple var(--other-var) references once
    const ref = raw.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
    const resolved = ref ? vars[ref[1].toLowerCase()] : raw;
    if (!resolved) continue;
    const hex = parseCssColorToHex(resolved);
    if (hex) return hex;
  }
  return null;
}

/**
 * Best-effort interpreter for Tailwind v3/v4 `globals.css`, shadcn CSS, or `DESIGN.md`.
 * Maps recognized tokens, auto-completes missing ones, and safely ignores unknown rules.
 */
export function parseCssOrDesignMd(raw: string): CssImportResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Paste CSS, DESIGN.md, or JSON before importing." };
  }

  const patch: Partial<DesignSystemConfig> = {};
  const detected: string[] = [];
  const autoFilled: string[] = [];
  let name: string | undefined;
  let usedKeys = 0;

  // 1. Parse YAML frontmatter from DESIGN.md if present
  const fmMatch = trimmed.match(/^---\s*\n([\s\S]*?)\n---/);
  if (fmMatch) {
    const fm = fmMatch[1];
    const grab = (key: string) => {
      const m = fm.match(new RegExp(`^\\s*${key}:\\s*["']?([^"'\\n]+)["']?`, "m"));
      return m ? m[1].trim() : undefined;
    };
    const fmName = grab("name");
    if (fmName) {
      name = fmName;
      patch.systemName = fmName;
      detected.push(`Name: ${fmName}`);
    }
    const fmMode = grab("default_mode");
    if (fmMode === "light" || fmMode === "dark") {
      patch.mode = fmMode;
      detected.push(`Mode: ${fmMode}`);
    }
    const fmUsage = grab("color_usage");
    if (fmUsage === "minimal" || fmUsage === "balanced" || fmUsage === "expressive") {
      patch.colorUsage = fmUsage;
    }
    const fmDisplay = grab("display");
    if (fmDisplay) patch.displayFont = fmDisplay;
    const fmBody = grab("body");
    if (fmBody) patch.bodyFont = fmBody;
    const fmMono = grab("mono");
    if (fmMono) patch.monoFont = fmMono;
    const fmPrimary = grab("primary");
    if (fmPrimary && /^#[0-9a-f]{6}$/i.test(fmPrimary)) {
      patch.primaryHex = fmPrimary.toUpperCase();
      patch.primaryScaleKey = "custom";
    }
    const fmSecondary = grab("secondary");
    if (fmSecondary && /^#[0-9a-f]{6}$/i.test(fmSecondary)) {
      patch.secondaryHex = fmSecondary.toUpperCase();
      patch.secondaryScaleKey = "custom";
      patch.colorCount = 2;
    }
    const fmTertiary = grab("tertiary");
    if (fmTertiary && /^#[0-9a-f]{6}$/i.test(fmTertiary)) {
      patch.tertiaryHex = fmTertiary.toUpperCase();
      patch.tertiaryScaleKey = "custom";
      patch.colorCount = 3;
    }
  }

  // 2. Parse CSS variables from `:root` / `.dark` / `@theme`
  const { rootVars, darkVars, totalVars } = extractCssVars(trimmed);
  const hasRoot = Object.keys(rootVars).length > 0;
  const activeVars = hasRoot ? rootVars : darkVars;

  if (totalVars === 0 && !fmMatch) {
    return {
      ok: false,
      error: "No CSS custom properties (--primary, --background, --radius...) or DESIGN.md tokens found.",
    };
  }

  const bgHex = resolveVarColor(activeVars, ["--background", "--color-background", "--bg"]);
  if (bgHex && !patch.mode) {
    const lum = getRelativeLuminance(bgHex);
    patch.mode = lum < 0.35 ? "dark" : "light";
    patch.canvasPureWhite = bgHex === "#FFFFFF";
    detected.push(`Mode: ${patch.mode}`);
    usedKeys++;
  } else if (!hasRoot && Object.keys(darkVars).length > 0 && !patch.mode) {
    patch.mode = "dark";
    detected.push("Mode: dark");
  }

  const primaryHex = resolveVarColor(activeVars, [
    "--primary",
    "--color-primary",
    "--brand",
    "--primary-600",
    "--primary-500",
  ]);
  if (primaryHex && !patch.primaryHex) {
    patch.primaryHex = primaryHex;
    patch.primaryScaleKey = "custom";
    usedKeys++;
  }
  if (patch.primaryHex) {
    detected.push(`Primary: ${patch.primaryHex}`);
  } else {
    autoFilled.push("Primary palette");
  }

  const secondaryHex = resolveVarColor(activeVars, ["--secondary", "--color-secondary"]);
  const mutedHex = resolveVarColor(activeVars, ["--muted", "--color-muted"]);
  if (
    secondaryHex &&
    !patch.secondaryHex &&
    secondaryHex !== mutedHex &&
    secondaryHex !== primaryHex
  ) {
    patch.secondaryHex = secondaryHex;
    patch.secondaryScaleKey = "custom";
    patch.colorCount = 2;
    detected.push(`Secondary: ${secondaryHex}`);
    usedKeys++;
  } else if (!patch.secondaryHex) {
    autoFilled.push("Secondary");
  }

  const tertiaryHex = resolveVarColor(activeVars, ["--tertiary", "--color-tertiary"]);
  if (tertiaryHex && !patch.tertiaryHex) {
    patch.tertiaryHex = tertiaryHex;
    patch.tertiaryScaleKey = "custom";
    patch.colorCount = 3;
    detected.push(`Tertiary: ${tertiaryHex}`);
    usedKeys++;
  }

  const radiusRaw =
    activeVars["--radius-control"] ||
    activeVars["--radius-button"] ||
    activeVars["--radius"];
  if (radiusRaw) {
    const px = parseLengthPx(radiusRaw);
    if (px !== null) {
      patch.controlRadiusPx = px;
      patch.buttonRadiusPx = px;
      detected.push(`Radius: ${px}px`);
      usedKeys++;
    }
  } else {
    autoFilled.push("Radius");
  }

  const cardRadiusRaw = activeVars["--radius-card"];
  if (cardRadiusRaw) {
    const px = parseLengthPx(cardRadiusRaw);
    if (px !== null) {
      patch.cardRadiusPx = px;
      usedKeys++;
    }
  } else if (patch.controlRadiusPx !== undefined) {
    patch.cardRadiusPx = Math.min(24, Math.max(patch.controlRadiusPx, patch.controlRadiusPx + 4));
  }

  const fontDisplay = activeVars["--font-display"] && parseFirstFont(activeVars["--font-display"]);
  const fontSans =
    (activeVars["--font-sans"] || activeVars["--font-body"]) &&
    parseFirstFont(activeVars["--font-sans"] || activeVars["--font-body"]);
  const fontMono = activeVars["--font-mono"] && parseFirstFont(activeVars["--font-mono"]);

  if (fontDisplay && !patch.displayFont) {
    patch.displayFont = fontDisplay;
    usedKeys++;
  }
  if (fontSans && !patch.bodyFont) {
    patch.bodyFont = fontSans;
    if (!patch.displayFont) patch.displayFont = fontSans;
    usedKeys++;
  }
  if (fontMono && !patch.monoFont) {
    patch.monoFont = fontMono;
    usedKeys++;
  }
  if (patch.displayFont || patch.bodyFont) {
    detected.push(`Font: ${patch.displayFont || patch.bodyFont}`);
  } else {
    autoFilled.push("Typography");
  }

  const shadowRaw = activeVars["--shadow-card"] || activeVars["--shadow-control"];
  if (shadowRaw) {
    if (shadowRaw === "none" || shadowRaw.includes("0 0 #0000")) {
      patch.hasShadow = false;
      detected.push("Shadows: Flat");
    } else {
      patch.hasShadow = true;
      detected.push("Shadows: On");
    }
    usedKeys++;
  } else {
    autoFilled.push("Shadows");
  }

  const borderWRaw = activeVars["--border-width"];
  if (borderWRaw) {
    const bw = parseLengthPx(borderWRaw);
    if (bw !== null) {
      patch.borderWidthPx = bw;
      patch.borderMode = bw === 0 ? "none" : "all";
      usedKeys++;
    }
  } else {
    autoFilled.push("Borders");
  }

  const ignoredCount = Math.max(0, totalVars - usedKeys);
  if (detected.length === 0) {
    return {
      ok: false,
      error: "Could not map any recognizable color, font, or radius tokens from this input.",
    };
  }

  return {
    ok: true,
    name: name || "Imported CSS",
    patch,
    summary: { detected, autoFilled, ignoredCount },
  };
}
