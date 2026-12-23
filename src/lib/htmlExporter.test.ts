import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import { generateScaleFromHex, resolveAccessiblePair } from "@/lib/colorEngine";
import { buildStandaloneHtmlDocument } from "@/lib/htmlExporter";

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

describe("htmlExporter", () => {
  it("generates a complete standalone HTML5 document with CSS tokens and system title", () => {
    const config: DesignSystemConfig = {
      ...DEFAULT_CONFIG,
      systemName: "Aurora Studio",
      mode: "light",
    };
    const scales = buildTestScales(config);

    const html = buildStandaloneHtmlDocument(config, scales, "full", undefined, "light");

    expect(html.trimStart().startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("<html lang=\"en\"");
    expect(html).toContain("<head>");
    expect(html).toContain("<style>");
    expect(html).toContain("<body>");
    expect(html).toContain("</html>");
    expect(html).toContain("Aurora Studio");
    expect(html).toContain("--primary:");
    expect(html).toContain("--background:");
  });

  it("applies dark mode class when resolvedMode is dark", () => {
    const config: DesignSystemConfig = {
      ...DEFAULT_CONFIG,
      mode: "dark",
    };
    const scales = buildTestScales(config);

    const html = buildStandaloneHtmlDocument(config, scales, "full", undefined, "dark");

    expect(html).toContain("class=\"dark\"");
  });

  it("supports tokens-only scope and includedComponentIds filtering", () => {
    const scales = buildTestScales(DEFAULT_CONFIG);

    const fullHtml = buildStandaloneHtmlDocument(
      DEFAULT_CONFIG,
      scales,
      "full",
      ["button", "badge"],
      "light"
    );
    const tokensHtml = buildStandaloneHtmlDocument(
      DEFAULT_CONFIG,
      scales,
      "tokens",
      undefined,
      "light"
    );

    expect(fullHtml).toContain("Button");
    expect(fullHtml).toContain("Badge");
    expect(tokensHtml.trimStart().startsWith("<!DOCTYPE html>")).toBe(true);
    expect(tokensHtml.length).toBeLessThan(fullHtml.length);
  });

  it("uses dark-mode resolved primary hex for compact badges and ambient glow", () => {
    const achromaticConfig: DesignSystemConfig = {
      ...DEFAULT_CONFIG,
      mode: "dark",
      primaryHex: "#171717",
      primaryStepUsed: "900",
      ambientGlow: "subtle",
    };
    const scales = buildTestScales(achromaticConfig);

    const html = buildStandaloneHtmlDocument(
      achromaticConfig,
      scales,
      "compact",
      undefined,
      "dark"
    );

    // Achromatic step 900 inverts to step 100 in dark mode rather than raw #171717
    expect(html).not.toContain(`Primary ${scales.primaryActiveHex}`);
    expect(html).not.toContain(`${scales.primaryActiveHex}14`);
  });
});
