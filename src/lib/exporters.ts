import {
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import {
  getFontStylesheetUrls,
  getFontSupportedWeights,
} from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { buildStandaloneHtmlDocument } from "@/lib/htmlExporter";
import {
  computeShadows,
  resolveDualModeTokens,
  type DualModeResolvedTokens,
} from "@/lib/tokenResolver";
import { serializeUidConfig } from "@/lib/configSchema";

export type ExportFormat =
  | "md"
  | "cursor"
  | "claude"
  | "agents"
  | "html"
  | "css"
  | "json"
  | "figma"
  | "uid"
  | "prompt";
export const VALID_EXPORT_FORMATS: readonly ExportFormat[] = [
  "md",
  "cursor",
  "claude",
  "agents",
  "html",
  "css",
  "json",
  "figma",
  "uid",
  "prompt",
] as const;
export type ExportScope = "full" | "tokens" | "compact";
export type ExportDelivery = "download" | "copy" | "preview" | "share";

export function buildTailwindThemeInlineBlock(config: DesignSystemConfig): string {
  const secondaryEntries =
    config.colorCount >= 2
      ? `\n  --color-secondary: hsl(var(--secondary));\n  --color-secondary-foreground: hsl(var(--secondary-foreground));`
      : "";
  const tertiaryEntries =
    config.colorCount === 3
      ? `\n  --color-tertiary: hsl(var(--tertiary));\n  --color-tertiary-foreground: hsl(var(--tertiary-foreground));`
      : "";

  return `@theme inline {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-card-foreground: hsl(var(--card-foreground));
  --color-popover: hsl(var(--popover));
  --color-popover-foreground: hsl(var(--popover-foreground));
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));${secondaryEntries}${tertiaryEntries}
  --color-muted: hsl(var(--muted));
  --color-muted-foreground: hsl(var(--muted-foreground));
  --color-accent: hsl(var(--accent));
  --color-accent-foreground: hsl(var(--accent-foreground));
  --color-destructive: hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-border: hsl(var(--border));
  --color-input: hsl(var(--input));
  --color-ring: hsl(var(--ring));
  --radius-sm: calc(var(--radius) * 0.5);
  --radius-md: var(--radius);
  --radius-lg: var(--radius-card);
  --radius-control: var(--radius);
  --radius-button: var(--radius-button);
  --radius-card: var(--radius-card);
  --font-display: var(--ds-font-display);
  --font-sans: var(--ds-font-sans);
  --font-mono: var(--ds-font-mono);
}`;
}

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

export function resolveExportGeometry(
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
  const panelBorderPx =
    config.borderPanels !== undefined
      ? config.borderPanels
        ? activeWidth
        : 0
      : surfaceBorderPx;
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
  const rawShadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    isDark,
    surfaceBorderPx > 0
  );
  const shadows = {
    input: config.shadowInputs === false ? "none" : rawShadows.input,
    control: config.shadowControls === false ? "none" : rawShadows.control,
    card: config.shadowCards === false ? "none" : rawShadows.card,
    raised: config.shadowCards === false ? "none" : rawShadows.raised,
    elevated: config.shadowPopovers === false ? "none" : rawShadows.elevated,
    floating: config.shadowPopovers === false ? "none" : rawShadows.floating,
    modal: config.shadowPopovers === false ? "none" : rawShadows.modal,
  };
  return {
    effectiveBorderMode,
    effectiveWidthPx,
    surfaceBorderPx,
    panelBorderPx,
    controlBorderPx,
    shadows,
  };
}

export interface ModeSurfaces {
  bgHsl: string;
  bgHex: string;
  cardHsl: string;
  cardHex: string;
  sidebarHsl: string;
  sidebarHex: string;
  mutedHsl: string;
  mutedHex: string;
  accentHsl: string;
  accentHex: string;
  borderHsl: string;
  borderHex: string;
}

export function resolveExportSurfaces(
  config: DesignSystemConfig,
  scales: ComputedScales
): { light: ModeSurfaces; dark: ModeSurfaces } {
  const dual = resolveDualModeTokens(config, scales);
  const toSurfaces = (m: DualModeResolvedTokens["light"]): ModeSurfaces => ({
    bgHsl: m.backgroundHsl,
    bgHex: m.backgroundHex,
    cardHsl: m.cardHsl,
    cardHex: m.cardHex,
    sidebarHsl: m.sidebarBgHsl,
    sidebarHex: m.sidebarBgHex,
    mutedHsl: m.mutedHsl,
    mutedHex: m.mutedHex,
    accentHsl: m.accentHsl,
    accentHex: m.accentHex,
    borderHsl: m.borderHsl,
    borderHex: m.borderHex,
  });
  return {
    light: toSurfaces(dual.light),
    dark: toSurfaces(dual.dark),
  };
}
function buildStrictComplianceRules(
  config: DesignSystemConfig,
  dual: DualModeResolvedTokens,
  mode: "light" | "dark"
): string {
  const active = mode === "dark" ? dual.dark : dual.light;
  const surfaceBorderPx = active.surfaceBorderPx;
  const controlBorderPx = active.controlBorderPx;
  const controlHeightPx = active.densityControlHeightPx;
  const borderContrast = config.borderContrast ?? "balanced";
  const borderContrastRule =
    borderContrast === "hairline"
      ? `Borders are ultra-subtle hairlines (\`${active.borderHex}\` in ${mode}). NEVER brighten borders on cards, dividers, or active sidebar/nav items (\`border-white/*\`, \`border-zinc-700\`, \`border-gray-*\`, or \`border-primary\` on nav rows are forbidden). Active/selected sidebar items, day pills, and list rows MUST use subtle neutral fill (\`bg-accent\`), NOT colored or bright outline borders.`
      : borderContrast === "high"
      ? `Borders are crisp high-contrast lines (\`${active.borderHex}\` in ${mode}). Use \`hsl(var(--border))\` consistently instead of arbitrary gray utilities.`
      : `Borders use balanced contrast (\`${active.borderHex}\` in ${mode}). Always use \`hsl(var(--border))\` (\`border-border\`) and never invent brighter \`border-white/*\` or \`border-zinc-*\` overrides. Active sidebar/nav rows should use subtle fill (\`bg-accent\`) rather than \`border-primary\` boxes.`;

  const textCase = config.textCase ?? "natural";
  const textCaseRule =
    textCase === "natural"
      ? "Keep headings, section labels, navigation headers, and buttons in natural sentence/title case. Do NOT spam `uppercase` (`text-transform: uppercase`) across section headers, labels, or metadata."
      : textCase === "labels-upper"
      ? "Apply `uppercase` + `tracking-wider` ONLY to small micro-labels, badges, and table headers (`10px–11px`); keep headings and body copy in natural case."
      : textCase === "ui-upper"
      ? "Apply `uppercase` + `tracking-wide` to UI labels, buttons, badges, and section headers while keeping body paragraphs in natural case."
      : "Use lowercase styling (`text-transform: lowercase`) for UI labels and headings where specified, keeping body copy readable.";

  const colorUsage = config.colorUsage ?? "balanced";
  const colorUsageRule =
    colorUsage === "minimal"
      ? "Minimal (~10% accent / 90% neutral, Airbnb/Linear style): reserve `--primary` strictly for **at most 1 Primary CTA per view/section** and active focus rings. Secondary choices/toggles use neutral `surface`/`outline` styles. Keep badges, metadata tags, subtitles, category icons, sidebar active states, and data cards in neutral surfaces (`--muted` / `--foreground` / `--border`) — replace any residual colored tags/text (`bg-orange-*`, `text-orange-*`, `bg-amber-*`, etc.) with neutral tokens."
      : colorUsage === "expressive"
      ? "Expressive (60%+ accent): use rich tonal surfaces, tinted badges, icon tiles, and multi-role secondary/tertiary accents across cards, charts, and highlights."
      : "Balanced (~30% accent): use `--primary` for primary CTAs and active states, with subtle tinted badges and charts.";

  const supportedWeights = getFontSupportedWeights(config.displayFont);
  const effectiveHeadingWeight = supportedWeights.includes(config.headingWeight)
    ? config.headingWeight
    : supportedWeights.includes("400")
    ? "400"
    : supportedWeights[0];
  const scrollbarStyle = config.scrollbarStyle ?? "minimal";
  const scrollbarPx = scrollbarStyle === "minimal" ? 4 : scrollbarStyle === "thin" ? 6 : 10;
  const scrollbarRule =
    scrollbarStyle === "minimal"
      ? `Minimal (4px auto-hide): style \`::-webkit-scrollbar\` (\`width: 4px; height: 4px\`), transparent track, pill thumb hidden or ultra-subtle (\`hsl(var(--foreground) / 0.18)\`) and \`scrollbar-width: thin\`. NEVER leave thick native browser scrollbars on tables or containers.`
      : scrollbarStyle === "thin"
      ? `Thin (6px trackless): style \`::-webkit-scrollbar\` (\`width: 6px; height: 6px\`), transparent track, subtle pill thumb (\`hsl(var(--foreground) / 0.22)\`, hover \`0.38\`), \`scrollbar-width: thin\`.`
      : `Classic (10px structured track): style \`::-webkit-scrollbar\` (\`width: 10px; height: 10px\`), \`hsl(var(--muted))\` track, \`hsl(var(--foreground) / 0.32)\` thumb with \`min(var(--radius), 9999px)\` radius.`;

  const panelBorderPx = active.panelBorderPx;

  return `## Strict Implementation & Refactoring Rules (Anti-Drift — Framework-Agnostic)
- **Existing Codebases / Refactors:** If applying this system to an already-built app (HTML/CSS, React/Tailwind, Vue, Swift, or AI builders like Lovable/v0/Bolt/Cursor), first update your global theme/stylesheet (\`:root\` / \`.dark\` or design tokens) and **audit + replace** hardcoded background/surface/border hexes or utility overrides (e.g. \`#000\`, \`#111\`, \`bg-white\`, \`text-black\`, \`bg-neutral-900\`, \`border-white/*\`, \`border-zinc-*\`, \`border-gray-*\`, \`bg-zinc-*\`, \`rounded-lg\`, \`font-bold\`, or unrequested \`uppercase\`) with these semantic tokens. Do NOT layer new styles over old ones.
- **Dual-Mode Theme Support (\`:root\` + \`.dark\`):** Always apply BOTH \`:root\` (light) and \`.dark\` (dark) CSS token blocks so projects with a Light/Dark theme switcher stay faithful in both modes (while defaulting to \`${mode}\`).
- **Layout & Architecture Preservation (DO NOT Restructure):** Apply ONLY visual styling (colors, typography, borders, radii, shadows, hover states, and component skins). NEVER remove, replace, or rearrange existing page architecture, sidebars, topbars, grids, container \`max-width\`s, breakpoints, or routing, and never rewrite working screens from scratch.
- **Visual Polish & Control Alignment:** Homologate every control detail across the app: custom/native \`<select>\` and dropdown triggers MUST use \`appearance: none\` with generous trailing padding (\`pe-8\` / \`padding-inline-end: 2rem\`) and a vertically centered trailing chevron (\`end-2.5\` / \`10px\` from edge) so chevrons never hug the border or overlap text. Keep icon-text gaps, control heights, and padding uniform.
- **Component Reuse Contract (Primitives-First):** Never reinvent raw \`<button>\`, \`<input>\`, \`<select>\`, or card \`<div>\` shells when a shared component exists. In existing repos, inspect \`components/ui\` (or your shared primitives folder) and import/update those primitives first; in new projects, create the core primitives (\`Button\`, \`Card\`, \`Badge\`, \`Input\`, \`Dialog\`, \`Table\`) first and build all screens exclusively by composing them.
- **Third-Party UI Libraries & Admin/CMS Themes:** If the project uses an external UI library, CMS, or admin panel with its own internal theme tokens (e.g. MUI \`createTheme\`, Ant Design/Mantine/Chakra theme config, or CMS/vendor CSS variables like \`custom.scss\` / \`--theme-*\`), also map \`--primary\`, \`--background\`, \`--card\`, \`--border\`, \`--radius-*\`, and font tokens into that library's theme/CSS-variable layer so built-in controls (Create, Filters, Columns, inputs, pills, tables) match custom components.
- **Interactive States (Hover, Active, Focus):** Every interactive element MUST have a visible hover/focus state: Primary/solid buttons shift to \`hsl(var(--primary-hover))\` (or \`filter: brightness(0.92)\`); outline/ghost/surface buttons, nav rows, and table rows MUST shift background to \`hsl(var(--accent))\` with \`hsl(var(--accent-foreground))\` text on \`:hover\`; focus uses \`2px solid hsl(var(--ring))\`. Apply these hover rules to third-party/CMS tables and buttons too.
- **Scrollbars (\`${scrollbarStyle}\` · \`${scrollbarPx}px\`):** ${scrollbarRule}
- **Color Usage Budget (\`${colorUsage}\`):** ${colorUsageRule}
- **Border Color & Per-Surface Widths:** ${borderContrastRule} Per-surface widths: Cards \`${surfaceBorderPx}px\`, Panels & Overlays \`${panelBorderPx}px\`, Inputs/Controls \`${controlBorderPx}px\`, Buttons \`${
    config.borderButtons ? `${controlBorderPx}px` : "0px (solid/tonal buttons MUST have border: none)"
  }\`, Badges \`${config.borderBadges ? `${controlBorderPx}px` : "0px"}\`, Tables \`${
    config.borderTables !== false ? `${surfaceBorderPx}px` : "0px"
  }\`.
- **Fonts & Weights:** Always load the Web Fonts \`<link>\` stylesheets (if listed) in your HTML \`<head>\` / root layout and bind display (\`${config.displayFont}\`), body (\`${config.bodyFont}\`), and mono (\`${config.monoFont}\`) font stacks. Set heading weights explicitly to \`${effectiveHeadingWeight}\` (supported by \`${config.displayFont}\`: \`${supportedWeights.join(", ")}\`; tracking \`${config.headingTracking}\`) and body base size to \`${config.baseFontSizePx}px\` — remove conflicting bold (\`700\` / \`font-bold\`) overrides or synthetic bold on weights not supported by the font.
- **Typography Case:** ${textCaseRule}
- **Surface Hierarchy (${mode} active):** Canvas \`${active.backgroundHex}\`, Sidebar \`${active.sidebarBgHex}\`, Card \`${active.cardHex}\`, Muted/Accent \`${active.mutedHex}\`, Border \`${active.borderHex}\`. Never leave avatars, badges, or cards transparent-on-transparent when fills are enabled, and keep ghost/tonal/soft buttons flush (\`0dp\`).
- **Post-Application Design System Audit & Report (Required):** After applying these tokens, scan the entire project for UI/token drift and **fix or flag** any mismatches before finishing: (1) **Size & height consistency** — detect oversized buttons/inputs or mismatched control heights in the same toolbar/form and normalize them to \`${controlHeightPx}px\` (\`${config.density ?? "comfortable"}\` density), (2) **Hardcoded colors & contrast** — verify zero \`#000\`/\`bg-white\`/\`text-black\`/\`bg-zinc-*\`/\`border-gray-*\`/\`border-white/*\` overrides remain and canvas/card/border matches \`${active.backgroundHex}\` / \`${active.cardHex}\` / \`${active.borderHex}\` (\`${borderContrast}\`), (3) **Borders, radii & shadows** — remove stray \`1px\` borders or shadows when \`borderWidth === 0px\` or \`hasShadow === false\`, (4) **Typography & casing** — confirm \`${config.displayFont}\` (\`${effectiveHeadingWeight}\`) / \`${config.bodyFont}\` are loaded and \`${textCase}\` casing is respected, (5) **Interactive & dual-mode parity** — verify hover/focus states, \`${scrollbarStyle}\` (\`${scrollbarPx}px\`) scrollbars, and both \`:root\` + \`.dark\` modes. End your response with a brief **Design System Audit** listing what you normalized and any remaining component/layout inconsistencies you recommend fixing.`;
}

export function generateCssTokens(
  config: DesignSystemConfig,
  scales: ComputedScales,
  compact = false,
  _resolvedMode?: "light" | "dark"
): string {
  const fontUrls = collectFontUrls(config);
  const dual = resolveDualModeTokens(config, scales);
  const light = dual.light;
  const dark = dual.dark;

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries
      .map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`)
      .join("\n");

  const importsBlock =
    fontUrls.length > 0
      ? `${fontUrls.map((u) => `@import url("${u}");`).join("\n")}\n\n`
      : "";

  const cssCredit = "/* Des Design System · Created by Carlos Damian (https://carlosdamian.com) */\n";
  const themeInlineBlock = buildTailwindThemeInlineBlock(config);

  if (compact) {
    return `${importsBlock}${cssCredit}:root {
  --background: ${light.backgroundHsl};
  --foreground: ${light.foregroundHsl};
  --card: ${light.cardHsl};
  --card-foreground: ${light.cardForegroundHsl};
  --popover: ${light.popoverHsl};
  --popover-foreground: ${light.popoverForegroundHsl};
  --primary: ${light.primaryActiveHsl};
  --primary-hover: ${light.primaryHoverHsl};
  --primary-foreground: ${light.primaryForegroundHsl};${
      config.colorCount >= 2
        ? `\n  --secondary: ${light.secondaryActiveHsl};\n  --secondary-foreground: ${light.secondaryForegroundHsl};`
        : ""
    }${
      config.colorCount === 3
        ? `\n  --tertiary: ${light.tertiaryActiveHsl};\n  --tertiary-foreground: ${light.tertiaryForegroundHsl};`
        : ""
    }
  --muted: ${light.mutedHsl};
  --muted-foreground: ${light.mutedForegroundHsl};
  --accent: ${light.accentHsl};
  --accent-foreground: ${light.accentForegroundHsl};
  --destructive: ${light.destructiveHsl};
  --destructive-foreground: ${light.destructiveForegroundHsl};
  --border: ${light.borderHsl};
  --input: ${light.inputHsl};
  --input-bg: ${light.inputBg};
  --ring: ${light.ringHsl};
  --radius: ${light.controlRadiusCss};
  --radius-button: ${light.buttonRadiusCss};
  --radius-card: ${light.cardRadiusCss};
  --border-width: ${light.surfaceBorderPx}px;
  --panel-border-width: ${light.panelBorderPx}px;
  --control-border-width: ${light.controlBorderPx}px;
  --shadow-control: ${light.shadows.control};
  --shadow-card: ${light.shadows.card};
  --shadow-modal: ${light.shadows.modal};
  --ds-font-display: ${light.fontDisplayCss};
  --ds-font-sans: ${light.fontSansCss};
  --ds-font-mono: ${light.fontMonoCss};
}

.dark {
  --background: ${dark.backgroundHsl};
  --foreground: ${dark.foregroundHsl};
  --card: ${dark.cardHsl};
  --card-foreground: ${dark.cardForegroundHsl};
  --popover: ${dark.popoverHsl};
  --popover-foreground: ${dark.popoverForegroundHsl};
  --primary: ${dark.primaryActiveHsl};
  --primary-hover: ${dark.primaryHoverHsl};
  --primary-foreground: ${dark.primaryForegroundHsl};${
      config.colorCount >= 2
        ? `\n  --secondary: ${dark.secondaryActiveHsl};\n  --secondary-foreground: ${dark.secondaryForegroundHsl};`
        : ""
    }${
      config.colorCount === 3
        ? `\n  --tertiary: ${dark.tertiaryActiveHsl};\n  --tertiary-foreground: ${dark.tertiaryForegroundHsl};`
        : ""
    }
  --muted: ${dark.mutedHsl};
  --muted-foreground: ${dark.mutedForegroundHsl};
  --accent: ${dark.accentHsl};
  --accent-foreground: ${dark.accentForegroundHsl};
  --border: ${dark.borderHsl};
  --input: ${dark.inputHsl};
  --input-bg: ${dark.inputBg};
  --ring: ${dark.ringHsl};
  --shadow-control: ${dark.shadows.control};
  --shadow-card: ${dark.shadows.card};
  --shadow-modal: ${dark.shadows.modal};
}

${themeInlineBlock}
`;
  }

  return `${importsBlock}${cssCredit}:root {
${cssVarsScale("primary", scales.primary)}${
    config.colorCount >= 2 ? `\n${cssVarsScale("secondary", scales.secondary)}` : ""
  }${
    config.colorCount === 3 ? `\n${cssVarsScale("tertiary", scales.tertiary)}` : ""
  }
${cssVarsScale("neutral", scales.neutral)}
  --background: ${light.backgroundHsl};
  --foreground: ${light.foregroundHsl};
  --card: ${light.cardHsl};
  --card-foreground: ${light.cardForegroundHsl};
  --popover: ${light.popoverHsl};
  --popover-foreground: ${light.popoverForegroundHsl};
  --primary: ${light.primaryActiveHsl};
  --primary-hover: ${light.primaryHoverHsl};
  --primary-foreground: ${light.primaryForegroundHsl};
  --secondary: ${light.secondaryActiveHsl};
  --secondary-foreground: ${light.secondaryForegroundHsl};${
    config.colorCount === 3
      ? `\n  --tertiary: ${light.tertiaryActiveHsl};\n  --tertiary-foreground: ${light.tertiaryForegroundHsl};`
      : ""
  }
  --muted: ${light.mutedHsl};
  --muted-foreground: ${light.mutedForegroundHsl};
  --accent: ${light.accentHsl};
  --accent-foreground: ${light.accentForegroundHsl};
  --destructive: ${light.destructiveHsl};
  --destructive-foreground: ${light.destructiveForegroundHsl};
  --border: ${light.borderHsl};
  --input: ${light.inputHsl};
  --input-bg: ${light.inputBg};
  --ring: ${light.ringHsl};
  --radius: ${light.controlRadiusCss};
  --radius-button: ${light.buttonRadiusCss};
  --radius-card: ${light.cardRadiusCss};
  --border-width: ${light.surfaceBorderPx}px;
  --panel-border-width: ${light.panelBorderPx}px;
  --control-border-width: ${light.controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${light.density};
  --scrollbar-style: ${light.scrollbarStyle};
  --scrollbar-size: ${light.scrollbarSizeCss};
  --text-case: ${config.textCase ?? "natural"};
  --color-usage: ${light.colorUsage};
  --shadow-input: ${light.shadows.input};
  --shadow-control: ${light.shadows.control};
  --shadow-card: ${light.shadows.card};
  --shadow-raised: ${light.shadows.raised};
  --shadow-elevated: ${light.shadows.elevated};
  --shadow-floating: ${light.shadows.floating};
  --shadow-modal: ${light.shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --ds-font-display: ${light.fontDisplayCss};
  --ds-font-sans: ${light.fontSansCss};
  --ds-font-mono: ${light.fontMonoCss};
}

.dark {
  --background: ${dark.backgroundHsl};
  --foreground: ${dark.foregroundHsl};
  --card: ${dark.cardHsl};
  --card-foreground: ${dark.cardForegroundHsl};
  --popover: ${dark.popoverHsl};
  --popover-foreground: ${dark.popoverForegroundHsl};
  --primary: ${dark.primaryActiveHsl};
  --primary-hover: ${dark.primaryHoverHsl};
  --primary-foreground: ${dark.primaryForegroundHsl};
  --secondary: ${dark.secondaryActiveHsl};
  --secondary-foreground: ${dark.secondaryForegroundHsl};${
    config.colorCount === 3
      ? `\n  --tertiary: ${dark.tertiaryActiveHsl};\n  --tertiary-foreground: ${dark.tertiaryForegroundHsl};`
      : ""
  }
  --muted: ${dark.mutedHsl};
  --muted-foreground: ${dark.mutedForegroundHsl};
  --accent: ${dark.accentHsl};
  --accent-foreground: ${dark.accentForegroundHsl};
  --border: ${dark.borderHsl};
  --input: ${dark.inputHsl};
  --input-bg: ${dark.inputBg};
  --ring: ${dark.ringHsl};
  --shadow-input: ${dark.shadows.input};
  --shadow-control: ${dark.shadows.control};
  --shadow-card: ${dark.shadows.card};
  --shadow-raised: ${dark.shadows.raised};
  --shadow-elevated: ${dark.shadows.elevated};
  --shadow-floating: ${dark.shadows.floating};
  --shadow-modal: ${dark.shadows.modal};
}

${themeInlineBlock}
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
  const dual = resolveDualModeTokens(config, scales);
  const active = mode === "dark" ? dual.dark : dual.light;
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
        primary: active.primaryActiveHex,
        primaryForeground: active.primaryForegroundHex,
        ...(config.colorCount >= 2
          ? {
              secondary: active.secondaryActiveHex,
              secondaryForeground: active.secondaryForegroundHex,
            }
          : {}),
        ...(config.colorCount === 3
          ? {
              tertiary: active.tertiaryActiveHex,
              tertiaryForeground: active.tertiaryForegroundHex,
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
      borders: active.effectiveBorderMode,
      borderContrast: config.borderContrast ?? "balanced",
      inputVariant: config.inputVariant ?? "outline-box",
      density: active.density,
      surfaceBorderPx: active.surfaceBorderPx,
      panelBorderPx: active.panelBorderPx,
      controlBorderPx: active.controlBorderPx,
      controlRadiusPx: config.controlRadiusPx,
      buttonRadiusPx: config.buttonRadiusPx ?? config.controlRadiusPx,
      cardRadiusPx: config.cardRadiusPx,
      surfaceStyle: config.surfaceStyle,
    },
    elevation: {
      enabled: config.hasShadow,
      profile: config.hasShadow ? config.shadowSize : "none",
      intensity: config.hasShadow ? config.shadowStrength : "none",
      tiers: active.shadows,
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
  const dual = resolveDualModeTokens(config, scales);
  const light = dual.light;
  const dark = dual.dark;
  const active = mode === "dark" ? dark : light;
  const effectiveBorderMode = active.effectiveBorderMode;
  const surfaceBorderPx = active.surfaceBorderPx;
  const panelBorderPx = active.panelBorderPx;
  const controlBorderPx = active.controlBorderPx;
  const strictRulesSection = buildStrictComplianceRules(config, dual, mode);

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

> **Agent Auto-Rule:** Save/treat this spec as the project's persistent design rule (e.g. \`DESIGN.md\` referenced by \`AGENTS.md\` / \`CLAUDE.md\` / \`.cursor/rules/\`). Every future screen and new component must automatically inherit these tokens and reuse existing UI primitives without the user needing to ask again.

- **Colors (${config.colorCount} active):** Primary \`${active.primaryActiveHex}\` (fg \`${active.primaryForegroundHex}\`)${
      config.colorCount >= 2
        ? `, Secondary \`${active.secondaryActiveHex}\``
        : ""
    }${
      config.colorCount === 3
        ? `, Tertiary \`${active.tertiaryActiveHex}\``
        : ""
    }, Neutral \`${config.neutralScaleKey}\`.
- **Typography:** Display \`${config.displayFont}\` (\`${config.headingWeight}\`), Body \`${config.bodyFont}\` (\`${config.baseFontSizePx}px\`), Mono \`${config.monoFont}\`.
- **Borders & Radii:** Mode \`${effectiveBorderMode}\` (surface \`${surfaceBorderPx}px\`, control \`${controlBorderPx}px\`, contrast \`${config.borderContrast ?? "balanced"}\`), control radius \`${
      active.controlRadiusCss
    }\`, card radius \`${active.cardRadiusCss}\`.
- **Elevation & Effects:** Shadows \`${shadowLabel}\`, Material \`${config.materialMode}\` (blur \`${config.glassBlurPx}px\`), Button finish \`${config.buttonFillStyle}\` (\`${config.gradientAngle}\`), Specular rim \`${config.specularRim}\`.
- **Icons:** \`${iconPackage}\` at \`${config.iconSizePx}px\`.

${strictRulesSection}

\`\`\`css
${generateCssTokens(config, scales, true, mode).trim()}
\`\`\`
`;
  }

  const scaleYaml = (entries: typeof scales.primary) =>
    entries.map((e) => `    "${e.step}": "${e.hex}"`).join("\n");

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries.map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`).join("\n");

  const btnRadiusCss = active.buttonRadiusCss;
  const ctrlRadiusCss = active.controlRadiusCss;
  const controlHeightPx = active.densityControlHeightPx;
  const activeBgHex = active.backgroundHex;
  const activeSidebarHex = active.sidebarBgHex;
  const activeInkHex = active.foregroundHex;
  const glassAlpha = active.glassSurfaceAlpha;

  const typographyScaleSection = `
## Typography Scale (${config.typeScaleRatio ?? 1.25} ratio)
- **H1 / Display:** \`${Math.round(config.baseFontSizePx * Math.pow(config.typeScaleRatio ?? 1.25, 3))}px\` · font \`${config.displayFont}\` · weight \`${config.headingWeight}\` · tracking \`${config.headingTracking}\` · line-height \`1.15\`
- **H2 / Section:** \`${Math.round(config.baseFontSizePx * Math.pow(config.typeScaleRatio ?? 1.25, 2))}px\` · font \`${config.displayFont}\` · weight \`${config.headingWeight}\` · tracking \`${config.headingTracking}\` · line-height \`1.25\`
- **H3 / Card Title:** \`${Math.round(config.baseFontSizePx * (config.typeScaleRatio ?? 1.25))}px\` · font \`${config.displayFont}\` · weight \`600\` · line-height \`1.35\`
- **Body:** \`${config.baseFontSizePx}px\` · font \`${config.bodyFont}\` · weight \`400\` · line-height \`1.55\`
- **Caption / Meta:** \`${Math.max(11, Math.round(config.baseFontSizePx / (config.typeScaleRatio ?? 1.25))) }px\` · color \`hsl(var(--muted-foreground))\`
- **Code / Mono:** \`${Math.max(12, config.baseFontSizePx - 2)}px\` · font \`${config.monoFont}\` · \`tabular-nums\`
- **Text Case Rule:** \`${config.textCase ?? "natural"}\`${
    config.textCase === "ui-upper"
      ? " — Headings, buttons, badges, and table headers use `text-transform: uppercase; letter-spacing: 0.04em`."
      : config.textCase === "labels-upper"
      ? " — Badges, overlines, and table headers use `text-transform: uppercase; letter-spacing: 0.05em`."
      : config.textCase === "lowercase"
      ? " — Headings, buttons, badges, and table headers use `text-transform: lowercase`."
      : " — Keep natural mixed/sentence case across UI."
  }
`;

  const btnRecipeLines = (() => {
    const baseBorder = config.borderButtons
      ? `    border: var(--control-border-width) solid hsl(var(--border));`
      : `    border: none;`;
    switch (config.buttonFillStyle) {
      case "glossy":
        return `    background: linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 52%), hsl(var(--primary));
    color: hsl(var(--primary-foreground));
${baseBorder}`;
      case "gradient-tonal":
        return `    background: ${active.btnTonalGradPrimary};
    color: hsl(var(--primary-foreground));
${baseBorder}`;
      case "gradient-blend":
        return `    background: ${active.btnBlendGradPrimary};
    color: hsl(${active.btnBlendFgPrimaryHsl});
${baseBorder}`;
      case "ai-aurora":
        return `    background: ${active.btnAuroraGradPrimary};
    color: hsl(var(--primary-foreground));
${baseBorder}`;
      case "gradient-soft":
        return `    background: ${active.btnSoftGradPrimary};
    color: hsl(var(--foreground));
    border: 1px solid hsl(var(--primary) / 0.25);`;
      case "gradient-border":
        return `    background: linear-gradient(hsl(var(--card)), hsl(var(--card))) padding-box, ${active.btnBlendGradPrimary} border-box;
    color: hsl(var(--foreground));
    border: 1.5px solid transparent;`;
      case "glass":
        return `    background: hsl(var(--primary) / 0.16);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    color: hsl(var(--foreground));
    border: 1px solid hsl(var(--primary) / 0.32);`;
      default:
        return `    background: hsl(var(--primary));
    color: hsl(var(--primary-foreground));
${baseBorder}`;
    }
  })();

  const effectRecipesSection = `
## Effect & Surface Recipes (Pure CSS)
- **Surfaces (\`${config.surfaceStyle}\` / \`${config.materialMode}\`):**${
    config.materialMode !== "matte"
      ? `
  \`\`\`css
  .ds-surface {
    background: hsl(var(--card) / ${glassAlpha});
    backdrop-filter: blur(${config.glassBlurPx}px) saturate(${config.materialMode === "liquid" ? "1.6" : "1.2"});
    border: var(--border-width) solid hsl(var(--border));
    border-radius: var(--radius-card);${
      config.specularRim !== "off"
        ? `\n    box-shadow: var(--shadow-card), inset 0 1px 0 rgba(255,255,255,${config.specularRim === "crisp" ? "0.28" : "0.12"});`
        : `\n    box-shadow: var(--shadow-card);`
    }
  }
  \`\`\``
      : `
  \`\`\`css
  .ds-surface {
    background: ${config.fillCards === false ? "transparent" : config.surfaceStyle === "tonal" ? "hsl(var(--primary) / 0.08)" : config.surfaceStyle === "flat" ? "hsl(var(--muted))" : "hsl(var(--card))"};
    border: var(--border-width) solid hsl(var(--border));
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
  }
  \`\`\``
  }
- **Primary Button (\`${config.buttonFillStyle}\`):**
  \`\`\`css
  .ds-btn-primary {
    height: ${controlHeightPx}px;
    border-radius: var(--radius-button);
${btnRecipeLines}
  }
  .ds-btn-primary:hover {
    ${config.buttonFillStyle === "solid" ? "background: hsl(var(--primary-hover));" : "filter: brightness(0.92);"}
  }
  \`\`\`
- **Scrollbars (\`${active.scrollbarStyle}\`):**
  \`\`\`css
  * {
    scrollbar-width: ${active.scrollbarStyle === "classic" ? "auto" : "thin"};
    scrollbar-color: ${active.scrollbarStyle === "classic" ? "hsl(var(--foreground) / 0.35) hsl(var(--muted))" : "hsl(var(--foreground) / 0.22) transparent"};
  }
  ::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ::-webkit-scrollbar-track { background: ${active.scrollbarStyle === "classic" ? "hsl(var(--muted))" : "transparent"}; }
  ::-webkit-scrollbar-thumb {
    background: ${active.scrollbarStyle === "minimal" ? "hsl(var(--foreground) / 0.18)" : active.scrollbarStyle === "thin" ? "hsl(var(--foreground) / 0.22)" : "hsl(var(--foreground) / 0.3)"};
    border-radius: ${active.scrollbarStyle === "classic" ? "min(var(--radius), 9999px)" : "9999px"};
  }
  ::-webkit-scrollbar-thumb:hover { background: hsl(var(--foreground) / 0.42); }
  \`\`\`
`;

  const gradientScopeTargets = [
    config.gradientPrimary !== false ? "Primary CTA" : null,
    config.gradientSecondary !== false ? "Secondary/Tertiary" : null,
    config.gradientDestructive === true ? "Destructive" : null,
    config.gradientBadges === true ? "Badges" : null,
  ].filter(Boolean);
  const gradientScopeLabel =
    config.buttonFillStyle === "solid"
      ? ""
      : gradientScopeTargets.length > 0
      ? ` (applies to: ${gradientScopeTargets.join(", ")})`
      : " (disabled on all targets)";

  const componentSections =
    scope === "full"
      ? `
## Component Anatomy (Framework-Agnostic)
Apply these visual rules regardless of framework (HTML/CSS, Tailwind, React, Vue, Svelte) without altering existing component DOM structure:
- **Buttons & Triggers:** Height \`${controlHeightPx}px\` (\`${active.density}\` density), radius \`${btnRadiusCss}\`, ${config.borderButtons ? `border \`${controlBorderPx}px\`` : "borderless (`0px`)"}, finish \`${config.buttonFillStyle}\`${gradientScopeLabel}${config.buttonGlow !== "none" ? `, glow \`${config.buttonGlow}\`` : ""}. Hierarchies: *Primary* (\`--primary\` / \`--primary-foreground\`), *Secondary* (\`--secondary\`), *Outline* (transparent + \`--border\`), *Ghost* (transparent, hover \`--accent\`), *Destructive* (\`--destructive\` / \`--destructive-foreground\`).
- **Inputs, Selects & Textareas:** Height \`${controlHeightPx}px\`, radius \`${ctrlRadiusCss}\`, variant \`${config.inputVariant ?? "outline-box"}\` (${
          config.inputVariant === "filled-underline"
            ? "filled background with bottom border only"
            : config.inputVariant === "bevel"
            ? "inset 3D bevel borders"
            : "full outline border"
        }), fill \`${config.fillInputs !== false ? "var(--input-bg) / var(--background)" : "transparent"}\`, border \`${controlBorderPx}px\`, focus ring \`2px hsl(var(--ring))\`.
- **Cards, Dialogs, Popovers & Drawers:** Surface \`${config.surfaceStyle}\` (\`${config.materialMode}\`), radius \`${active.cardRadiusCss}\`, fill \`${config.fillCards !== false ? "var(--card)" : "transparent"}\`, border \`${surfaceBorderPx}px\`, shadow \`${config.hasShadow ? "var(--shadow-card) for cards / var(--shadow-modal) for overlays" : "none (0dp)"}\`.
- **Badges, Avatars & Tags:** Pill/item radius, fill \`${config.fillBadges !== false ? "enabled (never transparent-on-transparent)" : "outline-only"}\`, border \`${config.borderBadges ? `${controlBorderPx}px` : "0px"}\`, case \`${config.textCase ?? "natural"}\`.
- **Tables & Lists:** Wrap tables in a \`var(--radius-card)\` container with \`fill: ${config.fillTables !== false ? "var(--card)" : "transparent"}\`, outer/row dividers of \`${config.borderTables !== false ? `${surfaceBorderPx}px solid hsl(var(--border))` : "0px"}\`, row padding \`${active.density}\`, and \`tabular-nums\` on numeric cells. Avoid alternating zebra-stripe bands unless requested — use clean horizontal dividers with \`:hover { background: hsl(var(--accent)) }\`, and style toolbar buttons, pagination, and status pills using the system's button/badge tokens.
- **React / shadcn Variant Mapping (optional):** Button \`default | tonal | outline-primary | ghost-primary | secondary | outline | ghost | destructive | glossy | glass\`, Badge \`default | secondary${config.colorCount === 3 ? " | tertiary" : ""} | destructive | outline | soft | muted\`, Card \`flat | outline | tonal | glass\`.

## Component Inventory (${selectedComponents.length})
${
  selectedComponents.length > 0
    ? selectedComponents.map((c) => `- **${c.name}** (${c.atomic}): ${c.shortDesc}`).join("\n")
    : "_No components included (tokens & rules only)._"
}
`
      : "";

  return `---
name: "${config.systemName}"
slug: "${slug}"
schema: "designmd/v2"
default_mode: "${mode}"
direction: "${config.direction}"
color_usage: "${active.colorUsage}"
text_case: "${config.textCase ?? "natural"}"
border_contrast: "${config.borderContrast ?? "balanced"}"
input_variant: "${config.inputVariant ?? "outline-box"}"
density: "${active.density}"
scrollbar_style: "${active.scrollbarStyle}"
neutral_tone: "${config.neutralTone}"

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
  control_radius: "${ctrlRadiusCss}"
  card_radius: "${active.cardRadiusCss}"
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
    primary: "${active.primaryActiveHex}"
    primary_step: "${active.effectivePrimaryStep}"
    primary_foreground: "${active.primaryForegroundHex}"${
    config.colorCount >= 2
      ? `
    secondary: "${active.secondaryActiveHex}"
    secondary_step: "${active.effectiveSecondaryStep}"
    secondary_foreground: "${active.secondaryForegroundHex}"`
      : ""
  }${
    config.colorCount === 3
      ? `
    tertiary: "${active.tertiaryActiveHex}"
    tertiary_step: "${active.effectiveTertiaryStep}"
    tertiary_foreground: "${active.tertiaryForegroundHex}"`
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
> **Agent Auto-Rule:** Treat this file as the project's persistent UI contract (link it from \`AGENTS.md\`, \`CLAUDE.md\`, or \`.cursor/rules/\` if not already referenced). Every future screen and newly created component must automatically inherit these tokens and reuse existing UI primitives.

## Core Tokens & Guidelines
- **Active Theme Mode:** \`${mode}\` (build this UI in **${mode} mode** by default).
- **Canvas & Surfaces:** Canvas \`${activeBgHex}\`, sidebars \`${activeSidebarHex}\`, card style \`${config.surfaceStyle}\`.
- **Borders & Line Work:** Mode \`${effectiveBorderMode}\` (surface border \`${surfaceBorderPx}px\`, control border \`${controlBorderPx}px\`, contrast \`${config.borderContrast ?? "balanced"}\`).${
    surfaceBorderPx === 0
      ? " Avoid decorative 1px borders on cards, alerts, and containers; differentiate surfaces using soft background fills."
      : ""
  }
- **Primary Ink:** \`${activeInkHex}\` (avoid harsh pure \`#000000\` black).
- **Primary CTA:** \`${active.primaryActiveHex}\` background with \`${active.primaryForegroundHex}\` foreground (button finish: \`${config.buttonFillStyle}\`, angle \`${config.gradientAngle}\`${gradientScopeLabel ? `, ${gradientScopeLabel.slice(2, -1)}` : ""}).
- **Materials & Glass:** Surface material \`${config.materialMode}\`${
    config.materialMode !== "matte"
      ? ` with \`backdrop-filter: blur(${config.glassBlurPx}px)\` (${config.glassOpacity} translucency), specular rim \`${config.specularRim}\`, and ambient glow \`${config.ambientGlow}\`.`
      : `, specular rim \`${config.specularRim}\`.`
  }
- **Elevation / Shadows:** \`${shadowLabel}\`${
    config.hasShadow
      ? " — Use z-axis elevation tiers (`--shadow-input` < `--shadow-control` < `--shadow-card` < `--shadow-raised` < `--shadow-elevated` < `--shadow-floating` < `--shadow-modal`). Keep ghost, tonal, soft, and subtle controls flush (`0dp`)."
      : " — Flat `0dp` surfaces across controls and cards."
  }
- **Typography:** Headings in \`${config.displayFont}\` (\`${config.headingWeight}\`), body in \`${config.bodyFont}\`, code in \`${config.monoFont}\`.
- **Iconography:** \`${iconPackage}\` (\`${config.iconSizePx}px\`, stroke \`${config.iconStrokeWidth}px\`, container \`${config.iconContainerStyle}\`).
${typographyScaleSection}
## Web Fonts
${
  fontUrls.length > 0
    ? `\`\`\`html\n${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n")}\n\`\`\``
    : "_Built-in system font stack — no external stylesheet required._"
}

## CSS Custom Properties
\`\`\`css
:root {
${cssVarsScale("primary", scales.primary)}${
    config.colorCount >= 2 ? `\n${cssVarsScale("secondary", scales.secondary)}` : ""
  }${
    config.colorCount === 3 ? `\n${cssVarsScale("tertiary", scales.tertiary)}` : ""
  }
${cssVarsScale("neutral", scales.neutral)}
  --background: ${light.backgroundHsl};
  --foreground: ${light.foregroundHsl};
  --card: ${light.cardHsl};
  --card-foreground: ${light.cardForegroundHsl};
  --popover: ${light.popoverHsl};
  --popover-foreground: ${light.popoverForegroundHsl};
  --primary: ${light.primaryActiveHsl};
  --primary-hover: ${light.primaryHoverHsl};
  --primary-foreground: ${light.primaryForegroundHsl};
  --secondary: ${light.secondaryActiveHsl};
  --secondary-foreground: ${light.secondaryForegroundHsl};${
    config.colorCount === 3
      ? `\n  --tertiary: ${light.tertiaryActiveHsl};\n  --tertiary-foreground: ${light.tertiaryForegroundHsl};`
      : ""
  }
  --muted: ${light.mutedHsl};
  --muted-foreground: ${light.mutedForegroundHsl};
  --accent: ${light.accentHsl};
  --accent-foreground: ${light.accentForegroundHsl};
  --destructive: ${light.destructiveHsl};
  --destructive-foreground: ${light.destructiveForegroundHsl};
  --border: ${light.borderHsl};
  --input: ${light.inputHsl};
  --input-bg: ${light.inputBg};
  --ring: ${light.ringHsl};
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${light.cardRadiusCss};
  --border-width: ${surfaceBorderPx}px;
  --panel-border-width: ${panelBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${light.density};
  --scrollbar-style: ${light.scrollbarStyle};
  --scrollbar-size: ${light.scrollbarSizeCss};
  --text-case: ${config.textCase ?? "natural"};
  --color-usage: ${light.colorUsage};
  --shadow-input: ${light.shadows.input};
  --shadow-control: ${light.shadows.control};
  --shadow-card: ${light.shadows.card};
  --shadow-raised: ${light.shadows.raised};
  --shadow-elevated: ${light.shadows.elevated};
  --shadow-floating: ${light.shadows.floating};
  --shadow-modal: ${light.shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --font-display: ${light.fontDisplayCss};
  --font-sans: ${light.fontSansCss};
  --font-mono: ${light.fontMonoCss};
}

.dark {
  --background: ${dark.backgroundHsl};
  --foreground: ${dark.foregroundHsl};
  --card: ${dark.cardHsl};
  --card-foreground: ${dark.cardForegroundHsl};
  --popover: ${dark.popoverHsl};
  --popover-foreground: ${dark.popoverForegroundHsl};
  --primary: ${dark.primaryActiveHsl};
  --primary-hover: ${dark.primaryHoverHsl};
  --primary-foreground: ${dark.primaryForegroundHsl};
  --secondary: ${dark.secondaryActiveHsl};
  --secondary-foreground: ${dark.secondaryForegroundHsl};${
    config.colorCount === 3
      ? `\n  --tertiary: ${dark.tertiaryActiveHsl};\n  --tertiary-foreground: ${dark.tertiaryForegroundHsl};`
      : ""
  }
  --muted: ${dark.mutedHsl};
  --muted-foreground: ${dark.mutedForegroundHsl};
  --accent: ${dark.accentHsl};
  --accent-foreground: ${dark.accentForegroundHsl};
  --border: ${dark.borderHsl};
  --input: ${dark.inputHsl};
  --input-bg: ${dark.inputBg};
  --ring: ${dark.ringHsl};
  --shadow-input: ${dark.shadows.input};
  --shadow-control: ${dark.shadows.control};
  --shadow-card: ${dark.shadows.card};
  --shadow-raised: ${dark.shadows.raised};
  --shadow-elevated: ${dark.shadows.elevated};
  --shadow-floating: ${dark.shadows.floating};
  --shadow-modal: ${dark.shadows.modal};
}

${buildTailwindThemeInlineBlock(config)}
\`\`\`
${strictRulesSection}
${effectRecipesSection}${componentSections}`;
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
  const dual = resolveDualModeTokens(config, scales);
  const light = dual.light;
  const dark = dual.dark;
  const active = mode === "dark" ? dark : light;
  const btnRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
  const btnRadiusLabel = btnRadius === 9999 ? "full pill (9999px)" : `${btnRadius}px`;
  const ctrlRadiusLabel =
    config.controlRadiusPx === 9999 ? "full pill (9999px)" : `${config.controlRadiusPx}px`;
  const strictRules = buildStrictComplianceRules(config, dual, mode);

  return `Use the following visual design system for everything you build or refactor (universal spec for any stack or AI tool: Claude, ChatGPT, Cursor, Lovable, v0, Bolt, Antigravity, Claude Code, HTML/CSS, React, Vue). Do NOT invent random colors, bright borders, fonts, or corner radii.

PERSISTENCE RULE (zero-effort for future prompts): If you are working inside a code repository/project, save this spec as \`DESIGN.md\` (and reference it in \`AGENTS.md\`, \`CLAUDE.md\`, or \`.cursor/rules/\`) so every future screen and new component automatically inherits these tokens and reuses existing primitives without the user having to remind you.

DESIGN SYSTEM: ${config.systemName}
- Active mode: ${mode} (supports Light & Dark)
- Palette:
  * Primary brand color: ${active.primaryActiveHex} (text on primary: ${active.primaryForegroundHex})
  ${config.colorCount >= 2 ? `* Secondary color: ${active.secondaryActiveHex} (text on secondary: ${active.secondaryForegroundHex})\n  ` : ""}${config.colorCount === 3 ? `* Accent/Tertiary color: ${active.tertiaryActiveHex}\n  ` : ""}* Light surfaces: canvas ${light.backgroundHex}, sidebar ${light.sidebarBgHex}, card ${light.cardHex}, border ${light.borderHex}
  * Dark surfaces: canvas ${dark.backgroundHex}, sidebar ${dark.sidebarBgHex}, card ${dark.cardHex}, border ${dark.borderHex}
  * Neutral tone: ${config.neutralTone} (base ${config.neutralHex})
  * Color usage budget: ${active.colorUsage} (${
    active.colorUsage === "minimal"
      ? "~10% accent / 90% neutral"
      : active.colorUsage === "expressive"
      ? "60%+ accent coverage"
      : "~30% accent coverage"
  })
- Typography & Icons:
  * Headings: "${config.displayFont}" (weight ${config.headingWeight}, supported: ${getFontSupportedWeights(config.displayFont).join("/")}, tracking ${config.headingTracking})
  * Body text: "${config.bodyFont}" (${config.baseFontSizePx}px base)
  * Code / numbers: "${config.monoFont}"
  * Text case: ${config.textCase ?? "natural"}
  * Icon package: \`${iconPackage}\` (${config.iconSizePx}px)
${fontUrls.length > 0 ? `  * Font stylesheets:\n${fontUrls.map((u) => `    - ${u}`).join("\n")}` : ""}
- Shape & Feel:
  * Buttons radius: ${btnRadiusLabel} (finish: ${config.buttonFillStyle})
  * Inputs & selects radius: ${ctrlRadiusLabel} (${config.inputVariant ?? "outline-box"} style)
  * Cards & modals radius: ${config.cardRadiusPx}px (${config.surfaceStyle} surface)
  * Borders: ${active.effectiveBorderMode} (surface ${active.surfaceBorderPx}px, control ${active.controlBorderPx}px, ${config.borderContrast ?? "balanced"} contrast)
  * Spacing density: ${active.density}
  * Scrollbar: ${active.scrollbarStyle} (${active.scrollbarStyle === "minimal" ? "4px auto-hide" : active.scrollbarStyle === "thin" ? "6px trackless" : "10px structured track"})
  * Shadows: ${config.hasShadow ? `${config.shadowSize} (${config.shadowStrength})` : "none (flat)"}
  * Material: ${config.materialMode}${config.materialMode !== "matte" ? ` (blur ${config.glassBlurPx}px, ${config.glassOpacity})` : ""}

${strictRules}

CSS TOKENS (drop into your global stylesheet first):
\`\`\`css
${generateCssTokens(config, scales, true, mode).trim()}
\`\`\`
${
  scope === "full" && selectedComponents.length > 0
    ? `\nCOMPONENTS TO USE (${selectedComponents.length}):\n${selectedComponents
        .map((c) => `- ${c.name}: ${c.shortDesc}`)
        .join("\n")}`
    : ""
}
`;
}

interface DtcgShadowLayer {
  color: string;
  offsetX: string;
  offsetY: string;
  blur: string;
  spread: string;
  inset?: true;
}

function normalizeShadowDimension(dim?: string): string {
  if (!dim) return "0px";
  const trimmed = dim.trim();
  if (trimmed === "0" || trimmed === "-0") return "0px";
  return trimmed;
}

function cssShadowToDtcg(raw: string): DtcgShadowLayer | DtcgShadowLayer[] {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || trimmed === "none" || trimmed === "0 0 #0000") {
    return {
      color: "rgba(0,0,0,0)",
      offsetX: "0px",
      offsetY: "0px",
      blur: "0px",
      spread: "0px",
    };
  }

  const rawLayers = trimmed
    .split(/,(?![^(]*\))/)
    .map((layer) => layer.trim())
    .filter(Boolean);

  const parsedLayers: DtcgShadowLayer[] = rawLayers.map((layerStr) => {
    const isInset = /\binset\b/i.test(layerStr);
    const withoutInset = layerStr.replace(/\binset\b/gi, "").trim();
    const colorMatch = withoutInset.match(
      /(rgba?\([^)]+\)|hsla?\([^)]+\)|#[0-9a-fA-F]{3,8})/
    );
    const color = colorMatch ? colorMatch[1] : "rgba(0,0,0,0.12)";
    const dims = withoutInset
      .replace(color, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const parsed: DtcgShadowLayer = {
      color,
      offsetX: normalizeShadowDimension(dims[0]),
      offsetY: normalizeShadowDimension(dims[1]),
      blur: normalizeShadowDimension(dims[2]),
      spread: normalizeShadowDimension(dims[3]),
    };
    if (isInset) {
      parsed.inset = true;
    }
    return parsed;
  });

  if (parsedLayers.length === 0) {
    return {
      color: "rgba(0,0,0,0)",
      offsetX: "0px",
      offsetY: "0px",
      blur: "0px",
      spread: "0px",
    };
  }
  return parsedLayers.length === 1 ? parsedLayers[0] : parsedLayers;
}

export function generateAgentRule(
  config: DesignSystemConfig,
  scales: ComputedScales,
  target: "cursor" | "claude" | "agents",
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const iconPackage = ICON_PACKAGE_MAP[config.iconLibrary];
  const { effectiveBorderMode, surfaceBorderPx, controlBorderPx } =
    resolveExportGeometry(config, mode);
  const dual = resolveDualModeTokens(config, scales);
  const active = mode === "dark" ? dual.dark : dual.light;
  const strictRulesSection = buildStrictComplianceRules(
    config,
    dual,
    mode
  );
  const shadowLabel = config.hasShadow
    ? `${config.shadowSize} (${config.shadowStrength})`
    : "none";
  const compactCss = generateCssTokens(config, scales, true, mode).trim();

  const header =
    target === "cursor"
      ? `---
description: "${config.systemName} design system tokens, Tailwind v4 theme, and UI compliance rules"
globs: ["**/*.tsx", "**/*.jsx", "**/*.ts", "**/*.css", "**/*.html", "**/*.vue", "**/*.svelte"]
alwaysApply: true
---

# ${config.systemName} — IDE Design System Rule

> Save to \`.cursor/rules/design-system.mdc\`. Apply these tokens and compliance rules automatically to all UI code.`
      : target === "claude"
      ? `# ${config.systemName} — Design System Rules (\`CLAUDE.md\`)

> Place in your repository root as \`CLAUDE.md\` (or append to your existing \`CLAUDE.md\`). Coding agents must apply these tokens and compliance rules to every screen and component.`
      : `# ${config.systemName} — Design System Rules (\`AGENTS.md\`)

> Place in your repository root as \`AGENTS.md\` (or append to your existing \`AGENTS.md\`). Coding agents must apply these tokens and compliance rules to every screen and component.`;

  return `${header}

## Core Tokens Summary
- **Active Mode:** \`${mode}\` (Light & Dark tokens included)
- **Colors (${config.colorCount} active):** Primary \`${active.primaryActiveHex}\` (fg \`${active.primaryForegroundHex}\`)${
    config.colorCount >= 2
      ? `, Secondary \`${active.secondaryActiveHex}\` (fg \`${active.secondaryForegroundHex}\`)`
      : ""
  }${
    config.colorCount === 3
      ? `, Tertiary \`${active.tertiaryActiveHex}\` (fg \`${active.tertiaryForegroundHex}\`)`
      : ""
  }, Neutral \`${config.neutralScaleKey}\`.
- **Typography:** Display \`${config.displayFont}\` (\`${config.headingWeight}\`), Body \`${config.bodyFont}\` (\`${config.baseFontSizePx}px\`), Mono \`${config.monoFont}\`.
- **Borders & Radii:** Mode \`${effectiveBorderMode}\` (surface \`${surfaceBorderPx}px\`, control \`${controlBorderPx}px\`, contrast \`${config.borderContrast ?? "balanced"}\`), control radius \`${
    config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`
  }\`, card radius \`${config.cardRadiusPx}px\`.
- **Elevation & Effects:** Shadows \`${shadowLabel}\`, Material \`${config.materialMode}\` (blur \`${config.glassBlurPx}px\`), Button finish \`${config.buttonFillStyle}\` (\`${config.gradientAngle}\`), Specular rim \`${config.specularRim}\`.
- **Icons:** \`${iconPackage}\` at \`${config.iconSizePx}px\`.

${strictRulesSection}

## CSS Tokens & Tailwind v4 Theme
Drop this into your global CSS file (works out of the box with Tailwind v4 \`@theme inline\`):

\`\`\`css
${compactCss}
\`\`\`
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
    case "cursor":
      return {
        filename: "design-system.mdc",
        mimeType: "text/markdown;charset=utf-8",
        content: generateAgentRule(config, scales, "cursor", mode),
        formatLabel: "Cursor (.mdc)",
      };
    case "claude":
      return {
        filename: "CLAUDE.md",
        mimeType: "text/markdown;charset=utf-8",
        content: generateAgentRule(config, scales, "claude", mode),
        formatLabel: "CLAUDE.md",
      };
    case "agents":
      return {
        filename: "AGENTS.md",
        mimeType: "text/markdown;charset=utf-8",
        content: generateAgentRule(config, scales, "agents", mode),
        formatLabel: "AGENTS.md",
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
      const dual = resolveDualModeTokens(config, scales);
      const light = dual.light;
      const dark = dual.dark;

      const toScale = (arr: { step: string; hex: string }[]) =>
        Object.fromEntries(
          arr.map((s) => [s.step, { $value: s.hex, $type: "color" }])
        );
      const scaleGroups: Array<{
        key: "primary" | "secondary" | "tertiary" | "neutral";
        entries: { step: string; hex: string }[];
      }> = [
        { key: "primary", entries: scales.primary },
        ...(config.colorCount >= 2
          ? [{ key: "secondary" as const, entries: scales.secondary }]
          : []),
        ...(config.colorCount === 3
          ? [{ key: "tertiary" as const, entries: scales.tertiary }]
          : []),
        { key: "neutral", entries: scales.neutral },
      ];

      const toColorToken = (
        hex: string,
        preferredGroup?: "primary" | "secondary" | "tertiary" | "neutral"
      ) => {
        const target = hex.toUpperCase();
        const ordered = preferredGroup
          ? [
              ...scaleGroups.filter((g) => g.key === preferredGroup),
              ...scaleGroups.filter((g) => g.key !== preferredGroup),
            ]
          : scaleGroups;
        for (const group of ordered) {
          const match = group.entries.find(
            (e) => e.hex.toUpperCase() === target
          );
          if (match) {
            return {
              $value: `{core.color.${group.key}.${match.step}}`,
              $type: "color",
            };
          }
        }
        return { $value: hex, $type: "color" };
      };

      const buildModeSemanticTokens = (m: typeof light) => ({
        background: toColorToken(m.backgroundHex, "neutral"),
        foreground: toColorToken(m.foregroundHex, "neutral"),
        card: toColorToken(m.cardHex, "neutral"),
        cardForeground: toColorToken(m.cardForegroundHex, "neutral"),
        popover: toColorToken(m.popoverHex, "neutral"),
        popoverForeground: toColorToken(m.popoverForegroundHex, "neutral"),
        sidebar: toColorToken(m.sidebarBgHex, "neutral"),
        primary: toColorToken(m.primaryActiveHex, "primary"),
        primaryHover: toColorToken(m.primaryHoverHex, "primary"),
        primaryForeground: toColorToken(m.primaryForegroundHex, "neutral"),
        ...(config.colorCount >= 2
          ? {
              secondary: toColorToken(m.secondaryActiveHex, "secondary"),
              secondaryForeground: toColorToken(
                m.secondaryForegroundHex,
                "neutral"
              ),
            }
          : {}),
        ...(config.colorCount === 3
          ? {
              tertiary: toColorToken(m.tertiaryActiveHex, "tertiary"),
              tertiaryForeground: toColorToken(
                m.tertiaryForegroundHex,
                "neutral"
              ),
            }
          : {}),
        muted: toColorToken(m.mutedHex, "neutral"),
        mutedForeground: toColorToken(m.mutedForegroundHex, "neutral"),
        accent: toColorToken(m.accentHex, "neutral"),
        accentForeground: toColorToken(m.accentForegroundHex, "neutral"),
        destructive: toColorToken(m.destructiveHex),
        destructiveForeground: toColorToken(m.destructiveForegroundHex),
        border: toColorToken(m.borderHex, "neutral"),
        input: toColorToken(m.inputHex, "neutral"),
        ring: toColorToken(m.ringHex, "primary"),
        shadow: {
          input: { $value: cssShadowToDtcg(m.shadows.input), $type: "shadow" },
          control: {
            $value: cssShadowToDtcg(m.shadows.control),
            $type: "shadow",
          },
          card: { $value: cssShadowToDtcg(m.shadows.card), $type: "shadow" },
          raised: {
            $value: cssShadowToDtcg(m.shadows.raised),
            $type: "shadow",
          },
          elevated: {
            $value: cssShadowToDtcg(m.shadows.elevated),
            $type: "shadow",
          },
          floating: {
            $value: cssShadowToDtcg(m.shadows.floating),
            $type: "shadow",
          },
          modal: { $value: cssShadowToDtcg(m.shadows.modal), $type: "shadow" },
        },
      });

      const headingWeightNum = parseInt(config.headingWeight, 10) || 600;

      const figmaTokens = {
        $extensions: {
          "com.des.studio": {
            systemName: config.systemName,
            slug,
            defaultMode: mode,
            direction: config.direction,
            density: light.density,
            textCase: config.textCase ?? "natural",
            colorUsage: light.colorUsage,
            borderContrast: config.borderContrast ?? "balanced",
            inputVariant: config.inputVariant ?? "outline-box",
            scrollbarStyle: light.scrollbarStyle,
            surfaceStyle: config.surfaceStyle,
            materialMode: config.materialMode,
            buttonFillStyle: config.buttonFillStyle,
            iconLibrary: config.iconLibrary,
          },
        },
        core: {
          color: {
            primary: toScale(scales.primary),
            ...(config.colorCount >= 2
              ? { secondary: toScale(scales.secondary) }
              : {}),
            ...(config.colorCount === 3
              ? { tertiary: toScale(scales.tertiary) }
              : {}),
            neutral: toScale(scales.neutral),
          },
          radius: {
            control: { $value: light.controlRadiusCss, $type: "dimension" },
            button: { $value: light.buttonRadiusCss, $type: "dimension" },
            card: { $value: light.cardRadiusCss, $type: "dimension" },
          },
          borderWidth: {
            surface: { $value: `${light.surfaceBorderPx}px`, $type: "dimension" },
            panel: { $value: `${light.panelBorderPx}px`, $type: "dimension" },
            control: { $value: `${light.controlBorderPx}px`, $type: "dimension" },
          },
          spacing: {
            controlHeight: {
              $value: `${light.densityControlHeightPx}px`,
              $type: "dimension",
            },
          },
          material: {
            glassBlur: { $value: `${config.glassBlurPx}px`, $type: "dimension" },
            glassOpacity: { $value: light.glassSurfaceAlpha, $type: "number" },
          },
          fontFamily: {
            display: { $value: config.displayFont, $type: "fontFamily" },
            body: { $value: config.bodyFont, $type: "fontFamily" },
            mono: { $value: config.monoFont, $type: "fontFamily" },
          },
          fontSize: {
            base: { $value: `${config.baseFontSizePx}px`, $type: "dimension" },
            h1: {
              $value: `${Math.round(config.baseFontSizePx * Math.pow(config.typeScaleRatio ?? 1.25, 3))}px`,
              $type: "dimension",
            },
            h2: {
              $value: `${Math.round(config.baseFontSizePx * Math.pow(config.typeScaleRatio ?? 1.25, 2))}px`,
              $type: "dimension",
            },
            h3: {
              $value: `${Math.round(config.baseFontSizePx * (config.typeScaleRatio ?? 1.25))}px`,
              $type: "dimension",
            },
            caption: {
              $value: `${Math.max(11, Math.round(config.baseFontSizePx / (config.typeScaleRatio ?? 1.25)))}px`,
              $type: "dimension",
            },
            mono: {
              $value: `${Math.max(12, config.baseFontSizePx - 2)}px`,
              $type: "dimension",
            },
          },
          fontWeight: {
            heading: { $value: headingWeightNum, $type: "fontWeight" },
            subheading: { $value: 600, $type: "fontWeight" },
            body: { $value: 400, $type: "fontWeight" },
          },
          letterSpacing: {
            heading: { $value: config.headingTracking, $type: "dimension" },
          },
        },
        light: buildModeSemanticTokens(light),
        dark: buildModeSemanticTokens(dark),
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
        config: serializeUidConfig(config, mode),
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
