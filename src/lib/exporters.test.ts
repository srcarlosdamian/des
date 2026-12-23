import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  sanitizePartialConfig,
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import { generateScaleFromHex, resolveAccessiblePair } from "@/lib/colorEngine";
import {
  buildExportArtifact,
  generateAgentRule,
  resolveExportGeometry,
  type ExportFormat,
  type ExportScope,
} from "@/lib/exporters";

function buildTestScales(config: DesignSystemConfig): ComputedScales {
  const primary = generateScaleFromHex(config.primaryHex);
  const secondary = generateScaleFromHex(config.secondaryHex);
  const tertiary = generateScaleFromHex(config.tertiaryHex);
  const neutral = generateScaleFromHex(config.neutralHex);
  const accent = generateScaleFromHex(config.accentHex);

  const darkInk = neutral[10].hex;
  const primaryBase =
    primary.find((s) => s.step === config.primaryStepUsed)?.hex ?? primary[5].hex;
  const secondaryBase =
    secondary.find((s) => s.step === config.secondaryStepUsed)?.hex ??
    secondary[5].hex;
  const tertiaryBase =
    tertiary.find((s) => s.step === config.tertiaryStepUsed)?.hex ??
    tertiary[3].hex;

  const pPair = resolveAccessiblePair(primaryBase, darkInk, config.primaryInkMode);
  const sPair = resolveAccessiblePair(
    secondaryBase,
    darkInk,
    config.secondaryInkMode
  );
  const tPair = resolveAccessiblePair(
    tertiaryBase,
    darkInk,
    config.tertiaryInkMode
  );

  return {
    primary,
    secondary,
    tertiary,
    neutral,
    accent,
    primaryActiveHex: pPair.bgHex,
    primaryForegroundHex: pPair.fgHex,
    primaryContrastRatio: pPair.ratio,
    secondaryActiveHex: sPair.bgHex,
    secondaryForegroundHex: sPair.fgHex,
    secondaryContrastRatio: sPair.ratio,
    tertiaryActiveHex: tPair.bgHex,
    tertiaryForegroundHex: tPair.fgHex,
    tertiaryContrastRatio: tPair.ratio,
  };
}

const ALL_FORMATS: ExportFormat[] = [
  "md",
  "html",
  "css",
  "json",
  "figma",
  "uid",
  "prompt",
];

describe("exporters", () => {
  describe("all 7 ExportFormat contracts", () => {
    const config: DesignSystemConfig = {
      ...DEFAULT_CONFIG,
      systemName: "Studio Core",
      colorCount: 3,
      textCase: "labels-upper",
    };
    const scales = buildTestScales(config);

    it.each(ALL_FORMATS)(
      "builds a valid artifact for format '%s'",
      (format) => {
        const artifact = buildExportArtifact(
          config,
          scales,
          format,
          "full",
          undefined,
          "light"
        );

        expect(artifact.filename.length).toBeGreaterThan(0);
        expect(artifact.mimeType.length).toBeGreaterThan(0);
        expect(artifact.formatLabel.length).toBeGreaterThan(0);
        expect(artifact.content.trim().length).toBeGreaterThan(0);
      }
    );

    it("produces structurally valid output for each format", () => {
      const md = buildExportArtifact(config, scales, "md", "full", undefined, "light");
      expect(md.filename).toBe("DESIGN.md");
      expect(md.content).toContain("Studio Core");
      expect(md.content).toContain("--primary:");

      const html = buildExportArtifact(config, scales, "html", "full", undefined, "light");
      expect(html.filename).toBe("studio-core-design-system.html");
      expect(html.content.trimStart().startsWith("<!DOCTYPE html>")).toBe(true);

      const css = buildExportArtifact(config, scales, "css", "full", undefined, "light");
      expect(css.filename).toBe("studio-core-tokens.css");
      expect(css.content).toContain(":root {");
      expect(css.content).toContain(".dark {");

      const json = buildExportArtifact(config, scales, "json", "full", undefined, "light");
      expect(json.filename).toBe("studio-core-tokens.json");
      const parsedJson = JSON.parse(json.content) as Record<string, unknown>;
      expect(parsedJson).toHaveProperty("colors");
      expect(parsedJson).toHaveProperty("typography");

      const figma = buildExportArtifact(config, scales, "figma", "full", undefined, "light");
      expect(figma.filename).toBe("studio-core-figma-tokens.json");
      const parsedFigma = JSON.parse(figma.content) as {
        $extensions: { "com.des.studio": { textCase: string } };
        core: Record<string, unknown>;
        light: Record<string, unknown>;
        dark: Record<string, unknown>;
      };
      expect(parsedFigma.$extensions["com.des.studio"].textCase).toBe("labels-upper");
      expect(parsedFigma).toHaveProperty("core");
      expect(parsedFigma).toHaveProperty("light");
      expect(parsedFigma).toHaveProperty("dark");

      const uid = buildExportArtifact(config, scales, "uid", "full", undefined, "light");
      expect(uid.filename).toBe("studio-core.uid");
      const parsedUid = JSON.parse(uid.content) as {
        id: string;
        name: string;
        config: Record<string, unknown>;
      };
      expect(parsedUid.id).toBe("studio-core");
      expect(parsedUid.name).toBe("Studio Core");
      expect(parsedUid.config.textCase).toBe("labels-upper");

      const prompt = buildExportArtifact(config, scales, "prompt", "full", undefined, "light");
      expect(prompt.filename).toBe("studio-core-ai-prompt.txt");
      expect(prompt.content).toContain("DESIGN SYSTEM: Studio Core");
      expect(prompt.content).toContain("Text case: labels-upper");
    });

    it.each<ExportScope>(["full", "tokens", "compact"])(
      "supports scope '%s' across md, css, json, and prompt exports",
      (scope) => {
        for (const format of ["md", "css", "json", "prompt"] as const) {
          const artifact = buildExportArtifact(
            config,
            scales,
            format,
            scope,
            ["button", "card"],
            "dark"
          );
          expect(artifact.content.trim().length).toBeGreaterThan(0);
        }
      }
    );
  });

  describe(".uid preset export and sanitizePartialConfig round-trip", () => {
    it("preserves all serialized config fields including textCase on round-trip", () => {
      const sourceConfig: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        systemName: "Roundtrip System",
        mode: "dark",
        presetMode: "dark",
        direction: "rtl",
        colorCount: 3,
        harmonyMode: "analogous",
        primaryHex: "#4F46E5",
        primaryStepUsed: "600",
        primaryInkMode: "light",
        adaptPrimaryStepInDark: true,
        secondaryHex: "#10B981",
        secondaryStepUsed: "500",
        secondaryInkMode: "dark",
        tertiaryHex: "#F59E0B",
        tertiaryStepUsed: "400",
        tertiaryInkMode: "auto",
        neutralHex: "#64748B",
        neutralTone: "obsidian",
        colorUsage: "expressive",
        canvasPureWhite: false,
        surfaceLightnessOffset: 4,
        displayFont: "Inter",
        bodyFont: "Inter",
        monoFont: "JetBrains Mono",
        headingWeight: "600",
        headingTracking: "-0.03em",
        baseFontSizePx: 15,
        textCase: "labels-upper",
        borderMode: "all",
        borderCards: true,
        borderControls: true,
        borderButtons: false,
        borderBadges: true,
        borderTables: true,
        borderContrast: "high",
        inputVariant: "filled-underline",
        density: "compact",
        scrollbarStyle: "thin",
        controlRadiusPx: 12,
        buttonRadiusPx: 9999,
        cardRadiusPx: 20,
        borderWidthPx: 2,
        surfaceStyle: "outline",
        fillCards: true,
        fillInputs: false,
        fillBadges: true,
        fillTables: false,
        hasShadow: true,
        shadowCards: true,
        shadowControls: false,
        shadowInputs: true,
        shadowPopovers: true,
        shadowSize: "md",
        shadowStrength: "strong",
        materialMode: "glass",
        materialCards: true,
        materialButtons: false,
        materialPopovers: true,
        glassBlurPx: 22,
        glassOpacity: "dense",
        buttonFillStyle: "ai-aurora",
        buttonGlow: "vivid",
        gradientAngle: "180deg",
        specularRim: "crisp",
        ambientGlow: "aurora",
        iconLibrary: "phosphor",
        iconStyle: "solid",
        iconStrokeWidth: 2,
        phosphorWeight: "bold",
        iconSizePx: 18,
        iconCategory: "all",
        iconContainerStyle: "circle",
      };

      const scales = buildTestScales(sourceConfig);
      const artifact = buildExportArtifact(
        sourceConfig,
        scales,
        "uid",
        "full",
        undefined,
        "dark"
      );

      const parsed = JSON.parse(artifact.content) as {
        config: Record<string, unknown>;
      };
      const sanitized = sanitizePartialConfig(parsed.config);

      // Every key serialized into the .uid config must survive sanitizePartialConfig unchanged
      for (const [key, exportedValue] of Object.entries(parsed.config)) {
        if (exportedValue === undefined) continue;
        expect(
          sanitized[key as keyof DesignSystemConfig],
          `Field "${key}" was dropped or altered during sanitizePartialConfig`
        ).toEqual(exportedValue);
      }

      // Explicitly assert textCase is preserved end-to-end
      expect(parsed.config.textCase).toBe("labels-upper");
      expect(sanitized.textCase).toBe("labels-upper");
      expect(sanitized.buttonRadiusPx).toBe(9999);
      expect(sanitized.tertiaryHex).toBe("#F59E0B");
    });

    it("omits secondary/tertiary keys when colorCount is 1 and defaults textCase to natural", () => {
      const monoConfig: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        colorCount: 1,
        textCase: undefined,
      };
      const scales = buildTestScales(monoConfig);
      const artifact = buildExportArtifact(
        monoConfig,
        scales,
        "uid",
        "full",
        undefined,
        "light"
      );

      const parsed = JSON.parse(artifact.content) as {
        config: Record<string, unknown>;
      };
      const sanitized = sanitizePartialConfig(parsed.config);

      expect(parsed.config).not.toHaveProperty("secondaryHex");
      expect(parsed.config).not.toHaveProperty("tertiaryHex");
      expect(parsed.config.textCase).toBe("natural");
      expect(sanitized.textCase).toBe("natural");
    });
  });

  describe("mode-aware geometry and agent rules exports", () => {
    it("gates per-surface shadows in resolveExportGeometry when flags are false", () => {
      const config: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        hasShadow: true,
        shadowInputs: false,
        shadowControls: false,
        shadowCards: false,
        shadowPopovers: false,
      };

      const { shadows } = resolveExportGeometry(config, "light");
      expect(shadows.input).toBe("none");
      expect(shadows.control).toBe("none");
      expect(shadows.card).toBe("none");
      expect(shadows.raised).toBe("none");
      expect(shadows.elevated).toBe("none");
      expect(shadows.floating).toBe("none");
      expect(shadows.modal).toBe("none");
    });

    it("uses dark-mode resolved primary colors in generateAgentRule", () => {
      const achromaticConfig: DesignSystemConfig = {
        ...DEFAULT_CONFIG,
        mode: "dark",
        primaryHex: "#171717",
        primaryStepUsed: "900",
      };
      const scales = buildTestScales(achromaticConfig);

      const rules = generateAgentRule(
        achromaticConfig,
        scales,
        "agents",
        "dark"
      );

      expect(rules).not.toContain(`Primary \`${scales.primaryActiveHex}\``);
    });
  });
});
