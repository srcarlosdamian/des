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

export type ExportFormat = "md" | "html" | "css" | "json" | "figma" | "uid";
export type ExportScope = "full" | "tokens" | "compact";
export type ExportDelivery = "download" | "copy" | "preview";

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

function resolveExportGeometry(config: DesignSystemConfig) {
  const effectiveBorderMode =
    config.borderMode === "none" || config.borderWidthPx === 0
      ? "none"
      : config.borderMode;
  const effectiveWidthPx = config.borderWidthPx > 0 ? config.borderWidthPx : 1;
  const surfaceBorderPx = effectiveBorderMode === "all" ? effectiveWidthPx : 0;
  const controlBorderPx = effectiveBorderMode === "none" ? 0 : effectiveWidthPx;
  const shadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    config.mode === "dark",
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
  compact = false
): string {
  const fontUrls = collectFontUrls(config);
  const { surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config);

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries
      .map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`)
      .join("\n");

  const importsBlock =
    fontUrls.length > 0
      ? `${fontUrls.map((u) => `@import url("${u}");`).join("\n")}\n\n`
      : "";

  if (compact) {
    return `${importsBlock}:root {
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
  --radius: ${config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-modal: ${shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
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
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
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
`;
}

export function generateJsonTokens(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: ExportScope = "full",
  includedComponentIds?: string[]
): string {
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const slug = slugifySystemName(config.systemName);
  const { effectiveBorderMode, surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config);
  const toScaleObj = (arr: typeof scales.primary) =>
    Object.fromEntries(arr.map((s) => [s.step, s.hex]));

  const payload: Record<string, unknown> = {
    name: config.systemName,
    slug,
    schema: "designmd/v2",
    mode: config.mode,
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
      surfaceBorderPx,
      controlBorderPx,
      controlRadiusPx: config.controlRadiusPx,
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
  includedComponentIds?: string[]
): string {
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const slug = slugifySystemName(config.systemName);
  const fontUrls = collectFontUrls(config);
  const iconPackage = ICON_PACKAGE_MAP[config.iconLibrary];
  const { effectiveBorderMode, surfaceBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config);

  const shadowLabel = config.hasShadow
    ? `${config.shadowSize} (${config.shadowStrength})`
    : "none";

  if (scope === "compact") {
    return `---
name: "${config.systemName}"
slug: "${slug}"
schema: "designmd/v2-compact"
mode: "${config.mode}"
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
default_mode: "${config.mode}"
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

> Designed for vibe coding with AI assistants · Created by Carlos Damian (https://srcarlosdamian.com)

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
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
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
  includedComponentIds?: string[]
): string {
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const fontUrls = collectFontUrls(config);
  const isDark = config.mode === "dark";
  const bgHex = isDark
    ? "#121212"
    : config.canvasPureWhite
    ? "#FFFFFF"
    : scales.neutral[0].hex;
  const fgHex = isDark ? scales.neutral[0].hex : scales.neutral[10].hex;
  const mutedBgHex = isDark ? "#1C1C1E" : scales.neutral[0].hex;
  const accentBgHex = isDark ? "#27272A" : scales.neutral[1].hex;
  const borderHex = isDark ? "#303036" : scales.neutral[2].hex;
  const mutedFgHex = isDark ? scales.neutral[4].hex : scales.neutral[6].hex;
  const radiusCtrl =
    config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`;
  const { effectiveBorderMode, effectiveWidthPx, shadows } =
    resolveExportGeometry(config);
  const surfaceBorderCss =
    effectiveBorderMode === "all"
      ? `${effectiveWidthPx}px solid var(--border)`
      : "0px solid transparent";
  const controlBorderCss =
    effectiveBorderMode === "none"
      ? "0px solid transparent"
      : `${effectiveWidthPx}px solid var(--border)`;

  const renderScaleSwatches = (title: string, arr: typeof scales.primary) => `
    <div style="margin-bottom:24px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <strong style="font-size:14px;">${title}</strong>
        <span style="font-family:var(--font-mono);font-size:11px;color:${mutedFgHex};">50 – 950</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(11,1fr);gap:6px;">
        ${arr
          .map(
            (s) => `
          <div onclick="navigator.clipboard.writeText('${s.hex}')" style="cursor:pointer;border-radius:${Math.min(
              config.controlRadiusPx,
              10
            )}px;overflow:hidden;background:${mutedBgHex};">
            <div style="height:44px;background:${s.hex};padding:4px 6px;display:flex;align-items:flex-end;font-family:var(--font-mono);font-size:10px;color:${
              s.isLight ? "#18181B" : "#FFFFFF"
            };">${s.step}</div>
            <div style="padding:4px 6px;font-family:var(--font-mono);font-size:9px;color:${mutedFgHex};">${s.hex}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>
  `;

  const buttonsAndCatalogSection =
    scope === "full"
      ? `
    <section class="section">
      <h2 style="font-size:22px;margin-bottom:16px;">Buttons</h2>
      <div class="card" style="display:flex;flex-wrap:wrap;gap:10px;">
        <span class="btn btn-default">Primary</span>
        <span class="btn btn-tonal">Soft</span>
        ${config.colorCount >= 2 ? '<span class="btn btn-secondary">Secondary</span>' : ""}
        ${config.colorCount === 3 ? '<span class="btn btn-tertiary">Tertiary</span>' : ""}
        <span class="btn btn-surface">Surface</span>
        <span class="btn btn-outline">Outline</span>
      </div>
    </section>

    <section class="section">
      <h2 style="font-size:22px;margin-bottom:16px;">Components (${selectedComponents.length})</h2>
      <div class="card" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;font-size:13px;">
        ${selectedComponents
          .map(
            (c) =>
              `<div style="display:flex;justify-content:space-between;gap:8px;"><span>${c.name}</span><span style="font-family:var(--font-mono);font-size:11px;color:var(--muted-foreground);">${c.atomic}</span></div>`
          )
          .join("")}
      </div>
    </section>`
      : "";

  const colorsSection =
    scope === "compact"
      ? ""
      : `
    <section class="section">
      <h2 style="font-size:22px;margin-bottom:16px;">Colors</h2>
      ${renderScaleSwatches("Primary", scales.primary)}
      ${config.colorCount >= 2 ? renderScaleSwatches("Secondary", scales.secondary) : ""}
      ${config.colorCount === 3 ? renderScaleSwatches("Tertiary", scales.tertiary) : ""}
      ${renderScaleSwatches("Neutrals", scales.neutral)}
    </section>`;

  return `<!DOCTYPE html>
<html lang="en" dir="${config.direction}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${config.systemName}</title>
  ${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n  ")}
  <style>
    :root {
      --background: ${bgHex};
      --foreground: ${fgHex};
      --muted: ${mutedBgHex};
      --muted-foreground: ${mutedFgHex};
      --accent: ${accentBgHex};
      --border: ${borderHex};
      --primary: ${scales.primaryActiveHex};
      --primary-foreground: ${scales.primaryForegroundHex};
      --primary-soft: ${scales.primary[1].hex};
      --secondary: ${scales.secondaryActiveHex};
      --secondary-foreground: ${scales.secondaryForegroundHex};
      --tertiary: ${scales.tertiaryActiveHex};
      --tertiary-foreground: ${scales.tertiaryForegroundHex};
      --radius: ${radiusCtrl};
      --radius-card: ${config.cardRadiusPx}px;
      --shadow-control: ${shadows.control};
      --shadow-card: ${shadows.card};
      --shadow-raised: ${shadows.raised};
      --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
      --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
      --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--background);
      color: var(--foreground);
      font-family: var(--font-sans);
      font-size: ${config.baseFontSizePx}px;
      line-height: 1.55;
      padding: 48px 24px 80px;
    }
    .container { max-width: 960px; margin: 0 auto; }
    h1, h2 {
      font-family: var(--font-display);
      font-weight: ${config.headingWeight};
      letter-spacing: ${config.headingTracking};
    }
    .section { margin-top: 48px; }
    .card {
      background: ${
        config.surfaceStyle === "tonal"
          ? "var(--primary-soft)"
          : config.surfaceStyle === "outline" && effectiveBorderMode === "all"
          ? "var(--background)"
          : "var(--muted)"
      };
      border: ${surfaceBorderCss};
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      padding: 24px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius);
      font-size: 13px;
      font-weight: 500;
      border: 1px solid transparent;
    }
    .btn-default { background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-control); }
    .btn-secondary { background: var(--secondary); color: var(--secondary-foreground); box-shadow: var(--shadow-control); }
    .btn-tertiary { background: var(--tertiary); color: var(--tertiary-foreground); box-shadow: var(--shadow-control); }
    .btn-surface { background: var(--accent); color: var(--foreground); box-shadow: var(--shadow-control); }
    .btn-tonal { background: var(--primary-soft); color: var(--foreground); }
    .btn-elevated { background: var(--background); color: var(--primary); box-shadow: var(--shadow-raised); border: ${surfaceBorderCss}; }
    .btn-outline { background: ${
      effectiveBorderMode === "none" ? "var(--background)" : "transparent"
    }; border: ${controlBorderCss}; color: var(--foreground); box-shadow: var(--shadow-control); }
  </style>
</head>
<body>
  <div class="container">
    <h1 style="font-size:40px;margin-bottom:8px;">${config.systemName}</h1>
    <p style="color:var(--muted-foreground);font-size:14px;">${config.displayFont} · ${config.bodyFont} · ${config.monoFont} · ${config.colorCount} ${
    config.colorCount === 1 ? "Color" : "Colors"
  }</p>${colorsSection}${buttonsAndCatalogSection}
  </div>
</body>
</html>`;
}

export function buildExportArtifact(
  config: DesignSystemConfig,
  scales: ComputedScales,
  format: ExportFormat,
  scope: ExportScope = "full",
  includedComponentIds?: string[]
): ExportArtifact {
  const slug = slugifySystemName(config.systemName);

  switch (format) {
    case "md":
      return {
        filename: "DESIGN.md",
        mimeType: "text/markdown;charset=utf-8",
        content: generateDesignMd(config, scales, scope, includedComponentIds),
        formatLabel: "DESIGN.md",
      };
    case "html":
      return {
        filename: `${slug}.html`,
        mimeType: "text/html;charset=utf-8",
        content: generateStandaloneHtml(config, scales, scope, includedComponentIds),
        formatLabel: "HTML",
      };
    case "css":
      return {
        filename: `${slug}-tokens.css`,
        mimeType: "text/css;charset=utf-8",
        content: generateCssTokens(config, scales, scope === "compact"),
        formatLabel: "CSS Variables",
      };
    case "json":
      return {
        filename: `${slug}-tokens.json`,
        mimeType: "application/json;charset=utf-8",
        content: generateJsonTokens(config, scales, scope, includedComponentIds),
        formatLabel: "JSON Tokens",
      };
    case "figma": {
      const toScale = (arr: { step: string; hex: string }[]) =>
        Object.fromEntries(
          arr.map((s) => [s.step, { $value: s.hex, $type: "color" }])
        );
      const figmaTokens = {
        $metadata: { tokenSetOrder: ["core"] },
        core: {
          color: {
            primary: toScale(scales.primary),
            ...(config.colorCount >= 2 ? { secondary: toScale(scales.secondary) } : {}),
            ...(config.colorCount === 3 ? { tertiary: toScale(scales.tertiary) } : {}),
            neutral: toScale(scales.neutral),
          },
          radius: {
            control: { $value: `${config.controlRadiusPx}px`, $type: "dimension" },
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
          mode: config.presetMode,
          colorCount: config.colorCount,
          harmonyMode: config.harmonyMode,
          primaryScaleKey: config.primaryScaleKey,
          primaryHex: scales.primaryActiveHex,
          primaryStepUsed: config.primaryStepUsed,
          primaryInkMode: config.primaryInkMode,
          ...(config.colorCount >= 2
            ? {
                secondaryScaleKey: config.secondaryScaleKey,
                secondaryHex: scales.secondaryActiveHex,
                secondaryStepUsed: config.secondaryStepUsed,
              }
            : {}),
          ...(config.colorCount === 3
            ? {
                tertiaryScaleKey: config.tertiaryScaleKey,
                tertiaryHex: scales.tertiaryActiveHex,
                tertiaryStepUsed: config.tertiaryStepUsed,
              }
            : {}),
          neutralScaleKey: config.neutralScaleKey,
          neutralHex: config.neutralHex,
          neutralTone: config.neutralTone,
          canvasPureWhite: config.canvasPureWhite,
          displayFont: config.displayFont,
          bodyFont: config.bodyFont,
          monoFont: config.monoFont,
          headingWeight: config.headingWeight,
          headingTracking: config.headingTracking,
          baseFontSizePx: config.baseFontSizePx,
          borderMode: config.borderMode,
          controlRadiusPx: config.controlRadiusPx,
          cardRadiusPx: config.cardRadiusPx,
          borderWidthPx: config.borderWidthPx,
          surfaceStyle: config.surfaceStyle,
          hasShadow: config.hasShadow,
          shadowSize: config.shadowSize,
          shadowStrength: config.shadowStrength,
          materialMode: config.materialMode,
          glassBlurPx: config.glassBlurPx,
          glassOpacity: config.glassOpacity,
          buttonFillStyle: config.buttonFillStyle,
          specularRim: config.specularRim,
          ambientGlow: config.ambientGlow,
          iconLibrary: config.iconLibrary,
          iconSizePx: config.iconSizePx,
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
