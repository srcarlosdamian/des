import type {
  ButtonFillStyle,
  DensityMode,
  DesignSystemConfig,
  GlassOpacity,
  InputVariant,
  ShadowSize,
  TextCaseMode,
} from "@/context/DesignSystemContext";

export interface PortableTokens {
  /** Primary card / container surface classes (matte flat/outline/tonal or glass/liquid) */
  surface: string;
  /** Floating overlay / popover / dialog surface classes */
  popoverSurface: string;
  /** Subtle muted surface for secondary containers */
  mutedSurface: string;
  /** Tonal badge / highlight surface */
  tonalSurface: string;
  /** Border width + color classes reflecting borderWidthPx */
  border: string;
  /** Border width utility alone (e.g. "border-0", "border", "border-2") */
  borderWidth: string;
  /** Control height + horizontal padding + text size */
  control: string;
  /** Compact icon/toolbar button sizing */
  iconButton: string;
  /** Card / panel padding */
  cardPadding: string;
  /** Menu / list item padding */
  itemPadding: string;
  /** Gap spacing for groups */
  gap: string;
  /** Radius for inputs, tabs, menus, chips */
  controlRadius: string;
  /** Radius for buttons */
  buttonRadius: string;
  /** Radius for cards, dialogs, panels */
  cardRadius: string;
  /** Primary CTA button fill + hover classes */
  primaryButton: string;
  /** Secondary / outline button classes */
  outlineButton: string;
  /** Ghost button classes */
  ghostButton: string;
  /** Destructive CTA button classes */
  destructiveButton: string;
  /** Input field variant classes */
  input: string;
  /** Card/surface shadow utility (empty when hasShadow is false) */
  shadow: string;
  /** Floating/overlay shadow utility */
  floatingShadow: string;
  /** Text-transform classes for labels, headers, and badges */
  labelCase: string;
  /** Text-transform classes for interactive UI controls (buttons, tabs) */
  uiCase: string;
  /** Standard focus ring utility */
  focusRing: string;
}

function joinClasses(...parts: Array<string | false | null | undefined>): string {
  return parts
    .filter((p): p is string => Boolean(p && p.trim()))
    .map((p) => p.trim())
    .join(" ");
}

function formatRadius(px: number): string {
  if (px <= 0) return "rounded-none";
  if (px >= 999) return "rounded-full";
  return `rounded-[${px}px]`;
}

function resolveBorderWidth(px: number): string {
  if (px <= 0) return "border-0";
  if (px === 1) return "border";
  if (px === 2) return "border-2";
  return `border-[${px}px]`;
}

function resolveGlassAlpha(opacity: GlassOpacity): { surface: number; popover: number } {
  switch (opacity) {
    case "dense":
      return { surface: 80, popover: 90 };
    case "sheer":
      return { surface: 45, popover: 60 };
    case "balanced":
    default:
      return { surface: 65, popover: 75 };
  }
}

function resolveShadow(hasShadow: boolean, size: ShadowSize): { base: string; floating: string } {
  if (!hasShadow) {
    return { base: "", floating: "" };
  }
  switch (size) {
    case "xs":
    case "sm":
      return { base: "shadow-sm", floating: "shadow-md" };
    case "md":
      return { base: "shadow-md", floating: "shadow-lg" };
    case "lg":
      return { base: "shadow-lg", floating: "shadow-xl" };
    case "xl":
      return { base: "shadow-xl", floating: "shadow-2xl" };
    case "inset":
      return { base: "shadow-inner", floating: "shadow-md" };
    case "hard":
      return {
        base: "shadow-[3px_3px_0px_0px_hsl(var(--border))]",
        floating: "shadow-[4px_4px_0px_0px_hsl(var(--border))]",
      };
    default:
      return { base: "shadow-sm", floating: "shadow-md" };
  }
}

function resolveTextCase(mode: TextCaseMode): { labelCase: string; uiCase: string } {
  switch (mode) {
    case "labels-upper":
      return { labelCase: "uppercase tracking-wider", uiCase: "" };
    case "ui-upper":
      return { labelCase: "uppercase tracking-wider", uiCase: "uppercase tracking-wider" };
    case "lowercase":
      return { labelCase: "lowercase", uiCase: "lowercase" };
    case "natural":
    default:
      return { labelCase: "", uiCase: "" };
  }
}

function resolveDensity(density: DensityMode): {
  control: string;
  iconButton: string;
  cardPadding: string;
  itemPadding: string;
  gap: string;
} {
  switch (density) {
    case "compact":
      return {
        control: "h-8 px-3 text-xs",
        iconButton: "h-8 w-8 text-xs",
        cardPadding: "p-3.5",
        itemPadding: "px-2.5 py-1.5 text-xs",
        gap: "gap-2",
      };
    case "spacious":
      return {
        control: "h-10 px-5 text-sm",
        iconButton: "h-10 w-10 text-sm",
        cardPadding: "p-6",
        itemPadding: "px-3.5 py-2.5 text-sm",
        gap: "gap-4",
      };
    case "comfortable":
    default:
      return {
        control: "h-9 px-4 text-sm",
        iconButton: "h-9 w-9 text-sm",
        cardPadding: "p-5",
        itemPadding: "px-3 py-2 text-sm",
        gap: "gap-3",
      };
  }
}

function resolveButtonFill(style: ButtonFillStyle, blurPx: number): string {
  switch (style) {
    case "glossy":
      return "bg-gradient-to-b from-primary/90 to-primary text-primary-foreground hover:from-primary hover:to-primary/90";
    case "gradient-tonal":
      return "bg-gradient-to-r from-primary/85 via-primary to-primary/90 text-primary-foreground hover:opacity-95";
    case "gradient-blend":
      return "bg-gradient-to-r from-primary to-primary/75 text-primary-foreground hover:opacity-95";
    case "ai-aurora":
      return "bg-gradient-to-r from-primary via-primary/80 to-primary text-primary-foreground hover:opacity-95";
    case "gradient-border":
      return "bg-background text-foreground border border-primary hover:bg-primary/10";
    case "gradient-soft":
      return "bg-primary/15 text-primary border border-primary/25 hover:bg-primary/20";
    case "glass":
      return `bg-primary/80 text-primary-foreground backdrop-blur-[${blurPx}px] border border-primary/30 hover:bg-primary/90`;
    case "solid":
    default:
      return "bg-primary text-primary-foreground hover:bg-primary/90";
  }
}

function resolveInputVariant(variant: InputVariant, borderWidth: string): string {
  switch (variant) {
    case "filled-underline":
      return "border-0 border-b border-input bg-muted/60 rounded-b-none";
    case "bevel":
      return "border border-input bg-muted/40 shadow-inner";
    case "outline-box":
    default:
      return `${borderWidth === "border-0" ? "border" : borderWidth} border-input bg-background`;
  }
}

/**
 * Translates Des DesignSystemConfig tokens into standard Tailwind CSS v3 + shadcn semantic
 * utility classes so copied snippets work out of the box in external React projects.
 */
export function resolvePortableTokens(config: DesignSystemConfig): PortableTokens {
  const blurPx = config.glassBlurPx ?? 14;
  const glassOpacity = config.glassOpacity ?? "balanced";
  const alpha = resolveGlassAlpha(glassOpacity);
  const borderWidthPx = config.borderWidthPx ?? 1;
  const borderWidth = resolveBorderWidth(borderWidthPx);
  const visibleBorder = borderWidthPx > 0 ? `${borderWidth} border-border` : "border border-border";
  const border = borderWidthPx > 0 ? `${borderWidth} border-border` : "border-0";
  const { base: shadow, floating: floatingShadow } = resolveShadow(
    Boolean(config.hasShadow),
    config.shadowSize ?? "sm"
  );
  const { labelCase, uiCase } = resolveTextCase(config.textCase ?? "natural");
  const density = resolveDensity(config.density ?? "comfortable");

  const controlRadius = formatRadius(config.controlRadiusPx ?? 8);
  const buttonRadius = formatRadius(config.buttonRadiusPx ?? config.controlRadiusPx ?? 8);
  const cardRadius = formatRadius(config.cardRadiusPx ?? 16);

  let surface: string;
  let popoverSurface: string;

  if (config.materialMode === "glass") {
    surface = joinClasses(
      `bg-card/${alpha.surface}`,
      `backdrop-blur-[${blurPx}px]`,
      visibleBorder,
      shadow
    );
    popoverSurface = joinClasses(
      `bg-popover/${alpha.popover}`,
      `backdrop-blur-[${blurPx}px]`,
      visibleBorder,
      floatingShadow
    );
  } else if (config.materialMode === "liquid") {
    surface = joinClasses(
      `bg-card/${alpha.surface}`,
      `backdrop-blur-[${blurPx}px]`,
      "backdrop-saturate-150",
      visibleBorder,
      shadow
    );
    popoverSurface = joinClasses(
      `bg-popover/${alpha.popover}`,
      `backdrop-blur-[${blurPx}px]`,
      "backdrop-saturate-150",
      visibleBorder,
      floatingShadow
    );
  } else if (config.surfaceStyle === "tonal") {
    surface = joinClasses("bg-primary/10 border border-primary/20", shadow);
    popoverSurface = joinClasses("bg-popover", visibleBorder, floatingShadow);
  } else if (config.surfaceStyle === "outline") {
    surface = joinClasses("bg-transparent", visibleBorder, shadow);
    popoverSurface = joinClasses("bg-popover", visibleBorder, floatingShadow);
  } else {
    surface = joinClasses("bg-card", border, shadow);
    popoverSurface = joinClasses("bg-popover", visibleBorder, floatingShadow);
  }

  const mutedSurface = joinClasses("bg-muted/60", border);
  const tonalSurface = "bg-primary/10 text-primary border border-primary/20";

  const primaryButton = joinClasses(
    "inline-flex items-center justify-center font-medium transition-colors",
    density.control,
    buttonRadius,
    resolveButtonFill(config.buttonFillStyle ?? "solid", blurPx),
    uiCase,
    shadow,
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  );

  const outlineButton = joinClasses(
    "inline-flex items-center justify-center font-medium transition-colors",
    density.control,
    buttonRadius,
    "bg-background text-foreground hover:bg-muted",
    visibleBorder,
    uiCase,
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  );

  const ghostButton = joinClasses(
    "inline-flex items-center justify-center font-medium transition-colors",
    density.control,
    buttonRadius,
    "bg-transparent text-foreground hover:bg-muted",
    uiCase,
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  );

  const destructiveButton = joinClasses(
    "inline-flex items-center justify-center font-medium transition-colors",
    density.control,
    buttonRadius,
    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    uiCase,
    shadow,
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  );

  const input = joinClasses(
    "w-full text-foreground placeholder:text-muted-foreground transition-colors",
    density.control,
    controlRadius,
    resolveInputVariant(config.inputVariant ?? "outline-box", borderWidth),
    "focus:outline-none focus:ring-2 focus:ring-ring"
  );

  return {
    surface,
    popoverSurface,
    mutedSurface,
    tonalSurface,
    border,
    borderWidth,
    control: density.control,
    iconButton: density.iconButton,
    cardPadding: density.cardPadding,
    itemPadding: density.itemPadding,
    gap: density.gap,
    controlRadius,
    buttonRadius,
    cardRadius,
    primaryButton,
    outlineButton,
    ghostButton,
    destructiveButton,
    input,
    shadow,
    floatingShadow,
    labelCase,
    uiCase,
    focusRing: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  };
}

/** Join non-empty Tailwind class fragments cleanly without extra spaces. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return joinClasses(...parts);
}

export interface SnippetTemplateOptions {
  /** Include `import { useState } from "react";` */
  useState?: boolean;
  /** Optional hook/state declarations inside the component body */
  prelude?: string;
}

/** Wrap JSX into a clean, paste-ready standalone React component. */
export function wrapSnippet(
  exportName: string,
  jsx: string,
  opts?: SnippetTemplateOptions
): string {
  const importLine = opts?.useState ? `import { useState } from "react";\n\n` : "";
  const preludeBlock = opts?.prelude ? `${opts.prelude}\n\n  ` : "";
  return `${importLine}export function ${exportName}() {\n  ${preludeBlock}return (\n    ${jsx}\n  );\n}`;
}

/** Bind token resolution inside lazy domain chunks so tokens.ts stays out of the initial bundle. */
export function createDomainBuilders<TId extends string>(
  templates: Record<TId, (tokens: PortableTokens) => string>
): Record<TId, (config: DesignSystemConfig) => string> {
  const builders = {} as Record<TId, (config: DesignSystemConfig) => string>;
  for (const id of Object.keys(templates) as TId[]) {
    const template = templates[id];
    builders[id] = (config: DesignSystemConfig) => template(resolvePortableTokens(config));
  }
  return builders;
}
