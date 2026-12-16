import { describe, expect, it } from "vitest";
import {
  ALL_COLOR_SCALES,
  SHADE_STEPS,
  clampNeutralHex,
  deriveHarmonyHexes,
  generateScaleFromHex,
  getContrastRatio,
  getRelativeLuminance,
  hexToHslCss,
  hexToHslTuple,
  hexToRgb,
  hslToHex,
  isLightHex,
  resolveAccessiblePair,
  rgbToHex,
} from "@/lib/colorEngine";

describe("colorEngine", () => {
  describe("hex and RGB/HSL conversions", () => {
    it("parses 6-digit and 3-digit hex strings and falls back on invalid input", () => {
      expect(hexToRgb("#FF00AA")).toEqual({ r: 255, g: 0, b: 170 });
      expect(hexToRgb("#f0a")).toEqual({ r: 255, g: 0, b: 170 });
      expect(hexToRgb("not-a-hex")).toEqual({ r: 100, g: 103, b: 189 });
    });

    it("clamps and formats RGB channels to uppercase hex", () => {
      expect(rgbToHex(255, 128, 0)).toBe("#FF8000");
      expect(rgbToHex(-10, 300, 15.6)).toBe("#00FF10");
    });

    it("round-trips primary colors between hex and HSL", () => {
      expect(hexToHslTuple("#FF0000")).toEqual({ h: 0, s: 100, l: 50 });
      expect(hexToHslTuple("#00FF00")).toEqual({ h: 120, s: 100, l: 50 });
      expect(hexToHslTuple("#0000FF")).toEqual({ h: 240, s: 100, l: 50 });
      expect(hexToHslTuple("#FFFFFF")).toEqual({ h: 0, s: 0, l: 100 });
      expect(hexToHslTuple("#000000")).toEqual({ h: 0, s: 0, l: 0 });

      expect(hslToHex(0, 100, 50)).toBe("#FF0000");
      expect(hslToHex(120, 100, 50)).toBe("#00FF00");
      expect(hslToHex(240, 100, 50)).toBe("#0000FF");
      expect(hexToHslCss("#5B5DF1")).toMatch(/^\d+ \d+% \d+%$/);
    });

    it("clamps neutral saturation without altering low-saturation colors", () => {
      expect(clampNeutralHex("#71717A")).toBe("#71717A");
      const clamped = clampNeutralHex("#FF0000", 12);
      expect(hexToHslTuple(clamped).s).toBeLessThanOrEqual(12);
    });
  });

  describe("WCAG luminance, contrast ratios, and accessible pairs", () => {
    it("computes WCAG 2.1 luminance and contrast ratios accurately", () => {
      expect(getRelativeLuminance("#000000")).toBeCloseTo(0, 5);
      expect(getRelativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
      expect(getContrastRatio("#000000", "#FFFFFF")).toBe(21);
      expect(getContrastRatio("#5B5DF1", "#5B5DF1")).toBe(1);
      expect(isLightHex("#FFFFFF")).toBe(true);
      expect(isLightHex("#111111")).toBe(false);
    });

    it("selects an accessible foreground without adjusting high-contrast pairs", () => {
      const pair = resolveAccessiblePair("#111827", "#09090B", "auto", 4.5);
      expect(pair.fgHex).toBe("#FFFFFF");
      expect(pair.adjusted).toBe(false);
      expect(pair.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it("adjusts background lightness to meet WCAG AA when contrast is too low", () => {
      const pair = resolveAccessiblePair("#94A3B8", "#0F172A", "light", 4.5);
      expect(pair.fgHex).toBe("#FFFFFF");
      expect(pair.adjusted).toBe(true);
      expect(pair.ratio).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe("color harmonies and shade scales", () => {
    it("derives valid hex colors for every non-manual harmony mode", () => {
      const modes = [
        "tonal",
        "analogous",
        "split-complementary",
        "triadic",
      ] as const;

      for (const mode of modes) {
        const result = deriveHarmonyHexes("#5B5DF1", mode);
        expect(result.secondaryHex).toMatch(/^#[0-9A-F]{6}$/);
        expect(result.tertiaryHex).toMatch(/^#[0-9A-F]{6}$/);
      }
    });

    it("generates a full 50-950 scale with monotonic luminance for arbitrary hex colors", () => {
      const scale = generateScaleFromHex("#3B7A57");
      expect(scale.map((entry) => entry.step)).toEqual(SHADE_STEPS);
      for (const entry of scale) {
        expect(entry.hex).toMatch(/^#[0-9A-F]{6}$/);
        expect(entry.hsl).toMatch(/^\d+ \d+% \d+%$/);
      }
      expect(getRelativeLuminance(scale[0].hex)).toBeGreaterThan(
        getRelativeLuminance(scale[scale.length - 1].hex)
      );
    });

    it("preserves exact curated and preset scales when provided or matched", () => {
      const indigo = ALL_COLOR_SCALES.find((s) => s.key === "indigo");
      expect(indigo).toBeDefined();

      const matched = generateScaleFromHex(indigo!.shades["500"]);
      expect(matched.map((e) => e.hex)).toEqual(
        SHADE_STEPS.map((step) => indigo!.shades[step])
      );

      const explicit = generateScaleFromHex("#000000", indigo!.shades);
      expect(explicit.map((e) => e.hex)).toEqual(
        SHADE_STEPS.map((step) => indigo!.shades[step])
      );
    });
  });
});
