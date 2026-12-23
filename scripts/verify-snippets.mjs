import { build } from "esbuild";
import { rm, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const FORBIDDEN_PATTERNS = [
  { name: "Des-internal ds-* class", regex: /\bds-[a-z0-9-]+/i },
  { name: "Des-internal *-soft color utility", regex: /\b(?:bg|text|border|ring)-[a-z0-9-]+-soft(?:\/\d+)?\b/i },
  { name: "Hardcoded bg-red-600", regex: /\bbg-red-600\b/ },
  { name: "Placeholder Trigger button", regex: /Trigger\s+[A-Z][A-Za-z0-9]*/ },
];

const FORBIDDEN_VISIBLE_TOKEN_WORDS = [
  "filled-underline",
  "outline-box",
  "labels-upper",
  "ui-upper",
  "gradient-tonal",
  "gradient-blend",
  "ai-aurora",
  "gradient-border",
  "gradient-soft",
  "materialMode",
  "surfaceStyle",
  "buttonFillStyle",
  "controlRadiusPx",
  "cardRadiusPx",
];

function stripJsxAttributes(code) {
  // Remove className="...", className={`...`}, and other double-quoted attributes to inspect visible UI text
  return code
    .replace(/className=\{`[^`]*`\}/g, "")
    .replace(/className="[^"]*"/g, "")
    .replace(/\b[a-zA-Z-]+="[^"]*"/g, "");
}

async function main() {
  const tempDir = await mkdtemp(path.join(tmpdir(), "des-verify-snippets-"));
  const outFile = path.join(tempDir, "bundle.mjs");

  try {
    await build({
      stdin: {
        contents: `
          export { ALL_CATALOG_ITEMS } from "./src/components/ds/CatalogRegistry";
          export {
            SNIPPET_MANIFEST,
            buildComponentSnippetAsync,
          } from "./src/lib/snippets/index";
          export { resolvePortableTokens } from "./src/lib/snippets/tokens";
        `,
        resolveDir: repoRoot,
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "node",
      outfile: outFile,
      alias: {
        "@": path.join(repoRoot, "src"),
      },
      logLevel: "silent",
    });

    const mod = await import(pathToFileURL(outFile).href);
    const { ALL_CATALOG_ITEMS, SNIPPET_MANIFEST, buildComponentSnippetAsync } = mod;

    const baseConfig = {
      systemName: "Des",
      presetId: "custom",
      mode: "preset",
      presetMode: "light",
      language: "en",
      direction: "ltr",
      colorCount: 2,
      harmonyMode: "manual",
      primaryScaleKey: "custom",
      primaryHex: "#5B5DF1",
      primaryStepUsed: "500",
      primaryInkMode: "light",
      secondaryScaleKey: "custom",
      secondaryHex: "#308266",
      secondaryStepUsed: "500",
      secondaryInkMode: "light",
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
      displayFont: "Sora",
      bodyFont: "Archivo",
      monoFont: "JetBrains Mono",
      headingWeight: "500",
      headingTracking: "-0.02em",
      baseFontSizePx: 16,
      textCase: "natural",
      borderMode: "all",
      controlRadiusPx: 8,
      buttonRadiusPx: 8,
      cardRadiusPx: 16,
      borderWidthPx: 1,
      inputVariant: "outline-box",
      density: "comfortable",
      surfaceStyle: "flat",
      hasShadow: false,
      shadowSize: "sm",
      shadowStrength: "soft",
      materialMode: "matte",
      glassBlurPx: 14,
      glassOpacity: "balanced",
      buttonFillStyle: "solid",
      buttonGlow: "none",
      gradientAngle: "135deg",
      specularRim: "off",
      ambientGlow: "none",
      iconLibrary: "lucide",
      iconStyle: "outline",
      iconStrokeWidth: 1.75,
      phosphorWeight: "regular",
      iconSizePx: 18,
      iconCategory: "ui",
      iconContainerStyle: "none",
    };

    const presets = [
      { name: "matte-flat", config: { ...baseConfig } },
      {
        name: "glass-balanced",
        config: {
          ...baseConfig,
          materialMode: "glass",
          glassBlurPx: 14,
          glassOpacity: "balanced",
          hasShadow: true,
          shadowSize: "md",
        },
      },
      {
        name: "liquid-sheer",
        config: {
          ...baseConfig,
          materialMode: "liquid",
          glassBlurPx: 22,
          glassOpacity: "sheer",
          buttonFillStyle: "glass",
        },
      },
      {
        name: "tonal-compact",
        config: {
          ...baseConfig,
          surfaceStyle: "tonal",
          density: "compact",
          borderWidthPx: 2,
          controlRadiusPx: 4,
          buttonRadiusPx: 4,
          cardRadiusPx: 10,
          inputVariant: "filled-underline",
          buttonFillStyle: "gradient-soft",
        },
      },
      {
        name: "uppercase-spacious",
        config: {
          ...baseConfig,
          surfaceStyle: "outline",
          textCase: "ui-upper",
          density: "spacious",
          hasShadow: true,
          shadowSize: "hard",
          buttonFillStyle: "ai-aurora",
          inputVariant: "bevel",
        },
      },
      {
        name: "lowercase-labels",
        config: {
          ...baseConfig,
          textCase: "lowercase",
          borderWidthPx: 0,
          controlRadiusPx: 999,
          buttonRadiusPx: 999,
          cardRadiusPx: 24,
        },
      },
    ];

    const violations = [];
    const manifestKeys = Object.keys(SNIPPET_MANIFEST);

    if (manifestKeys.length !== ALL_CATALOG_ITEMS.length) {
      violations.push(
        `Manifest count (${manifestKeys.length}) !== ALL_CATALOG_ITEMS count (${ALL_CATALOG_ITEMS.length})`
      );
    }

    for (const item of ALL_CATALOG_ITEMS) {
      if (!(item.id in SNIPPET_MANIFEST)) {
        violations.push(`Catalog item "${item.id}" is missing from SNIPPET_MANIFEST`);
        continue;
      }

      const outputsByPreset = new Map();
      for (const preset of presets) {
        const code = await buildComponentSnippetAsync(item.id, preset.config);
        outputsByPreset.set(preset.name, code);

        if (!code || !code.includes("export function Example")) {
          violations.push(`[${item.id} / ${preset.name}] Invalid or empty React component output`);
          continue;
        }

        for (const rule of FORBIDDEN_PATTERNS) {
          const match = code.match(rule.regex);
          if (match) {
            violations.push(
              `[${item.id} / ${preset.name}] Violated "${rule.name}": matched "${match[0]}"`
            );
          }
        }

        const visibleCopy = stripJsxAttributes(code);
        for (const tokenWord of FORBIDDEN_VISIBLE_TOKEN_WORDS) {
          if (visibleCopy.includes(tokenWord)) {
            violations.push(
              `[${item.id} / ${preset.name}] Literal token name "${tokenWord}" leaked into visible UI copy`
            );
          }
        }
      }

      // Spot-check that token changes affect generated output on representative components
      if (item.id === "card") {
        const glassOut = outputsByPreset.get("glass-balanced");
        const tonalOut = outputsByPreset.get("tonal-compact");
        const upperOut = outputsByPreset.get("uppercase-spacious");
        if (!glassOut.includes("bg-card/65") || !glassOut.includes("backdrop-blur-[14px]")) {
          violations.push(`[card / glass-balanced] Missing expected glass Tailwind utilities`);
        }
        if (!tonalOut.includes("bg-primary/10") || !tonalOut.includes("border-primary/20")) {
          violations.push(`[card / tonal-compact] Missing expected tonal Tailwind utilities`);
        }
        if (!upperOut.includes("uppercase tracking-wider")) {
          violations.push(`[card / uppercase-spacious] Missing expected uppercase utilities`);
        }
      }

      if (item.id === "alert-dialog") {
        const matteOut = outputsByPreset.get("matte-flat");
        if (!matteOut.includes("bg-destructive") || !matteOut.includes("text-destructive-foreground")) {
          violations.push(`[alert-dialog] Expected bg-destructive text-destructive-foreground`);
        }
      }
    }

    if (violations.length > 0) {
      console.error(`Snippet portability verification FAILED (${violations.length} violations):`);
      for (const v of violations) {
        console.error(`  - ${v}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log(
      `PASS: Verified ${ALL_CATALOG_ITEMS.length} catalog components across ${presets.length} token presets (${
        ALL_CATALOG_ITEMS.length * presets.length
      } rendered snippets) with 0 violations.`
    );
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
