import {
  computeShadows,
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import {
  getCssFontFamilyValue,
  getFontStylesheetUrls,
} from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { buildStandaloneHtmlDocument } from "@/lib/htmlExporter";

export type ExportFormat = "md" | "html" | "css" | "json" | "figma" | "uid" | "prompt";
export type ExportScope = "full" | "tokens" | "compact";
export type ExportDelivery = "download" | "copy" | "preview" | "share";

function getFallbackMode(config: DesignSystemConfig): "light" | "dark" {
  if (config.mode === "dark") return "dark";
  if (config.mode === "preset" && config.presetMode === "dark") return "dark";
  return "light";
}

export interface ExportArtifact {
  filename: string;
  mimeType: string;
  content: string;
  formatLabel: string;
}

export function slugifySystemName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "des-design-system"
  );
}

export function collectFontUrls(config: DesignSystemConfig): string[] {
  const urls = new Set<string>();
  for (const f of [config.displayFont, config.bodyFont, config.monoFont]) {
    for (const u of getFontStylesheetUrls(f)) {
      if (u) urls.add(u);
    }
  }
  return Array.from(urls);
}

const ICON_PACKAGE_MAP: Record<DesignSystemConfig["iconLibrary"], string> = {
  phosphor: "@phosphor-icons/react",
  lucide: "lucide-react",
  heroicons: "@heroicons/react",
  radix: "@radix-ui/react-icons",
  material: "react-icons/md",
  carbon: "@carbon/icons-react",
  remix: "@remixicon/react",
  tabler: "@tabler/icons-react",
  iconoir: "iconoir-react",
  ionicons: "react-icons/io5",
  octicons: "react-icons/go",
  bootstrap: "react-icons/bs",
};

function resolveExportGeometry(
  config: DesignSystemConfig,
  resolvedMode?: "light" | "dark"
) {
  const isDark = (resolvedMode ?? getFallbackMode(config)) === "dark";
  const effectiveBorderMode =
    config.borderMode === "none" || config.borderWidthPx === 0
      ? "none"
      : config.borderMode;
  const effectiveWidthPx = config.borderWidthPx > 0 ? config.borderWidthPx : 1;
  const activeWidth = effectiveBorderMode === "subtle" ? 0.5 : effectiveWidthPx;
  const surfaceBorderPx =
    config.borderCards !== undefined
      ? config.borderCards
        ? activeWidth
        : 0
      : effectiveBorderMode === "all" || effectiveBorderMode === "surfaces"
      ? effectiveWidthPx
      : effectiveBorderMode === "subtle"
      ? 0.5
      : 0;
  const controlBorderPx =
    config.borderControls !== undefined
      ? config.borderControls
        ? activeWidth
        : 0
      : effectiveBorderMode === "none" || effectiveBorderMode === "surfaces"
      ? 0
      : effectiveBorderMode === "subtle"
      ? 0.5
      : effectiveWidthPx;
  const shadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    isDark,
    surfaceBorderPx > 0
  );
  return {
    effectiveBorderMode,
    effectiveWidthPx,
    surfaceBorderPx,
    controlBorderPx,
    shadows,
  };
}

export function generateCssTokens(
  config: DesignSystemConfig,
  scales: ComputedScales,
  compact = false,
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const fontUrls = collectFontUrls(config);
  const { surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config, mode);
  const darkShadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    true,
    surfaceBorderPx > 0
  );

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries
      .map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`)
      .join("\n");

  const importsBlock =
    fontUrls.length > 0
      ? `${fontUrls.map((u) => `@import url("${u}");`).join("\n")}\n\n`
      : "";

  const btnRadiusCss =
    (config.buttonRadiusPx ?? config.controlRadiusPx) === 9999
      ? "9999px"
      : `${config.buttonRadiusPx ?? config.controlRadiusPx}px`;
  const ctrlRadiusCss =
    config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`;

  if (compact) {
    return `${importsBlock}:root {
  --background: ${config.canvasPureWhite ? "0 0% 100%" : scales.neutral[0].hsl};
  --foreground: ${scales.neutral[10].hsl};
  --card: ${config.surfaceStyle === "tonal" ? scales.primary[0].hsl : "0 0% 100%"};
  --card-foreground: ${scales.neutral[10].hsl};
  --primary: ${scales.primaryActiveHex};
  --primary-foreground: ${scales.primaryForegroundHex};${
      config.colorCount >= 2
        ? `\n  --secondary: ${scales.secondaryActiveHex};\n  --secondary-foreground: ${scales.secondaryForegroundHex};`
        : ""
    }${
      config.colorCount === 3
        ? `\n  --tertiary: ${scales.tertiaryActiveHex};\n  --tertiary-foreground: ${scales.tertiaryForegroundHex};`
        : ""
    }
  --border: ${scales.neutral[2].hsl};
  --input: ${scales.neutral[2].hsl};
  --ring: ${scales.primary[4].hsl};
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-modal: ${shadows.modal};
  --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}
`;
  }

  return `${importsBlock}:root {
${cssVarsScale("primary", scales.primary)}${
    config.colorCount >= 2 ? `\n${cssVarsScale("secondary", scales.secondary)}` : ""
  }${
    config.colorCount === 3 ? `\n${cssVarsScale("tertiary", scales.tertiary)}` : ""
  }
${cssVarsScale("neutral", scales.neutral)}
  --background: ${config.canvasPureWhite ? "0 0% 100%" : "var(--neutral-50)"};
  --foreground: var(--neutral-950);
  --card: ${config.surfaceStyle === "tonal" ? "var(--primary-50)" : "0 0% 100%"};
  --card-foreground: var(--neutral-950);
  --popover: ${config.surfaceStyle === "tonal" ? "var(--primary-50)" : "0 0% 100%"};
  --popover-foreground: var(--neutral-950);
  --primary: var(--primary-${config.primaryStepUsed});
  --primary-foreground: ${scales.primaryForegroundHex};
  --secondary: ${
    config.colorCount >= 2
      ? `var(--secondary-${config.secondaryStepUsed})`
      : "var(--neutral-200)"
  };
  --secondary-foreground: ${config.colorCount >= 2 ? scales.secondaryForegroundHex : "var(--neutral-950)"};${
    config.colorCount === 3
      ? `\n  --tertiary: var(--tertiary-${config.tertiaryStepUsed});\n  --tertiary-foreground: ${scales.tertiaryForegroundHex};`
      : ""
  }
  --muted: var(--neutral-50);
  --muted-foreground: var(--neutral-600);
  --accent: var(--neutral-100);
  --accent-foreground: var(--neutral-950);
  --destructive: 4 74% 49%;
  --destructive-foreground: 0 0% 100%;
  --border: var(--neutral-200);
  --input: var(--neutral-200);
  --ring: var(--primary-400);
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${config.density ?? "comfortable"};
  --text-case: ${config.textCase ?? "natural"};
  --shadow-input: ${shadows.input};
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-raised: ${shadows.raised};
  --shadow-elevated: ${shadows.elevated};
  --shadow-modal: ${shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}

.dark {
  --background: var(--neutral-950);
  --foreground: var(--neutral-50);
  --card: ${config.surfaceStyle === "tonal" ? "var(--primary-950)" : "var(--neutral-900)"};
  --card-foreground: var(--neutral-50);
  --popover: ${config.surfaceStyle === "tonal" ? "var(--primary-950)" : "var(--neutral-900)"};
  --popover-foreground: var(--neutral-50);
  --muted: var(--neutral-800);
  --muted-foreground: var(--neutral-300);
  --accent: var(--neutral-800);
  --accent-foreground: var(--neutral-50);
  --border: var(--neutral-800);
  --input: var(--neutral-800);
  --shadow-control: ${darkShadows.control};
  --shadow-card: ${darkShadows.card};
  --shadow-modal: ${darkShadows.modal};
}

@theme inline {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-primary: hsl(var(--primary));
  --color-secondary: hsl(var(--secondary));
  --color-muted: hsl(var(--muted));
  --color-border: hsl(var(--border));
  --radius-control: var(--radius);
  --radius-button: var(--radius-button);
  --radius-card: var(--radius-card);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
}
`;
}

export function generateJsonTokens(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: ExportScope = "full",
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const slug = slugifySystemName(config.systemName);
  const { effectiveBorderMode, surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config, mode);
  const toScaleObj = (arr: typeof scales.primary) =>
    Object.fromEntries(arr.map((s) => [s.step, s.hex]));

  const payload: Record<string, unknown> = {
    name: config.systemName,
    slug,
    schema: "designmd/v2",
    mode,
    direction: config.direction,
    colors: {
      roles: config.colorCount,
      harmony: config.harmonyMode,
      active: {
        primary: scales.primaryActiveHex,
        primaryForeground: scales.primaryForegroundHex,
        ...(config.colorCount >= 2
          ? {
              secondary: scales.secondaryActiveHex,
              secondaryForeground: scales.secondaryForegroundHex,
            }
          : {}),
        ...(config.colorCount === 3
          ? {
              tertiary: scales.tertiaryActiveHex,
              tertiaryForeground: scales.tertiaryForegroundHex,
            }
          : {}),
      },
      ...(scope !== "compact"
        ? {
            scales: {
              primary: toScaleObj(scales.primary),
              ...(config.colorCount >= 2
                ? { secondary: toScaleObj(scales.secondary) }
                : {}),
              ...(config.colorCount === 3
                ? { tertiary: toScaleObj(scales.tertiary) }
                : {}),
              neutral: toScaleObj(scales.neutral),
            },
          }
        : {}),
    },
    typography: {
      display: config.displayFont,
      body: config.bodyFont,
      mono: config.monoFont,
      headingWeight: config.headingWeight,
      headingTracking: config.headingTracking,
      baseFontSizePx: config.baseFontSizePx,
    },
    geometry: {
      borders: effectiveBorderMode,
      borderContrast: config.borderContrast ?? "balanced",
      inputVariant: config.inputVariant ?? "outline-box",
      density: config.density ?? "comfortable",
      surfaceBorderPx,
      controlBorderPx,
      controlRadiusPx: config.controlRadiusPx,
      buttonRadiusPx: config.buttonRadiusPx ?? config.controlRadiusPx,
      cardRadiusPx: config.cardRadiusPx,
      surfaceStyle: config.surfaceStyle,
    },
    elevation: {
      enabled: config.hasShadow,
      profile: config.hasShadow ? config.shadowSize : "none",
      intensity: config.hasShadow ? config.shadowStrength : "none",
      tiers: shadows,
    },
    effects: {
      materialMode: config.materialMode,
      glassBlurPx: config.glassBlurPx,
      glassOpacity: config.glassOpacity,
      buttonFillStyle: config.buttonFillStyle,
      buttonGlow: config.buttonGlow,
      gradientAngle: config.gradientAngle,
      specularRim: config.specularRim,
      ambientGlow: config.ambientGlow,
    },
    iconography: {
      library: config.iconLibrary,
      package: ICON_PACKAGE_MAP[config.iconLibrary],
      style:
        config.iconLibrary === "phosphor"
          ? config.phosphorWeight
          : config.iconStyle,
      sizePx: config.iconSizePx,
      strokeWidth: config.iconStrokeWidth,
      container: config.iconContainerStyle,
    },
    ...(scope === "full"
      ? {
          components: selectedComponents.map((c) => ({
            id: c.id,
            name: c.name,
            atomic: c.atomic,
          })),
        }
      : {}),
  };

  return JSON.stringify(payload, null, 2);
}

export function generateDesignMd(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: ExportScope = "full",
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const slug = slugifySystemName(config.systemName);
  const fontUrls = collectFontUrls(config);
  const iconPackage = ICON_PACKAGE_MAP[config.iconLibrary];
  const { effectiveBorderMode, surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config, mode);

  const shadowLabel = config.hasShadow
    ? `${config.shadowSize} (${config.shadowStrength})`
    : "none";

  if (scope === "compact") {
    return `---
name: "${config.systemName}"
slug: "${slug}"
schema: "designmd/v2-compact"
mode: "${mode}"
---

# ${config.systemName} — Compact Design Spec

- **Colors (${config.colorCount} active):** Primary \`${scales.primaryActiveHex}\` (fg \`${scales.primaryForegroundHex}\`)${
      config.colorCount >= 2
        ? `, Secondary \`${scales.secondaryActiveHex}\``
        : ""
    }${
      config.colorCount === 3
        ? `, Tertiary \`${scales.tertiaryActiveHex}\``
        : ""
    }, Neutral \`${config.neutralScaleKey}\`.
- **Typography:** Display \`${config.displayFont}\` (\`${config.headingWeight}\`), Body \`${config.bodyFont}\` (\`${config.baseFontSizePx}px\`), Mono \`${config.monoFont}\`.
- **Borders & Radii:** Mode \`${effectiveBorderMode}\` (surface \`${surfaceBorderPx}px\`, control \`${controlBorderPx}px\`), control radius \`${
      config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`
    }\`, card radius \`${config.cardRadiusPx}px\`.
- **Elevation & Effects:** Shadows \`${shadowLabel}\`, Material \`${config.materialMode}\` (blur \`${config.glassBlurPx}px\`), Button finish \`${config.buttonFillStyle}\` (\`${config.gradientAngle}\`), Specular rim \`${config.specularRim}\`.
- **Icons:** \`${iconPackage}\` at \`${config.iconSizePx}px\`.

\`\`\`css
${generateCssTokens(config, scales, true).trim()}
\`\`\`
`;
  }

  const scaleYaml = (entries: typeof scales.primary) =>
    entries.map((e) => `    "${e.step}": "${e.hex}"`).join("\n");

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries.map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`).join("\n");

  const componentSections =
    scope === "full"
      ? `
## Standard Component Props
- **Button:**
  - **Primary:** \`variant="default | tonal | outline-primary | ghost-primary | link"\`
  - **Secondary:** \`variant="secondary | soft | outline-secondary | ghost-secondary"\`
  - **Tertiary:** \`variant="tertiary | tertiary-soft | outline-tertiary | ghost-tertiary"\`
  - **Neutral:** \`variant="surface | subtle | outline | ghost"\`
  - **Destructive:** \`variant="destructive | destructive-soft | destructive-outline | destructive-ghost"\`
  - **Premium Glass & Gradients:** \`variant="aurora | gradient | beam | shimmer | glossy | glass"\`
  - **Sizes:** \`size="xs | sm | default | lg | icon-xs | icon-sm | icon | icon-lg"\`
- **Badge:** \`variant="default | secondary${
          config.colorCount === 3 ? " | tertiary" : ""
        } | destructive | outline | soft | muted"\`
- **Card:** \`variant="flat | outline | tonal | glass"\`

## Component Inventory (${selectedComponents.length})
${
  selectedComponents.length > 0
    ? selectedComponents.map((c) => `- **${c.name}** (${c.atomic}): ${c.shortDesc}`).join("\n")
    : "_No components included (tokens & props only)._"
}
`
      : "";

  return `---
name: "${config.systemName}"
slug: "${slug}"
schema: "designmd/v2"
default_mode: "${mode}"
direction: "${config.direction}"

fonts:
  display: "${config.displayFont}"
  body: "${config.bodyFont}"
  mono: "${config.monoFont}"
  heading_weight: ${config.headingWeight}
  heading_tracking: "${config.headingTracking}"
  base_size_px: ${config.baseFontSizePx}

geometry:
  borders: "${effectiveBorderMode}"
  border_width: "${surfaceBorderPx}px"
  control_border_width: "${controlBorderPx}px"
  control_radius: "${config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`}"
  card_radius: "${config.cardRadiusPx}px"
  surface_style: "${config.surfaceStyle}"
  has_shadow: ${config.hasShadow}
  shadow_profile: "${config.hasShadow ? config.shadowSize : "none"}"
  shadow_intensity: "${config.hasShadow ? config.shadowStrength : "none"}"

effects:
  material_mode: "${config.materialMode}"
  glass_blur_px: ${config.glassBlurPx}
  glass_opacity: "${config.glassOpacity}"
  button_fill_style: "${config.buttonFillStyle}"
  button_glow: "${config.buttonGlow}"
  gradient_angle: "${config.gradientAngle}"
  specular_rim: "${config.specularRim}"
  ambient_glow: "${config.ambientGlow}"

iconography:
  library: "${config.iconLibrary}"
  package: "${iconPackage}"
  style: "${config.iconLibrary === "phosphor" ? config.phosphorWeight : config.iconStyle}"
  size_px: ${config.iconSizePx}
  stroke_width: ${config.iconStrokeWidth}
  container: "${config.iconContainerStyle}"

colors:
  color_roles: ${config.colorCount}
  harmony: "${config.harmonyMode}"
  active:
    primary: "${scales.primaryActiveHex}"
    primary_step: "${config.primaryStepUsed}"
    primary_foreground: "${scales.primaryForegroundHex}"${
    config.colorCount >= 2
      ? `
    secondary: "${scales.secondaryActiveHex}"
    secondary_step: "${config.secondaryStepUsed}"
    secondary_foreground: "${scales.secondaryForegroundHex}"`
      : ""
  }${
    config.colorCount === 3
      ? `
    tertiary: "${scales.tertiaryActiveHex}"
    tertiary_step: "${config.tertiaryStepUsed}"
    tertiary_foreground: "${scales.tertiaryForegroundHex}"`
      : ""
  }
    neutral_scale: "${config.neutralScaleKey}"
    canvas_pure_white: ${config.canvasPureWhite}
  primary_scale:
${scaleYaml(scales.primary)}${
    config.colorCount >= 2
      ? `
  secondary_scale:
${scaleYaml(scales.secondary)}`
      : ""
  }${
    config.colorCount === 3
      ? `
  tertiary_scale:
${scaleYaml(scales.tertiary)}`
      : ""
  }
  neutral_scale:
${scaleYaml(scales.neutral)}
---

# ${config.systemName} — Design System (\`DESIGN.md\`)

> Designed for vibe coding with AI assistants · Created by Carlos Damian (https://carlosdamian.com)

## Core Tokens & Guidelines
- **Canvas & Surfaces:** Canvas \`${config.canvasPureWhite ? "#FFFFFF" : scales.neutral[0].hex}\`, light-gray sidebars (\`#F9F9F9\`), card style \`${config.surfaceStyle}\`.
- **Borders & Line Work:** Mode \`${effectiveBorderMode}\` (surface border \`${surfaceBorderPx}px\`, control border \`${controlBorderPx}px\`).${
    effectiveBorderMode !== "all"
      ? " Avoid decorative 1px borders on cards, alerts, and containers; differentiate surfaces using soft background fills."
      : ""
  }
- **Primary Ink:** \`${scales.neutral[10].hex}\` (avoid harsh \`#000000\` black buttons).
- **Primary CTA:** \`${scales.primaryActiveHex}\` background with \`${scales.primaryForegroundHex}\` foreground (button finish: \`${config.buttonFillStyle}\`, angle \`${config.gradientAngle}\`).
- **Materials & Glass:** Surface material \`${config.materialMode}\`${
    config.materialMode !== "matte"
      ? ` with \`backdrop-filter: blur(${config.glassBlurPx}px)\` (${config.glassOpacity} translucency), specular rim \`${config.specularRim}\`, and ambient glow \`${config.ambientGlow}\`.`
      : `, specular rim \`${config.specularRim}\`.`
  }
- **Elevation / Shadows:** \`${shadowLabel}\`${
    config.hasShadow
      ? " — Use z-axis elevation tiers (`--shadow-input` < `--shadow-control` < `--shadow-card` < `--shadow-raised` < `--shadow-elevated` < `--shadow-modal`). Keep ghost, tonal, soft, and subtle controls flush (`0dp`)."
      : " — Flat `0dp` surfaces across controls and cards."
  }
- **Typography:** Headings in \`${config.displayFont}\` (\`${config.headingWeight}\`), body in \`${config.bodyFont}\`, code in \`${config.monoFont}\`.
- **Iconography:** \`${iconPackage}\` (\`${config.iconSizePx}px\`).

## Web Fonts
\`\`\`html
${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n")}
\`\`\`

## CSS Custom Properties
\`\`\`css
:root {
${cssVarsScale("primary", scales.primary)}${
    config.colorCount >= 2 ? `\n${cssVarsScale("secondary", scales.secondary)}` : ""
  }${
    config.colorCount === 3 ? `\n${cssVarsScale("tertiary", scales.tertiary)}` : ""
  }
${cssVarsScale("neutral", scales.neutral)}
  --primary: var(--primary-${config.primaryStepUsed});
  --secondary: ${
    config.colorCount >= 2
      ? `var(--secondary-${config.secondaryStepUsed})`
      : "var(--neutral-200)"
  };${
    config.colorCount === 3
      ? `\n  --tertiary: var(--tertiary-${config.tertiaryStepUsed});`
      : ""
  }
  --muted: var(--neutral-50);
  --accent: var(--neutral-100);
  --radius: ${config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`};
  --radius-button: ${(config.buttonRadiusPx ?? config.controlRadiusPx) === 9999 ? "9999px" : `${config.buttonRadiusPx ?? config.controlRadiusPx}px`};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${config.density ?? "comfortable"};
  --text-case: ${config.textCase ?? "natural"};
  --shadow-input: ${shadows.input};
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-raised: ${shadows.raised};
  --shadow-elevated: ${shadows.elevated};
  --shadow-modal: ${shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}
\`\`\`
${componentSections}`;
}

export function generateStandaloneHtml(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: ExportScope = "full",
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): string {
  return buildStandaloneHtmlDocument(
    config,
    scales,
    scope,
    includedComponentIds,
    resolvedMode ?? getFallbackMode(config)
  );
}

export function generateChatAiPrompt(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: ExportScope = "full",
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const fontUrls = collectFontUrls(config);
  const iconPackage = ICON_PACKAGE_MAP[config.iconLibrary];
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const btnRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
  const btnRadiusLabel = btnRadius === 9999 ? "full pill (9999px)" : `${btnRadius}px`;
  const ctrlRadiusLabel =
    config.controlRadiusPx === 9999 ? "full pill (9999px)" : `${config.controlRadiusPx}px`;
  const lightCanvas = config.canvasPureWhite ? "#FFFFFF" : scales.neutral[0].hex;
  const darkCanvas = scales.neutral[10].hex;
  const darkCard = scales.neutral[9].hex;

  return `Use the following visual design system for everything you build (compatible with Claude Chat, ChatGPT, Cursor .mdc rules, and Claude Code). Do NOT invent random colors, fonts, or corner radii.

DESIGN SYSTEM: ${config.systemName}
- Active mode: ${mode} (supports Light & Dark)
- Palette:
  * Primary brand color: ${scales.primaryActiveHex} (text on primary: ${scales.primaryForegroundHex})
  ${config.colorCount >= 2 ? `* Secondary color: ${scales.secondaryActiveHex} (text on secondary: ${scales.secondaryForegroundHex})\n  ` : ""}${config.colorCount === 3 ? `* Accent/Tertiary color: ${scales.tertiaryActiveHex}\n  ` : ""}* Light surfaces: canvas ${lightCanvas}, card ${config.surfaceStyle === "tonal" ? scales.primary[0].hex : "#FFFFFF"}, border ${scales.neutral[2].hex}
  * Dark surfaces: canvas ${darkCanvas}, card ${darkCard}, border ${scales.neutral[8].hex}
  * Neutral tone: ${config.neutralTone} (base ${config.neutralHex})
- Typography & Icons:
  * Headings: "${config.displayFont}" (weight ${config.headingWeight}, tracking ${config.headingTracking})
  * Body text: "${config.bodyFont}" (${config.baseFontSizePx}px base)
  * Code / numbers: "${config.monoFont}"
  * Icon package: \`${iconPackage}\` (${config.iconSizePx}px)
${fontUrls.length > 0 ? `  * Font stylesheets:\n${fontUrls.map((u) => `    - ${u}`).join("\n")}` : ""}
- Shape & Feel:
  * Buttons radius: ${btnRadiusLabel} (finish: ${config.buttonFillStyle})
  * Inputs & selects radius: ${ctrlRadiusLabel} (${config.inputVariant ?? "outline-box"} style)
  * Cards & modals radius: ${config.cardRadiusPx}px (${config.surfaceStyle} surface)
  * Borders: ${config.borderWidthPx}px (${config.borderContrast ?? "balanced"} contrast)
  * Spacing density: ${config.density ?? "comfortable"}
  * Shadows: ${config.hasShadow ? `${config.shadowSize} (${config.shadowStrength})` : "none (flat)"}
  * Material: ${config.materialMode}${config.materialMode !== "matte" ? ` (blur ${config.glassBlurPx}px, ${config.glassOpacity})` : ""}
${
  scope === "full" && selectedComponents.length > 0
    ? `\nCOMPONENTS TO USE (${selectedComponents.length}):\n${selectedComponents
        .map((c) => `- ${c.name}: ${c.shortDesc}`)
        .join("\n")}`
    : ""
}
`;
}

export function buildExportArtifact(
  config: DesignSystemConfig,
  scales: ComputedScales,
  format: ExportFormat,
  scope: ExportScope = "full",
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): ExportArtifact {
  const mode = resolvedMode ?? getFallbackMode(config);
  const slug = slugifySystemName(config.systemName);

  switch (format) {
    case "md":
      return {
        filename: "DESIGN.md",
        mimeType: "text/markdown;charset=utf-8",
        content: generateDesignMd(config, scales, scope, includedComponentIds, mode),
        formatLabel: "DESIGN.md",
      };
    case "prompt":
      return {
        filename: `${slug}-ai-prompt.txt`,
        mimeType: "text/plain;charset=utf-8",
        content: generateChatAiPrompt(config, scales, scope, includedComponentIds, mode),
        formatLabel: "Chat Prompt",
      };
    case "html":
      return {
        filename: `${slug}-design-system.html`,
        mimeType: "text/html;charset=utf-8",
        content: generateStandaloneHtml(config, scales, scope, includedComponentIds, mode),
        formatLabel: "HTML Kit",
      };
    case "css":
      return {
        filename: `${slug}-tokens.css`,
        mimeType: "text/css;charset=utf-8",
        content: generateCssTokens(config, scales, scope === "compact", mode),
        formatLabel: "CSS Variables",
      };
    case "json":
      return {
        filename: `${slug}-tokens.json`,
        mimeType: "application/json;charset=utf-8",
        content: generateJsonTokens(config, scales, scope, includedComponentIds, mode),
        formatLabel: "JSON Tokens",
      };
    case "figma": {
      const toScale = (arr: { step: string; hex: string }[]) =>
        Object.fromEntries(
          arr.map((s) => [s.step, { $value: s.hex, $type: "color" }])
        );
      const { shadows } = resolveExportGeometry(config, mode);
      const figmaTokens = {
        $metadata: { tokenSetOrder: ["core", "light", "dark"] },
        core: {
          color: {
            primary: toScale(scales.primary),
            ...(config.colorCount >= 2 ? { secondary: toScale(scales.secondary) } : {}),
            ...(config.colorCount === 3 ? { tertiary: toScale(scales.tertiary) } : {}),
            neutral: toScale(scales.neutral),
          },
          radius: {
            control: { $value: `${config.controlRadiusPx}px`, $type: "dimension" },
            button: { $value: `${config.buttonRadiusPx ?? config.controlRadiusPx}px`, $type: "dimension" },
            card: { $value: `${config.cardRadiusPx}px`, $type: "dimension" },
          },
          borderWidth: {
            surface: {
              $value: config.borderMode === "all" || config.borderMode === "surfaces" ? `${config.borderWidthPx}px` : "0px",
              $type: "dimension",
            },
            control: {
              $value: config.borderMode === "none" || config.borderMode === "surfaces" ? "0px" : `${config.borderWidthPx}px`,
              $type: "dimension",
            },
          },
          fontFamily: {
            display: { $value: config.displayFont, $type: "fontFamily" },
            body: { $value: config.bodyFont, $type: "fontFamily" },
            mono: { $value: config.monoFont, $type: "fontFamily" },
          },
          fontSize: {
            base: { $value: `${config.baseFontSizePx}px`, $type: "dimension" },
          },
          shadow: {
            control: { $value: shadows.control, $type: "shadow" },
            card: { $value: shadows.card, $type: "shadow" },
            modal: { $value: shadows.modal, $type: "shadow" },
          },
        },
        light: {
          background: { $value: config.canvasPureWhite ? "#FFFFFF" : scales.neutral[0].hex, $type: "color" },
          foreground: { $value: scales.neutral[10].hex, $type: "color" },
          card: { $value: config.surfaceStyle === "tonal" ? scales.primary[0].hex : "#FFFFFF", $type: "color" },
          border: { $value: scales.neutral[2].hex, $type: "color" },
        },
        dark: {
          background: { $value: scales.neutral[10].hex, $type: "color" },
          foreground: { $value: scales.neutral[0].hex, $type: "color" },
          card: { $value: config.surfaceStyle === "tonal" ? scales.primary[10].hex : scales.neutral[9].hex, $type: "color" },
          border: { $value: scales.neutral[8].hex, $type: "color" },
        },
      };
      return {
        filename: `${slug}-figma-tokens.json`,
        mimeType: "application/json;charset=utf-8",
        content: JSON.stringify(figmaTokens, null, 2),
        formatLabel: "Figma Tokens",
      };
    }
    case "uid": {
      const uidPreset = {
        id: slug,
        name: config.systemName || "Custom",
        group: "Custom",
        config: {
          mode: mode,
          presetMode: config.presetMode,
          direction: config.direction,
          colorCount: config.colorCount,
          harmonyMode: config.harmonyMode,
          primaryScaleKey: config.primaryScaleKey,
          primaryHex: config.primaryHex,
          primaryStepUsed: config.primaryStepUsed,
          primaryInkMode: config.primaryInkMode,
          adaptPrimaryStepInDark: config.adaptPrimaryStepInDark ?? false,
          ...(config.colorCount >= 2
            ? {
                secondaryScaleKey: config.secondaryScaleKey,
                secondaryHex: config.secondaryHex,
                secondaryStepUsed: config.secondaryStepUsed,
                secondaryInkMode: config.secondaryInkMode,
              }
            : {}),
          ...(config.colorCount === 3
            ? {
                tertiaryScaleKey: config.tertiaryScaleKey,
                tertiaryHex: config.tertiaryHex,
                tertiaryStepUsed: config.tertiaryStepUsed,
                tertiaryInkMode: config.tertiaryInkMode,
              }
            : {}),
          neutralScaleKey: config.neutralScaleKey,
          neutralHex: config.neutralHex,
          neutralTone: config.neutralTone,
          canvasPureWhite: config.canvasPureWhite,
          surfaceLightnessOffset: config.surfaceLightnessOffset,
          displayFont: config.displayFont,
          bodyFont: config.bodyFont,
          monoFont: config.monoFont,
          headingWeight: config.headingWeight,
          headingTracking: config.headingTracking,
          baseFontSizePx: config.baseFontSizePx,
          borderMode: config.borderMode,
          borderCards: config.borderCards,
          borderControls: config.borderControls,
          borderButtons: config.borderButtons,
          borderBadges: config.borderBadges,
          borderTables: config.borderTables,
          borderContrast: config.borderContrast ?? "balanced",
          inputVariant: config.inputVariant ?? "outline-box",
          density: config.density ?? "comfortable",
          controlRadiusPx: config.controlRadiusPx,
          ...(config.buttonRadiusPx !== undefined
            ? { buttonRadiusPx: config.buttonRadiusPx }
            : {}),
          cardRadiusPx: config.cardRadiusPx,
          borderWidthPx: config.borderWidthPx,
          surfaceStyle: config.surfaceStyle,
          fillCards: config.fillCards,
          fillInputs: config.fillInputs,
          fillBadges: config.fillBadges,
          fillTables: config.fillTables,
          hasShadow: config.hasShadow,
          shadowCards: config.shadowCards,
          shadowControls: config.shadowControls,
          shadowInputs: config.shadowInputs,
          shadowPopovers: config.shadowPopovers,
          shadowSize: config.shadowSize,
          shadowStrength: config.shadowStrength,
          materialMode: config.materialMode,
          materialCards: config.materialCards,
          materialButtons: config.materialButtons,
          materialPopovers: config.materialPopovers,
          glassBlurPx: config.glassBlurPx,
          glassOpacity: config.glassOpacity,
          buttonFillStyle: config.buttonFillStyle,
          buttonGlow: config.buttonGlow,
          gradientAngle: config.gradientAngle,
          specularRim: config.specularRim,
          ambientGlow: config.ambientGlow,
          iconLibrary: config.iconLibrary,
          iconStyle: config.iconStyle,
          iconStrokeWidth: config.iconStrokeWidth,
          phosphorWeight: config.phosphorWeight,
          iconSizePx: config.iconSizePx,
          iconCategory: config.iconCategory,
          iconContainerStyle: config.iconContainerStyle,
        },
      };
      return {
        filename: `${slug}.uid`,
        mimeType: "application/json;charset=utf-8",
        content: JSON.stringify(uidPreset, null, 2),
        formatLabel: "Des Preset (.uid)",
      };
    }
  }
}
