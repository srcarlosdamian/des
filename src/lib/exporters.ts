import { hexToHslCss, hslToHex, resolveModePrimary } from "@/lib/colorEngine";
import {
  computeShadows,
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import {
  getCssFontFamilyValue,
  getFontStylesheetUrls,
  getFontSupportedWeights,
} from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { buildStandaloneHtmlDocument } from "@/lib/htmlExporter";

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
    panelBorderPx,
    controlBorderPx,
    shadows,
  };
}

function hslCssToHex(hslCss: string): string {
  const parts = hslCss.trim().split(/\s+/);
  if (parts.length < 3) return "#000000";
  const h = parseFloat(parts[0]) || 0;
  const s = parseFloat(parts[1]) || 0;
  const l = parseFloat(parts[2]) || 0;
  return hslToHex(h, s, l);
}

function shiftHslLightness(hslCss: string, delta: number): string {
  if (!delta) return hslCss;
  const parts = hslCss.trim().split(/\s+/);
  if (parts.length < 3) return hslCss;
  const l = parseFloat(parts[2]);
  if (Number.isNaN(l)) return hslCss;
  const clamped = Math.max(0, Math.min(100, Math.round((l + delta) * 10) / 10));
  return `${parts[0]} ${parts[1]} ${clamped}%`;
}

interface ModeSurfaces {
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
  const n = (step: string) =>
    scales.neutral.find((e) => e.step === step)?.hsl ?? scales.neutral[0].hsl;
  const p = (step: string) =>
    scales.primary.find((e) => e.step === step)?.hsl ?? scales.primary[0].hsl;
  const borderContrast = config.borderContrast ?? "balanced";
  const delta = config.surfaceLightnessOffset ?? 0;

  const lightBgHsl = shiftHslLightness(
    config.canvasPureWhite ? "0 0% 100%" : n("50"),
    delta
  );
  const lightCardHsl = shiftHslLightness(
    config.surfaceStyle === "tonal" ? p("50") : "0 0% 100%",
    delta
  );
  const lightSidebarHsl = n("50");
  const lightMutedHsl = n("100");
  const lightAccentHsl = n("100");
  const lightBorderHsl =
    borderContrast === "hairline"
      ? n("100")
      : borderContrast === "high"
      ? n("400")
      : n("200");

  const [nHue = "0", nSat = "0%"] = n("950").split(" ");
  const rawDarkBg =
    config.neutralTone === "oled"
      ? `${nHue} ${nSat} 0%`
      : config.neutralTone === "carbon"
      ? `${nHue} ${nSat} 1%`
      : config.neutralTone === "onyx"
      ? `${nHue} ${nSat} 2%`
      : config.neutralTone === "obsidian"
      ? `${nHue} ${nSat} 3%`
      : config.neutralTone === "charcoal"
      ? `${nHue} ${nSat} 5%`
      : config.neutralTone === "graphite"
      ? `${nHue} ${nSat} 7%`
      : config.neutralTone === "mist"
      ? n("800")
      : config.neutralTone === "soft"
      ? n("900")
      : n("950");
  const rawDarkSidebar =
    config.neutralTone === "oled"
      ? `${nHue} ${nSat} 4%`
      : config.neutralTone === "carbon" || config.neutralTone === "onyx"
      ? `${nHue} ${nSat} 5%`
      : config.neutralTone === "obsidian"
      ? `${nHue} ${nSat} 6%`
      : config.neutralTone === "charcoal"
      ? `${nHue} ${nSat} 8%`
      : config.neutralTone === "graphite"
      ? `${nHue} ${nSat} 10%`
      : config.neutralTone === "mist"
      ? n("700")
      : config.neutralTone === "soft"
      ? n("800")
      : config.neutralTone === "deep"
      ? n("950")
      : n("900");
  const rawDarkCard =
    config.surfaceStyle === "tonal"
      ? p("950")
      : config.neutralTone === "oled"
      ? `${nHue} ${nSat} 7%`
      : config.neutralTone === "carbon"
      ? `${nHue} ${nSat} 8%`
      : config.neutralTone === "onyx"
      ? `${nHue} ${nSat} 9%`
      : config.neutralTone === "obsidian"
      ? `${nHue} ${nSat} 10%`
      : config.neutralTone === "charcoal"
      ? `${nHue} ${nSat} 12%`
      : config.neutralTone === "graphite"
      ? `${nHue} ${nSat} 14%`
      : config.neutralTone === "mist"
      ? n("700")
      : config.neutralTone === "elevated" || config.neutralTone === "soft"
      ? n("800")
      : n("900");
  const darkInteractive =
    config.neutralTone === "oled"
      ? `${nHue} ${nSat} 12%`
      : config.neutralTone === "carbon"
      ? `${nHue} ${nSat} 13%`
      : config.neutralTone === "onyx"
      ? `${nHue} ${nSat} 14%`
      : config.neutralTone === "obsidian"
      ? `${nHue} ${nSat} 15%`
      : config.neutralTone === "charcoal"
      ? `${nHue} ${nSat} 17%`
      : config.neutralTone === "graphite"
      ? `${nHue} ${nSat} 19%`
      : config.neutralTone === "mist"
      ? n("600")
      : config.neutralTone === "soft" || config.neutralTone === "elevated"
      ? n("700")
      : n("800");
  const darkBgHsl = shiftHslLightness(rawDarkBg, delta);
  const darkSidebarHsl = shiftHslLightness(rawDarkSidebar, delta);
  const darkCardHsl = shiftHslLightness(rawDarkCard, delta);
  const darkBorderHsl =
    borderContrast === "hairline"
      ? `${nHue} ${nSat} 12%`
      : borderContrast === "high"
      ? n("500")
      : darkInteractive;

  return {
    light: {
      bgHsl: lightBgHsl,
      bgHex: hslCssToHex(lightBgHsl),
      cardHsl: lightCardHsl,
      cardHex: hslCssToHex(lightCardHsl),
      sidebarHsl: lightSidebarHsl,
      sidebarHex: hslCssToHex(lightSidebarHsl),
      mutedHsl: lightMutedHsl,
      mutedHex: hslCssToHex(lightMutedHsl),
      accentHsl: lightAccentHsl,
      accentHex: hslCssToHex(lightAccentHsl),
      borderHsl: lightBorderHsl,
      borderHex: hslCssToHex(lightBorderHsl),
    },
    dark: {
      bgHsl: darkBgHsl,
      bgHex: hslCssToHex(darkBgHsl),
      cardHsl: darkCardHsl,
      cardHex: hslCssToHex(darkCardHsl),
      sidebarHsl: darkSidebarHsl,
      sidebarHex: hslCssToHex(darkSidebarHsl),
      mutedHsl: darkInteractive,
      mutedHex: hslCssToHex(darkInteractive),
      accentHsl: darkInteractive,
      accentHex: hslCssToHex(darkInteractive),
      borderHsl: darkBorderHsl,
      borderHex: hslCssToHex(darkBorderHsl),
    },
  };
}

function buildStrictComplianceRules(
  config: DesignSystemConfig,
  surfaces: { light: ModeSurfaces; dark: ModeSurfaces },
  mode: "light" | "dark",
  surfaceBorderPx: number,
  controlBorderPx: number
): string {
  const active = mode === "dark" ? surfaces.dark : surfaces.light;
  const controlHeightPx =
    config.controlHeightPx ??
    (config.density === "compact" ? 32 : config.density === "spacious" ? 42 : 36);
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

  const panelBorderPx =
    config.borderPanels !== undefined
      ? config.borderPanels
        ? config.borderWidthPx > 0
          ? config.borderWidthPx
          : 1
        : 0
      : surfaceBorderPx;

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
- **Surface Hierarchy (${mode} active):** Canvas \`${active.bgHex}\`, Sidebar \`${active.sidebarHex}\`, Card \`${active.cardHex}\`, Muted/Accent \`${active.mutedHex}\`, Border \`${active.borderHex}\`. Never leave avatars, badges, or cards transparent-on-transparent when fills are enabled, and keep ghost/tonal/soft buttons flush (\`0dp\`).
- **Post-Application Design System Audit & Report (Required):** After applying these tokens, scan the entire project for UI/token drift and **fix or flag** any mismatches before finishing: (1) **Size & height consistency** — detect oversized buttons/inputs or mismatched control heights in the same toolbar/form and normalize them to \`${controlHeightPx}px\` (\`${config.density ?? "comfortable"}\` density), (2) **Hardcoded colors & contrast** — verify zero \`#000\`/\`bg-white\`/\`text-black\`/\`bg-zinc-*\`/\`border-gray-*\`/\`border-white/*\` overrides remain and canvas/card/border matches \`${active.bgHex}\` / \`${active.cardHex}\` / \`${active.borderHex}\` (\`${borderContrast}\`), (3) **Borders, radii & shadows** — remove stray \`1px\` borders or shadows when \`borderWidth === 0px\` or \`hasShadow === false\`, (4) **Typography & casing** — confirm \`${config.displayFont}\` (\`${effectiveHeadingWeight}\`) / \`${config.bodyFont}\` are loaded and \`${textCase}\` casing is respected, (5) **Interactive & dual-mode parity** — verify hover/focus states, \`${scrollbarStyle}\` (\`${scrollbarPx}px\`) scrollbars, and both \`:root\` + \`.dark\` modes. End your response with a brief **Design System Audit** listing what you normalized and any remaining component/layout inconsistencies you recommend fixing.`;
}

export function generateCssTokens(
  config: DesignSystemConfig,
  scales: ComputedScales,
  compact = false,
  resolvedMode?: "light" | "dark"
): string {
  const mode = resolvedMode ?? getFallbackMode(config);
  const fontUrls = collectFontUrls(config);
  const { surfaceBorderPx, panelBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config, mode);
  const surfaces = resolveExportSurfaces(config, scales);
  const lightPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.light.bgHex,
    "light"
  );
  const darkPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.dark.bgHex,
    "dark"
  );
  const darkPrimaryOverride = darkPrimary.adapted
    ? `\n  --primary: ${darkPrimary.hsl};\n  --primary-foreground: ${darkPrimary.fgHsl};`
    : "";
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
  const primaryFgHsl = hexToHslCss(scales.primaryForegroundHex);
  const secondaryFgHsl =
    config.colorCount >= 2 ? hexToHslCss(scales.secondaryForegroundHex) : "var(--neutral-950)";
  const tertiaryFgHsl =
    config.colorCount === 3 ? hexToHslCss(scales.tertiaryForegroundHex) : "var(--neutral-950)";
  const primaryActiveHsl = hexToHslCss(scales.primaryActiveHex);
  const primaryHoverIdx = Math.min(scales.primary.length - 1, Math.max(0, scales.primary.findIndex((e) => e.step === config.primaryStepUsed) + 1));
  const primaryHoverHsl = scales.primary[primaryHoverIdx]?.hsl ?? primaryActiveHsl;
  const scrollbarStyleVal = config.scrollbarStyle ?? "minimal";
  const scrollbarSizeCss = scrollbarStyleVal === "minimal" ? "4px" : scrollbarStyleVal === "thin" ? "6px" : "10px";
  const secondaryActiveHsl =
    config.colorCount >= 2 ? hexToHslCss(scales.secondaryActiveHex) : scales.neutral[2].hsl;
  const tertiaryActiveHsl =
    config.colorCount === 3 ? hexToHslCss(scales.tertiaryActiveHex) : scales.neutral[2].hsl;
  const displayFontCss = getCssFontFamilyValue(config.displayFont, "sans");
  const bodyFontCss = getCssFontFamilyValue(config.bodyFont, "sans");
  const monoFontCss = getCssFontFamilyValue(config.monoFont, "mono");

  const cssCredit = "/* Des Design System · Created by Carlos Damian (https://carlosdamian.com) */\n";
  const themeInlineBlock = buildTailwindThemeInlineBlock(config);

  if (compact) {
    return `${importsBlock}${cssCredit}:root {
  --background: ${surfaces.light.bgHsl};
  --foreground: ${scales.neutral[10].hsl};
  --card: ${surfaces.light.cardHsl};
  --card-foreground: ${scales.neutral[10].hsl};
  --popover: ${surfaces.light.cardHsl};
  --popover-foreground: ${scales.neutral[10].hsl};
  --primary: ${lightPrimary.hsl};
  --primary-hover: ${primaryHoverHsl};
  --primary-foreground: ${lightPrimary.fgHsl};${
      config.colorCount >= 2
        ? `\n  --secondary: ${secondaryActiveHsl};\n  --secondary-foreground: ${secondaryFgHsl};`
        : ""
    }${
      config.colorCount === 3
        ? `\n  --tertiary: ${tertiaryActiveHsl};\n  --tertiary-foreground: ${tertiaryFgHsl};`
        : ""
    }
  --muted: ${surfaces.light.mutedHsl};
  --muted-foreground: ${scales.neutral[6].hsl};
  --accent: ${surfaces.light.accentHsl};
  --accent-foreground: ${scales.neutral[10].hsl};
  --destructive: 4 74% 49%;
  --destructive-foreground: 0 0% 100%;
  --border: ${surfaces.light.borderHsl};
  --input: ${surfaces.light.borderHsl};
  --ring: ${scales.primary[4].hsl};
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --panel-border-width: ${panelBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-modal: ${shadows.modal};
  --ds-font-display: ${displayFontCss};
  --ds-font-sans: ${bodyFontCss};
  --ds-font-mono: ${monoFontCss};
}

.dark {
  --background: ${surfaces.dark.bgHsl};
  --foreground: ${scales.neutral[0].hsl};
  --card: ${surfaces.dark.cardHsl};
  --card-foreground: ${scales.neutral[0].hsl};
  --popover: ${surfaces.dark.cardHsl};
  --popover-foreground: ${scales.neutral[0].hsl};${darkPrimaryOverride}
  --muted: ${surfaces.dark.mutedHsl};
  --muted-foreground: ${scales.neutral[3].hsl};
  --accent: ${surfaces.dark.accentHsl};
  --accent-foreground: ${scales.neutral[0].hsl};
  --border: ${surfaces.dark.borderHsl};
  --input: ${surfaces.dark.borderHsl};
  --shadow-control: ${darkShadows.control};
  --shadow-card: ${darkShadows.card};
  --shadow-modal: ${darkShadows.modal};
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
  --background: ${surfaces.light.bgHsl};
  --foreground: var(--neutral-950);
  --card: ${surfaces.light.cardHsl};
  --card-foreground: var(--neutral-950);
  --popover: ${surfaces.light.cardHsl};
  --popover-foreground: var(--neutral-950);
  --primary: ${lightPrimary.hsl};
  --primary-hover: ${primaryHoverHsl};
  --primary-foreground: ${lightPrimary.fgHsl};${
    config.colorCount >= 2
      ? `\n  --secondary: ${secondaryActiveHsl};\n  --secondary-foreground: ${secondaryFgHsl};`
      : ""
  }${
    config.colorCount === 3
      ? `\n  --tertiary: ${tertiaryActiveHsl};\n  --tertiary-foreground: ${tertiaryFgHsl};`
      : ""
  }
  --muted: ${surfaces.light.mutedHsl};
  --muted-foreground: var(--neutral-600);
  --accent: ${surfaces.light.accentHsl};
  --accent-foreground: var(--neutral-950);
  --destructive: 4 74% 49%;
  --destructive-foreground: 0 0% 100%;
  --border: ${surfaces.light.borderHsl};
  --input: ${surfaces.light.borderHsl};
  --ring: var(--primary-400);
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --panel-border-width: ${panelBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${config.density ?? "comfortable"};
  --scrollbar-style: ${config.scrollbarStyle ?? "minimal"};
  --scrollbar-size: ${(config.scrollbarStyle ?? "minimal") === "minimal" ? "4px" : (config.scrollbarStyle ?? "minimal") === "thin" ? "6px" : "10px"};
  --text-case: ${config.textCase ?? "natural"};
  --color-usage: ${config.colorUsage ?? "balanced"};
  --shadow-input: ${shadows.input};
  --shadow-control: ${shadows.control};
  --shadow-card: ${shadows.card};
  --shadow-raised: ${shadows.raised};
  --shadow-elevated: ${shadows.elevated};
  --shadow-modal: ${shadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --ds-font-display: ${displayFontCss};
  --ds-font-sans: ${bodyFontCss};
  --ds-font-mono: ${monoFontCss};
}

.dark {
  --background: ${surfaces.dark.bgHsl};
  --foreground: var(--neutral-50);
  --card: ${surfaces.dark.cardHsl};
  --card-foreground: var(--neutral-50);
  --popover: ${surfaces.dark.cardHsl};
  --popover-foreground: var(--neutral-50);${darkPrimaryOverride}
  --muted: ${surfaces.dark.mutedHsl};
  --muted-foreground: var(--neutral-300);
  --accent: ${surfaces.dark.accentHsl};
  --accent-foreground: var(--neutral-50);
  --border: ${surfaces.dark.borderHsl};
  --input: ${surfaces.dark.borderHsl};
  --shadow-control: ${darkShadows.control};
  --shadow-card: ${darkShadows.card};
  --shadow-modal: ${darkShadows.modal};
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
  const { effectiveBorderMode, surfaceBorderPx, panelBorderPx, controlBorderPx, shadows } =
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
  const { effectiveBorderMode, surfaceBorderPx, panelBorderPx, controlBorderPx, shadows } =
    resolveExportGeometry(config, mode);
  const surfaces = resolveExportSurfaces(config, scales);
  const lightPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.light.bgHex,
    "light"
  );
  const darkPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.dark.bgHex,
    "dark"
  );
  const darkPrimaryOverride = darkPrimary.adapted
    ? `\n  --primary: ${darkPrimary.hsl};\n  --primary-foreground: ${darkPrimary.fgHsl};`
    : "";
  const strictRulesSection = buildStrictComplianceRules(
    config,
    surfaces,
    mode,
    surfaceBorderPx,
    controlBorderPx
  );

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
- **Borders & Radii:** Mode \`${effectiveBorderMode}\` (surface \`${surfaceBorderPx}px\`, control \`${controlBorderPx}px\`, contrast \`${config.borderContrast ?? "balanced"}\`), control radius \`${
      config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`
    }\`, card radius \`${config.cardRadiusPx}px\`.
- **Elevation & Effects:** Shadows \`${shadowLabel}\`, Material \`${config.materialMode}\` (blur \`${config.glassBlurPx}px\`), Button finish \`${config.buttonFillStyle}\` (\`${config.gradientAngle}\`), Specular rim \`${config.specularRim}\`.
- **Icons:** \`${iconPackage}\` at \`${config.iconSizePx}px\`.

${strictRulesSection}

\`\`\`css
${generateCssTokens(config, scales, true, mode).trim()}
\`\`\`
`;
  }

  const lightShadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    false,
    surfaceBorderPx > 0
  );
  const darkShadows = computeShadows(
    config.hasShadow,
    config.shadowSize,
    config.shadowStrength,
    true,
    surfaceBorderPx > 0
  );
  const isDark = mode === "dark";
  const scaleYaml = (entries: typeof scales.primary) =>
    entries.map((e) => `    "${e.step}": "${e.hex}"`).join("\n");

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries.map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`).join("\n");

  const btnRadiusCss =
    (config.buttonRadiusPx ?? config.controlRadiusPx) === 9999
      ? "9999px"
      : `${config.buttonRadiusPx ?? config.controlRadiusPx}px`;
  const ctrlRadiusCss =
    config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`;
  const controlHeightPx =
    config.controlHeightPx ??
    (config.density === "compact" ? 32 : config.density === "spacious" ? 42 : 36);
  const activeSurfaces = isDark ? surfaces.dark : surfaces.light;
  const activeBgHex = activeSurfaces.bgHex;
  const activeSidebarHex = activeSurfaces.sidebarHex;
  const activeInkHex = isDark ? scales.neutral[0].hex : scales.neutral[10].hex;
  const glassAlpha =
    config.glassOpacity === "dense"
      ? 0.82
      : config.glassOpacity === "sheer"
      ? 0.42
      : 0.65;

  const typographyScaleSection = `
## Typography Scale
- **H1 / Display:** \`${Math.round(config.baseFontSizePx * 2.25)}px\` · font \`${config.displayFont}\` · weight \`${config.headingWeight}\` · tracking \`${config.headingTracking}\` · line-height \`1.15\`
- **H2 / Section:** \`${Math.round(config.baseFontSizePx * 1.5)}px\` · font \`${config.displayFont}\` · weight \`${config.headingWeight}\` · tracking \`${config.headingTracking}\` · line-height \`1.25\`
- **H3 / Card Title:** \`${Math.round(config.baseFontSizePx * 1.125)}px\` · font \`${config.displayFont}\` · weight \`600\` · line-height \`1.35\`
- **Body:** \`${config.baseFontSizePx}px\` · font \`${config.bodyFont}\` · weight \`400\` · line-height \`1.55\`
- **Caption / Meta:** \`${Math.max(11, config.baseFontSizePx - 3)}px\` · color \`hsl(var(--muted-foreground))\`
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
    background: ${
      config.buttonFillStyle === "glossy"
        ? `linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 52%), hsl(var(--primary))`
        : config.buttonFillStyle === "gradient-tonal"
        ? `linear-gradient(${config.gradientAngle}, hsl(var(--primary-500)), hsl(var(--primary-700)))`
        : config.buttonFillStyle === "gradient-blend" || config.buttonFillStyle === "ai-aurora"
        ? `linear-gradient(${config.gradientAngle}, hsl(var(--primary)), hsl(var(--secondary)))`
        : config.buttonFillStyle === "gradient-soft"
        ? `linear-gradient(${config.gradientAngle}, hsl(var(--primary) / 0.16), hsl(var(--secondary) / 0.16))`
        : config.buttonFillStyle === "glass"
        ? `hsl(var(--primary) / 0.22)`
        : "hsl(var(--primary))"
    };
    color: hsl(var(--primary-foreground));${
      config.borderButtons
        ? `\n    border: var(--control-border-width) solid hsl(var(--border));`
        : "\n    border: none;"
    }
  }
  .ds-btn-primary:hover {
    filter: brightness(0.92);
  }
  \`\`\`
- **Scrollbars (\`${config.scrollbarStyle ?? "minimal"}\`):**
  \`\`\`css
  * {
    scrollbar-width: ${(config.scrollbarStyle ?? "minimal") === "classic" ? "auto" : "thin"};
    scrollbar-color: ${(config.scrollbarStyle ?? "minimal") === "classic" ? "hsl(var(--foreground) / 0.35) hsl(var(--muted))" : "hsl(var(--foreground) / 0.22) transparent"};
  }
  ::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ::-webkit-scrollbar-track { background: ${(config.scrollbarStyle ?? "minimal") === "classic" ? "hsl(var(--muted))" : "transparent"}; }
  ::-webkit-scrollbar-thumb {
    background: ${(config.scrollbarStyle ?? "minimal") === "minimal" ? "hsl(var(--foreground) / 0.18)" : (config.scrollbarStyle ?? "minimal") === "thin" ? "hsl(var(--foreground) / 0.22)" : "hsl(var(--foreground) / 0.3)"};
    border-radius: ${(config.scrollbarStyle ?? "minimal") === "classic" ? "min(var(--radius), 9999px)" : "9999px"};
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
- **Buttons & Triggers:** Height \`${controlHeightPx}px\` (\`${config.density ?? "comfortable"}\` density), radius \`${btnRadiusCss}\`, ${config.borderButtons ? `border \`${controlBorderPx}px\`` : "borderless (`0px`)"}, finish \`${config.buttonFillStyle}\`${gradientScopeLabel}${config.buttonGlow !== "none" ? `, glow \`${config.buttonGlow}\`` : ""}. Hierarchies: *Primary* (\`--primary\` / \`--primary-foreground\`), *Secondary* (\`--secondary\`), *Outline* (transparent + \`--border\`), *Ghost* (transparent, hover \`--accent\`), *Destructive* (red semantic).
- **Inputs, Selects & Textareas:** Height \`${controlHeightPx}px\`, radius \`${ctrlRadiusCss}\`, variant \`${config.inputVariant ?? "outline-box"}\` (${
          config.inputVariant === "filled-underline"
            ? "filled background with bottom border only"
            : config.inputVariant === "bevel"
            ? "inset 3D bevel borders"
            : "full outline border"
        }), fill \`${config.fillInputs !== false ? "var(--input-bg) / var(--background)" : "transparent"}\`, border \`${controlBorderPx}px\`, focus ring \`2px hsl(var(--ring))\`.
- **Cards, Dialogs, Popovers & Drawers:** Surface \`${config.surfaceStyle}\` (\`${config.materialMode}\`), radius \`${config.cardRadiusPx}px\`, fill \`${config.fillCards !== false ? "var(--card)" : "transparent"}\`, border \`${surfaceBorderPx}px\`, shadow \`${config.hasShadow ? "var(--shadow-card) for cards / var(--shadow-modal) for overlays" : "none (0dp)"}\`.
- **Badges, Avatars & Tags:** Pill/item radius, fill \`${config.fillBadges !== false ? "enabled (never transparent-on-transparent)" : "outline-only"}\`, border \`${config.borderBadges ? `${controlBorderPx}px` : "0px"}\`, case \`${config.textCase ?? "natural"}\`.
- **Tables & Lists:** Wrap tables in a \`var(--radius-card)\` container with \`fill: ${config.fillTables !== false ? "var(--card)" : "transparent"}\`, outer/row dividers of \`${config.borderTables !== false ? `${surfaceBorderPx}px solid hsl(var(--border))` : "0px"}\`, row padding \`${config.density ?? "comfortable"}\`, and \`tabular-nums\` on numeric cells. Avoid alternating zebra-stripe bands unless requested — use clean horizontal dividers with \`:hover { background: hsl(var(--accent)) }\`, and style toolbar buttons, pagination, and status pills using the system's button/badge tokens.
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
color_usage: "${config.colorUsage ?? "balanced"}"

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
> **Agent Auto-Rule:** Treat this file as the project's persistent UI contract (link it from \`AGENTS.md\`, \`CLAUDE.md\`, or \`.cursor/rules/\` if not already referenced). Every future screen and newly created component must automatically inherit these tokens and reuse existing UI primitives.

## Core Tokens & Guidelines
- **Active Theme Mode:** \`${mode}\` (build this UI in **${mode} mode** by default).
- **Canvas & Surfaces:** Canvas \`${activeBgHex}\`, sidebars \`${activeSidebarHex}\`, card style \`${config.surfaceStyle}\`.
- **Borders & Line Work:** Mode \`${effectiveBorderMode}\` (surface border \`${surfaceBorderPx}px\`, control border \`${controlBorderPx}px\`, contrast \`${config.borderContrast ?? "balanced"}\`).${
    effectiveBorderMode !== "all"
      ? " Avoid decorative 1px borders on cards, alerts, and containers; differentiate surfaces using soft background fills."
      : ""
  }
- **Primary Ink:** \`${activeInkHex}\` (avoid harsh pure \`#000000\` black).
- **Primary CTA:** \`${scales.primaryActiveHex}\` background with \`${scales.primaryForegroundHex}\` foreground (button finish: \`${config.buttonFillStyle}\`, angle \`${config.gradientAngle}\`${gradientScopeLabel ? `, ${gradientScopeLabel.slice(2, -1)}` : ""}).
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
  --background: ${surfaces.light.bgHsl};
  --foreground: var(--neutral-950);
  --card: ${surfaces.light.cardHsl};
  --card-foreground: var(--neutral-950);
  --popover: ${surfaces.light.cardHsl};
  --popover-foreground: var(--neutral-950);
  --primary: var(--primary-${config.primaryStepUsed});
  --primary-foreground: ${scales.primaryForegroundHex === "#FFFFFF" ? "0 0% 100%" : "var(--neutral-950)"};${
    config.colorCount >= 2
      ? `\n  --secondary: var(--secondary-${config.secondaryStepUsed});\n  --secondary-foreground: ${hexToHslCss(scales.secondaryForegroundHex)};`
      : ""
  }${
    config.colorCount === 3
      ? `\n  --tertiary: var(--tertiary-${config.tertiaryStepUsed});\n  --tertiary-foreground: ${hexToHslCss(scales.tertiaryForegroundHex)};`
      : ""
  }
  --muted: ${surfaces.light.mutedHsl};
  --muted-foreground: var(--neutral-600);
  --accent: ${surfaces.light.accentHsl};
  --accent-foreground: var(--neutral-950);
  --destructive: 4 74% 49%;
  --destructive-foreground: 0 0% 100%;
  --border: ${surfaces.light.borderHsl};
  --input: ${surfaces.light.borderHsl};
  --ring: var(--primary-400);
  --radius: ${ctrlRadiusCss};
  --radius-button: ${btnRadiusCss};
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${surfaceBorderPx}px;
  --panel-border-width: ${panelBorderPx}px;
  --control-border-width: ${controlBorderPx}px;
  --border-contrast: ${config.borderContrast ?? "balanced"};
  --input-variant: ${config.inputVariant ?? "outline-box"};
  --density: ${config.density ?? "comfortable"};
  --scrollbar-style: ${config.scrollbarStyle ?? "minimal"};
  --scrollbar-size: ${(config.scrollbarStyle ?? "minimal") === "minimal" ? "4px" : (config.scrollbarStyle ?? "minimal") === "thin" ? "6px" : "10px"};
  --text-case: ${config.textCase ?? "natural"};
  --color-usage: ${config.colorUsage ?? "balanced"};
  --shadow-input: ${lightShadows.input};
  --shadow-control: ${lightShadows.control};
  --shadow-card: ${lightShadows.card};
  --shadow-raised: ${lightShadows.raised};
  --shadow-elevated: ${lightShadows.elevated};
  --shadow-modal: ${lightShadows.modal};
  --glass-blur: ${config.glassBlurPx}px;
  --gradient-angle: ${config.gradientAngle};
  --ds-font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --ds-font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --ds-font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}

.dark {
  --background: ${surfaces.dark.bgHsl};
  --foreground: var(--neutral-50);
  --card: ${surfaces.dark.cardHsl};
  --card-foreground: var(--neutral-50);
  --popover: ${surfaces.dark.cardHsl};
  --popover-foreground: var(--neutral-50);${darkPrimaryOverride}
  --muted: ${surfaces.dark.mutedHsl};
  --muted-foreground: var(--neutral-300);
  --accent: ${surfaces.dark.accentHsl};
  --accent-foreground: var(--neutral-50);
  --border: ${surfaces.dark.borderHsl};
  --input: ${surfaces.dark.borderHsl};
  --shadow-input: ${darkShadows.input};
  --shadow-control: ${darkShadows.control};
  --shadow-card: ${darkShadows.card};
  --shadow-raised: ${darkShadows.raised};
  --shadow-elevated: ${darkShadows.elevated};
  --shadow-modal: ${darkShadows.modal};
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
  const btnRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
  const btnRadiusLabel = btnRadius === 9999 ? "full pill (9999px)" : `${btnRadius}px`;
  const ctrlRadiusLabel =
    config.controlRadiusPx === 9999 ? "full pill (9999px)" : `${config.controlRadiusPx}px`;
  const { surfaceBorderPx, controlBorderPx } = resolveExportGeometry(config, mode);
  const surfaces = resolveExportSurfaces(config, scales);
  const lightPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.light.bgHex,
    "light"
  );
  const darkPrimary = resolveModePrimary(
    scales.primary,
    scales.primaryActiveHex,
    scales.primaryForegroundHex,
    surfaces.dark.bgHex,
    "dark"
  );
  const darkPrimaryOverride = darkPrimary.adapted
    ? `\n  --primary: ${darkPrimary.hsl};\n  --primary-foreground: ${darkPrimary.fgHsl};`
    : "";
  const strictRules = buildStrictComplianceRules(
    config,
    surfaces,
    mode,
    surfaceBorderPx,
    controlBorderPx
  );

  return `Use the following visual design system for everything you build or refactor (universal spec for any stack or AI tool: Claude, ChatGPT, Cursor, Lovable, v0, Bolt, Antigravity, Claude Code, HTML/CSS, React, Vue). Do NOT invent random colors, bright borders, fonts, or corner radii.

PERSISTENCE RULE (zero-effort for future prompts): If you are working inside a code repository/project, save this spec as \`DESIGN.md\` (and reference it in \`AGENTS.md\`, \`CLAUDE.md\`, or \`.cursor/rules/\`) so every future screen and new component automatically inherits these tokens and reuses existing primitives without the user having to remind you.

DESIGN SYSTEM: ${config.systemName}
- Active mode: ${mode} (supports Light & Dark)
- Palette:
  * Primary brand color: ${scales.primaryActiveHex} (text on primary: ${scales.primaryForegroundHex})
  ${config.colorCount >= 2 ? `* Secondary color: ${scales.secondaryActiveHex} (text on secondary: ${scales.secondaryForegroundHex})\n  ` : ""}${config.colorCount === 3 ? `* Accent/Tertiary color: ${scales.tertiaryActiveHex}\n  ` : ""}* Light surfaces: canvas ${surfaces.light.bgHex}, sidebar ${surfaces.light.sidebarHex}, card ${surfaces.light.cardHex}, border ${surfaces.light.borderHex}
  * Dark surfaces: canvas ${surfaces.dark.bgHex}, sidebar ${surfaces.dark.sidebarHex}, card ${surfaces.dark.cardHex}, border ${surfaces.dark.borderHex}
  * Neutral tone: ${config.neutralTone} (base ${config.neutralHex})
  * Color usage budget: ${config.colorUsage ?? "balanced"} (${
    config.colorUsage === "minimal"
      ? "~10% accent / 90% neutral"
      : config.colorUsage === "expressive"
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
  * Borders: ${config.borderWidthPx}px (${config.borderContrast ?? "balanced"} contrast)
  * Spacing density: ${config.density ?? "comfortable"}
  * Scrollbar: ${config.scrollbarStyle ?? "minimal"} (${(config.scrollbarStyle ?? "minimal") === "minimal" ? "4px auto-hide" : (config.scrollbarStyle ?? "minimal") === "thin" ? "6px trackless" : "10px structured track"})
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
  const surfaces = resolveExportSurfaces(config, scales);
  const strictRulesSection = buildStrictComplianceRules(
    config,
    surfaces,
    mode,
    surfaceBorderPx,
    controlBorderPx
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

# ${config.systemName} — Cursor Design System Rule

> Save to \`.cursor/rules/design-system.mdc\`. Apply these tokens and compliance rules automatically to all UI code.`
      : target === "claude"
      ? `# ${config.systemName} — Design System Rules (\`CLAUDE.md\`)

> Place in your repository root as \`CLAUDE.md\` (or append to your existing \`CLAUDE.md\`). Claude Code must apply these tokens and compliance rules to every screen and component.`
      : `# ${config.systemName} — Design System Rules (\`AGENTS.md\`)

> Place in your repository root as \`AGENTS.md\` (or append to your existing \`AGENTS.md\`). Coding agents (Codex, etc.) must apply these tokens and compliance rules to every screen and component.`;

  return `${header}

## Core Tokens Summary
- **Active Mode:** \`${mode}\` (Light & Dark tokens included)
- **Colors (${config.colorCount} active):** Primary \`${scales.primaryActiveHex}\` (fg \`${scales.primaryForegroundHex}\`)${
    config.colorCount >= 2
      ? `, Secondary \`${scales.secondaryActiveHex}\` (fg \`${scales.secondaryForegroundHex}\`)`
      : ""
  }${
    config.colorCount === 3
      ? `, Tertiary \`${scales.tertiaryActiveHex}\` (fg \`${scales.tertiaryForegroundHex}\`)`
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
      const toScale = (arr: { step: string; hex: string }[]) =>
        Object.fromEntries(
          arr.map((s) => [s.step, { $value: s.hex, $type: "color" }])
        );
      const { surfaceBorderPx, panelBorderPx, controlBorderPx, shadows } =
        resolveExportGeometry(config, mode);
      const cssShadowToDtcg = (raw: string) => {
        if (!raw || raw === "none") {
          return { color: "rgba(0,0,0,0)", offsetX: "0px", offsetY: "0px", blur: "0px", spread: "0px" };
        }
        const first = raw.split(/,(?![^(]*\))/)[0].trim().replace(/^inset\s+/i, "");
        const colorMatch = first.match(/(rgba?\([^)]+\)|#[0-9a-fA-F]{3,8})/);
        const color = colorMatch ? colorMatch[1] : "rgba(0,0,0,0.12)";
        const dims = first.replace(color, "").trim().split(/\s+/);
        return {
          color,
          offsetX: dims[0] || "0px",
          offsetY: dims[1] || "0px",
          blur: dims[2] || "0px",
          spread: dims[3] || "0px",
        };
      };
      const figmaSurfaces = resolveExportSurfaces(config, scales);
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
            surface: { $value: `${surfaceBorderPx}px`, $type: "dimension" },
            control: { $value: `${controlBorderPx}px`, $type: "dimension" },
          },
          density: { $value: config.density ?? "comfortable", $type: "other" },
          textCase: { $value: config.textCase ?? "natural", $type: "other" },
          fontFamily: {
            display: { $value: config.displayFont, $type: "fontFamily" },
            body: { $value: config.bodyFont, $type: "fontFamily" },
            mono: { $value: config.monoFont, $type: "fontFamily" },
          },
          fontSize: {
            base: { $value: `${config.baseFontSizePx}px`, $type: "dimension" },
            h1: { $value: `${Math.round(config.baseFontSizePx * 2.25)}px`, $type: "dimension" },
            h2: { $value: `${Math.round(config.baseFontSizePx * 1.5)}px`, $type: "dimension" },
          },
          shadow: {
            control: { $value: cssShadowToDtcg(shadows.control), $type: "shadow" },
            card: { $value: cssShadowToDtcg(shadows.card), $type: "shadow" },
            modal: { $value: cssShadowToDtcg(shadows.modal), $type: "shadow" },
          },
        },
        light: {
          background: { $value: figmaSurfaces.light.bgHex, $type: "color" },
          foreground: { $value: scales.neutral[10].hex, $type: "color" },
          card: { $value: figmaSurfaces.light.cardHex, $type: "color" },
          primary: { $value: scales.primaryActiveHex, $type: "color" },
          primaryForeground: { $value: scales.primaryForegroundHex, $type: "color" },
          ...(config.colorCount >= 2 ? {
            secondary: { $value: scales.secondaryActiveHex, $type: "color" },
            secondaryForeground: { $value: scales.secondaryForegroundHex, $type: "color" },
          } : {}),
          muted: { $value: figmaSurfaces.light.mutedHex, $type: "color" },
          mutedForeground: { $value: scales.neutral[6].hex, $type: "color" },
          border: { $value: figmaSurfaces.light.borderHex, $type: "color" },
        },
        dark: {
          background: { $value: figmaSurfaces.dark.bgHex, $type: "color" },
          foreground: { $value: scales.neutral[0].hex, $type: "color" },
          card: { $value: figmaSurfaces.dark.cardHex, $type: "color" },
          primary: { $value: scales.primaryActiveHex, $type: "color" },
          primaryForeground: { $value: scales.primaryForegroundHex, $type: "color" },
          ...(config.colorCount >= 2 ? {
            secondary: { $value: scales.secondaryActiveHex, $type: "color" },
            secondaryForeground: { $value: scales.secondaryForegroundHex, $type: "color" },
          } : {}),
          muted: { $value: figmaSurfaces.dark.mutedHex, $type: "color" },
          mutedForeground: { $value: scales.neutral[3].hex, $type: "color" },
          border: { $value: figmaSurfaces.dark.borderHex, $type: "color" },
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
          colorUsage: config.colorUsage ?? "balanced",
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
          scrollbarStyle: config.scrollbarStyle ?? "minimal",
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
