import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { renderVisualSpecPng } from "@/lib/visualSpecPng";
import {
  DESIGN_PRESETS,
  encodeShareConfigUrl,
  useDesignSystem,
  type BorderContrast,
  type ButtonFillStyle,
  type ButtonGlow,
  type ColorCount,
  type ColorUsage,
  type DensityMode,
  type TextCaseMode,
  type GlassOpacity,
  type GradientAngle,
  type IconContainerStyle,
  type IconLibraryChoice,
  type IconVariantStyle,
  type InputVariant,
  type PrimaryInkMode,
  type ScrollbarStyle,
  type ShadowSize,
  type ShadowStrength,
  type SpecularRim,
  type SurfaceStyle,
} from "@/context/DesignSystemContext";
import {
  getContrastRatio,
  type ShadeStep,
} from "@/lib/colorEngine";
import { buildAiPresetSchemaBlock } from "@/lib/configSchema";
import { parseCssOrDesignMd } from "@/lib/cssImporter";
import type {
  ExportDelivery,
  ExportFormat,
  ExportScope,
} from "@/lib/exporters";
import {
  ensureFontLoaded,
  getFontSupportedWeights,
  hasFontEntry,
  type FontEntry,
} from "@/lib/fontLoader";
import { loadFontCatalog } from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import {
  ICON_CATEGORIES,
  LiveIcon,
  UNIVERSAL_ICONS,
  type IconCategoryKey,
} from "@/components/ds/LiveIcon";
import { Button } from "@/components/ui/button";
import { RangeSlider } from "@/components/ds/DSShared";
import { normalizeSearchText, tr, trFormat } from "@/lib/i18n";
import { cn, copyToClipboard, downloadTextFile } from "@/lib/utils";

export type RightTabId =
  | "presets"
  | "colors"
  | "typography"
  | "surfaces"
  | "borders"
  | "shadows"
  | "effects"
  | "icons"
  | "export";

interface RightDockTab {
  id: RightTabId;
  label: string;
  iconName: string;
}

const RIGHT_TABS: RightDockTab[] = [
  { id: "presets", label: "Presets", iconName: "grid" },
  { id: "colors", label: "Colors", iconName: "palette" },
  { id: "typography", label: "Fonts", iconName: "type" },
  { id: "surfaces", label: "Surfaces", iconName: "layers" },
  { id: "borders", label: "Borders", iconName: "box" },
  { id: "shadows", label: "Shadows", iconName: "sun" },
  { id: "effects", label: "Effects", iconName: "sliders" },
  { id: "icons", label: "Icons", iconName: "compass" },
];

interface DropdownOption {
  value: string;
  label: string;
  group?: string;
  swatchHex?: string;
  swatchHexes?: string[];
  fontPreview?: string;
  meta?: string;
}

const CORE_COMPONENT_IDS = [
  "button",
  "input",
  "select",
  "card",
  "dialog",
  "badge",
  "table",
  "alert",
];

const FORMS_DATA_COMPONENT_IDS = [
  "button",
  "input",
  "textarea",
  "select",
  "checkbox",
  "radio-group",
  "switch",
  "slider",
  "date-picker",
  "combobox",
  "card",
  "table",
  "badge",
];

const NAV_OVERLAY_COMPONENT_IDS = [
  "button",
  "tabs",
  "accordion",
  "breadcrumb",
  "pagination",
  "dialog",
  "drawer",
  "dropdown-menu",
  "popover",
  "tooltip",
  "command",
  "alert",
];

type ExportUseCase = "code-agent" | "chat-ai" | "developer" | "designer" | "custom";

const DROPDOWN_PAGE_SIZE = 80;

const AI_PRESET_PROMPT = `Analyze the provided UI reference — whether it is screenshot(s)/image(s), a Figma link/design, a website URL, or a brand/style description — and return ONLY a single \`\`\`json code block containing a valid JSON preset for Des Design System (.uid format). Do not include any prose or explanation before or after the code block.

SOURCE INSPECTION (do this BEFORE filling "_vision"):
- If a website URL is provided: ACTUALLY fetch/open the page and inspect its HTML, CSS stylesheets, Google Fonts <link>s, CSS custom properties (:root / --*), background/surface colors, primary CTA button fill, border-radius, borders, and shadows. If the page is JS-rendered/blocked and you cannot inspect its real styles, DO NOT guess generic black/white + Inter — instead ask the user for a screenshot or pasted CSS.
- If a Figma link/file is provided: Inspect the actual frame fills, typography styles, corner radii, strokes, and shadows.
- If screenshot(s) are provided: Sample the exact visible colors, font style (serif vs sans), radii, and surfaces directly from the image.

First, record the extracted properties into "_vision" (canvas background, neutral temperature warm/cool/pure, primary CTA button fill/text, secondary CTA/accent, tertiary illustration/badge accent, heading font style, and light/dark mode) BEFORE mapping them into "config".

STRICT VISUAL RULES (read carefully before choosing values):
1. Mode (Light vs Dark): Inspect the main canvas/page background of the reference. If the UI is dark-themed (dark background with light text), YOU MUST set "mode": "dark" and pick a dark neutralTone ("oled", "carbon", "onyx", "obsidian", "charcoal", "graphite", or "deep"). If light-themed, set "mode": "light" and pick a light neutralTone ("balanced", "elevated", "soft", or "mist"; use "elevated" for warm/off-white cream canvases like #FAF8F2 and set "canvasPureWhite": false; use "balanced" + "canvasPureWhite": true only for pure #FFFFFF). Match "neutralHex" to _vision.neutralTemperature (e.g. warm "#7A746E", cool "#64748B", pure "#71717A").
2. Color Role Separation & Steps (CRITICAL):
   - "primaryHex" MUST match the main CTA button / primary brand action (from _vision.primaryCtaBgHex).
   - If the main CTA is black/near-black (#000000–#262626), set "primaryHex" to that exact dark hex, MUST set "primaryStepUsed": "950" or "900", and "primaryInkMode": "light" (NEVER use "500" or "600" for black/charcoal, because 500 turns it medium gray!).
   - If "mode" is "dark" and the main CTA is white/near-white (#E4E4E7–#FFFFFF), MUST set "primaryStepUsed": "50" or "100" and "primaryInkMode": "dark" (NEVER use "500", which turns white into gray!).
   - Put the second most prominent UI color (e.g., secondary CTA button or second brand hue) in "secondaryHex" with "secondaryStepUsed": "400" or "300" if pastel/bright, or "500"/"600" if saturated; set "secondaryInkMode": "dark" if dark text sits on it.
   - Put any third accent color (illustrations, badges, highlights) in "tertiaryHex" with "colorCount": 3. Set "colorCount": 1 only if there is truly one accent color.
3. Typography (Google Fonts or Built-in System Fonts ONLY):
   - ALWAYS pick a real Google Font (e.g. "Inter", "Plus Jakarta Sans", "Sora", "DM Sans", "Space Grotesk", "Manrope", "Outfit", "Geist", "Roboto", "IBM Plex Sans", "Newsreader", "Playfair Display", "Fraunces", "Instrument Serif", "Lora", "JetBrains Mono", "IBM Plex Mono", "Roboto Mono") OR one of our built-in system fonts ("Apple SF Pro", "Segoe UI", "System UI", "System Mono").
   - NEVER output proprietary/paid font names (e.g. "SF Pro Display", "Helvetica Neue", "Söhne", "GT America", "Product Sans", "Camera Plain") — always map them to the closest Google Font or "Apple SF Pro" / "Segoe UI" so Des can load and render it live.
   - Serif vs Sans: If headings have serifs/editorial contrast, pick a Google Fonts serif for "displayFont" ("Newsreader", "Playfair Display", "Fraunces", "Instrument Serif", "Lora") — do NOT default to Inter.
4. Effects & Gradients: Default to "materialMode": "matte", "buttonFillStyle": "solid", "buttonGlow": "none", "specularRim": "off", "ambientGlow": "none". ONLY use "glass"/"liquid" if the UI visibly has frosted translucent panels with background blur. ONLY use "gradient-blend" or "glossy" if primary buttons genuinely have a visible gradient or glossy sheen.
5. Surfaces & Borders: Use "surfaceStyle": "outline" when cards sit on a white/tinted canvas with borders, "flat" for soft gray/muted cards without borders, "tonal" for primary-tinted surfaces. Match "borderWidthPx" (0, 0.5, 1, 2) and "borderContrast" ("hairline" for subtle ~5% lines, "balanced" for standard, "high" for bold outlines).
6. Common Sense, Visibility & Legibility (CRITICAL):
   - NEVER make components invisible: every card, input, table, badge, and avatar MUST have EITHER a visible fill ("fillCards"/"fillInputs"/"fillBadges": true) OR a visible border ("borderCards"/"borderControls"/"borderBadges": true with "borderWidthPx" >= 0.5). Never set both fill and border to false on the same component.
   - Keep "fillBadges": true by default so avatars, pills, and tags always have a visible surface/container.
   - If "surfaceStyle" is "outline", "borderCards": true and "borderWidthPx" >= 0.5 are mandatory. If "surfaceStyle" is "flat" or "tonal", "fillCards": true is mandatory.
   - Always ensure high text legibility (>= 4.5:1 WCAG contrast). Use "auto" for ink modes unless you are certain "light" or "dark" ink contrasts cleanly.
7. Geometry & Radii: Distinguish "buttonRadiusPx" (e.g. 9999 for pill CTAs, or 4/8 for technical/SaaS), "controlRadiusPx" (inputs/selects, often 6–12), and "cardRadiusPx" (12–24 for soft cards, 0–6 for brutalist/technical). Do NOT blindly set all three to 8.
8. Color Usage Budget, Text Case, Density & Input Style (IMPORTANT — do not guess defaults):
   - "colorUsage": Use "minimal" (~10% accent / 90% neutral) when the reference is mostly clean white/cream or dark neutral surfaces and reserves brand/accent color strictly for primary CTAs, tiny icon badges, or 1–2 highlights (e.g., Airbnb, Linear, Notion, Daylit). Use "balanced" (~30%) for standard SaaS with tinted badges/charts. Use "expressive" (60%+) when large tonal/colored sections dominate (e.g., Material 3, Spotify).
   - "textCase": Inspect eyebrows, micro-labels, badges, and table headers. If small labels/eyebrows are UPPERCASE while headings stay normal sentence/title case, set "labels-upper". If headings/buttons are also uppercase, set "ui-upper". Otherwise set "natural" (or "lowercase" if intentionally lowercase).
   - "density": Set "compact" for dense dev/data tools, "spacious" for editorial/marketing/consumer sites with generous whitespace, or "comfortable" for balanced SaaS.
   - "inputVariant": Use "filled-underline" for Material/Carbon bottom-border inputs, "bevel" for retro 3D, otherwise "outline-box".

Return this exact JSON structure using the closest matching values:
{
  "_vision": {
    "canvasBgHex": "#HEX",
    "neutralTemperature": "warm" | "cool" | "pure",
    "primaryCtaBgHex": "#HEX",
    "primaryCtaTextHex": "#HEX",
    "secondaryCtaOrAccentHex": "#HEX",
    "tertiaryAccentHex": "#HEX",
    "headingStyle": "serif" | "sans" | "mono",
    "isDarkMode": false
  },
  "name": "Short 1-2 word name (max 20 chars, e.g. 'Daylit', 'Astramind')",
  "config": {
${buildAiPresetSchemaBlock()}
  }
}`;

const SwatchTriplet: React.FC<{ hexes: string[]; borderClass?: string }> = ({
  hexes,
  borderClass = "border-popover",
}) => (
  <span className="inline-flex items-center -space-x-1 shrink-0 w-7">
    {[0, 1, 2].map((idx) => {
      const hx = hexes[idx];
      return hx ? (
        <span
          key={idx}
          className={cn(
            "relative w-3 h-3 rounded-full border ring-1 ring-inset ring-black/15 dark:ring-white/20",
            borderClass
          )}
          style={{ backgroundColor: hx, zIndex: 3 - idx }}
        />
      ) : (
        <span
          key={idx}
          className="relative w-3 h-3 rounded-full border border-dashed border-foreground/25 dark:border-white/25 bg-popover"
          style={{ zIndex: 3 - idx }}
        />
      );
    })}
  </span>
);

const MinimalSlider: React.FC<{
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}> = ({ label, value, options, onChange }) => {
  const foundIdx = options.findIndex((o) => o.value === value);
  const idx = foundIdx >= 0 ? foundIdx : 0;
  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-muted-foreground truncate">{label}</span>
        <span className="font-mono text-foreground shrink-0">
          {options[idx]?.label ?? value}
        </span>
      </div>
      <RangeSlider
        min={0}
        max={Math.max(0, options.length - 1)}
        step={1}
        value={idx}
        ariaLabel={label}
        onChange={(v) => {
          const next = options[v];
          if (next) onChange(next.value);
        }}
      />
    </div>
  );
};

const MinimalDropdown: React.FC<{
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  allowCustomFont?: boolean;
}> = ({
  label,
  value,
  options,
  onChange,
  searchable = false,
  searchPlaceholder,
  allowCustomFont = false,
}) => {
  const { config } = useDesignSystem();
  const lang = config.language;
  const resolvedPlaceholder = searchPlaceholder ?? tr(lang, "Search...");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>("All");
  const [visibleLimit, setVisibleLimit] = useState(DROPDOWN_PAGE_SIZE);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey, true);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const current = options.find((o) => o.value === value);

  const groups = useMemo(() => {
    const seen = new Set<string>();
    for (const o of options) {
      if (o.group) seen.add(o.group);
    }
    return Array.from(seen);
  }, [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => {
      if (activeGroup !== "All" && o.group && o.group !== activeGroup) return false;
      if (activeGroup !== "All" && !o.group) return false;
      if (!q) return true;
      return (
        o.label.toLowerCase().includes(q) ||
        (o.meta && o.meta.toLowerCase().includes(q)) ||
        (o.group && o.group.toLowerCase().includes(q))
      );
    });
  }, [options, query, activeGroup]);

  useEffect(() => {
    setVisibleLimit(DROPDOWN_PAGE_SIZE);
  }, [query, options, open, activeGroup]);

  const visibleOptions = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  // Preload top visible font previews immediately when opened or filtered
  useEffect(() => {
    if (!open) return;
    const topFonts = visibleOptions.slice(0, 10);
    for (const item of topFonts) {
      if (item.fontPreview) {
        ensureFontLoaded(item.fontPreview, { previewOnly: true });
      }
    }
  }, [open, visibleOptions]);

  return (
    <div ref={wrapRef} className={cn("space-y-1 relative", open ? "z-50" : "z-auto")}>
      <label className="block text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery("");
        }}
        style={{
          borderWidth: "var(--control-border-width)",
          backgroundColor: "var(--input-bg)",
        }}
        className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 hover:bg-muted/60 shadow-input text-xs text-foreground flex items-center justify-between gap-2 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {current?.swatchHexes && current.swatchHexes.length > 0 ? (
            <SwatchTriplet hexes={current.swatchHexes} borderClass="border-background" />
          ) : current?.swatchHex ? (
            <span
              className="w-3.5 h-3.5 rounded-sm ring-1 ring-inset ring-black/10 dark:ring-white/15 shrink-0"
              style={{ backgroundColor: current.swatchHex }}
            />
          ) : null}
          <span
            className="truncate font-medium"
            style={
              current?.fontPreview
                ? { fontFamily: `'${current.fontPreview}', sans-serif` }
                : undefined
            }
          >
            {current?.label ?? value}
          </span>
        </span>
        <LiveIcon
          name="chevron-down"
          size={14}
          scaleWithSystem={false}
          className="text-muted-foreground"
        />
      </button>

      {open && (
        <div
          style={{ borderWidth: "var(--border-width)" }}
          className="absolute left-0 right-0 top-[58px] z-50 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground shadow-elevated overflow-hidden"
        >
          {searchable && (
            <div className="p-1.5 border-b border-border/60 flex items-center gap-1.5">
              <LiveIcon
                name="search"
                size={14}
                scaleWithSystem={false}
                className="text-muted-foreground ml-1.5"
              />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={resolvedPlaceholder}
                className="w-full h-7 pr-2 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
              />
            </div>
          )}

          {groups.length > 1 && (
            <div className="px-1.5 py-1.5 border-b border-border/60 flex items-center gap-1 overflow-x-auto">
              {["All", ...groups].map((grp) => {
                const isActive = activeGroup === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setActiveGroup(grp)}
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {grp === "All" ? tr(lang, "All") : grp}
                  </button>
                );
              })}
            </div>
          )}

          <div
            onScroll={(e) => {
              if (visibleLimit >= filtered.length) return;
              const el = e.currentTarget;
              if (el.scrollTop + el.clientHeight >= el.scrollHeight - 120) {
                setVisibleLimit((prev) =>
                  Math.min(filtered.length, prev + DROPDOWN_PAGE_SIZE)
                );
              }
            }}
            className="max-h-64 overflow-y-auto p-1 space-y-0.5"
          >
            {visibleOptions.map((opt, idx) => {
              const selected = opt.value === value;
              const prevGroup = idx > 0 ? visibleOptions[idx - 1]?.group : undefined;
              const showGroupHeader =
                activeGroup === "All" &&
                opt.group &&
                opt.group !== prevGroup;
              return (
                <React.Fragment key={opt.value}>
                  {showGroupHeader && (
                    <div className="px-2.5 pt-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/80">
                      {opt.group}
                    </div>
                  )}
                  <button
                    type="button"
                  onMouseEnter={() => {
                    if (!opt.fontPreview) return;
                    const targetFont = opt.fontPreview;
                    if (hoverTimerRef.current !== null) {
                      window.clearTimeout(hoverTimerRef.current);
                    }
                    hoverTimerRef.current = window.setTimeout(() => {
                      ensureFontLoaded(targetFont, { previewOnly: true });
                    }, 75);
                  }}
                  onMouseLeave={() => {
                    if (hoverTimerRef.current !== null) {
                      window.clearTimeout(hoverTimerRef.current);
                      hoverTimerRef.current = null;
                    }
                  }}
                  onClick={() => {
                    if (opt.fontPreview) ensureFontLoaded(opt.fontPreview);
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full px-2.5 py-1.5 rounded-item text-xs flex items-center justify-between gap-2 text-left transition-colors cursor-pointer",
                    selected
                      ? "bg-primary-soft text-foreground font-medium"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    {opt.swatchHexes && opt.swatchHexes.length > 0 ? (
                      <SwatchTriplet hexes={opt.swatchHexes} />
                    ) : opt.swatchHex ? (
                      <span
                        className="w-3.5 h-3.5 rounded-sm ring-1 ring-inset ring-black/10 dark:ring-white/15 shrink-0"
                        style={{ backgroundColor: opt.swatchHex }}
                      />
                    ) : null}
                    <span
                      className="truncate"
                      style={
                        opt.fontPreview
                          ? { fontFamily: `'${opt.fontPreview}', sans-serif` }
                          : undefined
                      }
                    >
                      {opt.label}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {opt.meta && (
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {opt.meta}
                      </span>
                    )}
                    {selected && (
                      <LiveIcon
                        name="check"
                        size={14}
                        scaleWithSystem={false}
                        className="text-foreground"
                      />
                    )}
                  </span>
                </button>
                </React.Fragment>
              );
            })}

            {filtered.length > visibleOptions.length && (
              <div className="px-2.5 py-1.5 text-[10px] font-mono text-muted-foreground text-center">
                {trFormat(lang, "Showing {visible} of {total} — scroll or search", {
                  visible: visibleOptions.length,
                  total: filtered.length.toLocaleString("en-US"),
                })}
              </div>
            )}

            {allowCustomFont && query.trim().length > 1 && filtered.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  const custom = query.trim();
                  ensureFontLoaded(custom);
                  onChange(custom);
                  setOpen(false);
                }}
                className="w-full px-2.5 py-2 rounded text-xs text-left bg-muted hover:bg-accent font-medium cursor-pointer"
              >
                {trFormat(lang, 'Load Google Font "{font}"', { font: query.trim() })}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ColorHexPicker: React.FC<{
  hex: string;
  contrastRatio: number;
  onChange: (nextHex: string) => void;
}> = ({ hex, contrastRatio, onChange }) => {
  const { config } = useDesignSystem();
  const lang = config.language;
  const safeColor = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#3B82F6";
  const wcagGrade =
    contrastRatio >= 7 ? "AAA" : contrastRatio >= 4.5 ? "AA" : tr(lang, "Low");
  const isLow = contrastRatio < 4.5;
  const isCritical = contrastRatio < 3;

  return (
    <div
      style={{
        borderWidth: "var(--control-border-width)",
        backgroundColor: "var(--input-bg)",
      }}
      className="flex items-center gap-2 h-9 px-2 rounded-control border-solid border-foreground/15 shadow-input"
    >
      <label
        className="relative h-5 w-5 rounded-full shrink-0 cursor-pointer ring-1 ring-inset ring-black/15 dark:ring-white/20 overflow-hidden"
        style={{ backgroundColor: safeColor }}
        title={tr(lang, "Pick color")}
      >
        <input
          type="color"
          value={safeColor}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
        />
      </label>

      <input
        type="text"
        value={hex}
        maxLength={7}
        onChange={(e) => {
          const val = e.target.value.toUpperCase();
          if (/^#?[0-9A-F]{0,6}$/.test(val)) {
            onChange(val.startsWith("#") ? val : `#${val}`);
          }
        }}
        className="flex-1 min-w-0 bg-transparent font-mono text-xs text-foreground uppercase outline-none"
        placeholder="#3B82F6"
      />

      <span
        className={cn(
          "px-1.5 py-0.5 rounded text-[10px] font-mono font-medium shrink-0",
          isCritical
            ? "bg-red-500/15 text-red-600 dark:text-red-400"
            : isLow
              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
              : "bg-muted text-muted-foreground"
        )}
        title={
          isLow
            ? trFormat(lang, "Low WCAG contrast ({ratio}:1, below 4.5:1 AA)", {
                ratio: contrastRatio,
              })
            : trFormat(lang, "WCAG 2.1 contrast ratio: {ratio}:1 ({grade})", {
                ratio: contrastRatio,
                grade: wcagGrade,
              })
        }
      >
        {wcagGrade} · {contrastRatio}:1
      </span>
    </div>
  );
};

interface RightSettingsDockProps {
  onOpenPreviewModal?: (
    format: ExportFormat,
    scope: ExportScope,
    includedComponentIds?: string[]
  ) => void;
}

export const RightSettingsDock: React.FC<RightSettingsDockProps> = ({
  onOpenPreviewModal,
}) => {
  const {
    config,
    resolvedMode,
    scales,
    updateConfig,
    applyPreset,
    importPresetJson,
    resetConfig,
  } = useDesignSystem();
  const lang = config.language;
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        return false;
      }
      return localStorage.getItem("des_right_dock_open") !== "false";
    } catch {
      return false;
    }
  });
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 1023px)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const [activeTab, setActiveTab] = useState<RightTabId>(() => {
    try {
      const saved = localStorage.getItem("des_right_dock_tab") as RightTabId | null;
      return saved || "presets";
    } catch {
      return "presets";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("des_right_dock_open", String(isOpen));
    } catch {
      // ignore storage errors
    }
  }, [isOpen]);

  useEffect(() => {
    try {
      localStorage.setItem("des_right_dock_tab", activeTab);
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);
  const [fontFilterGroup, setFontFilterGroup] = useState<string>("all");
  const [openColorSection, setOpenColorSection] = useState<
    "roles" | "primary" | "secondary" | "tertiary" | "neutrals" | "gradients" | null
  >(() => {
    try {
      const s = localStorage.getItem("des_right_dock_color_sec");
      return s === "null" ? null : (s as "roles" | "primary" | "secondary" | "tertiary" | "neutrals" | "gradients") || "roles";
    } catch {
      return "roles";
    }
  });
  const [openFontSection, setOpenFontSection] = useState<
    "families" | "scale" | "density" | null
  >(() => {
    try {
      const s = localStorage.getItem("des_right_dock_font_sec");
      return s === "null" ? null : (s as "families" | "scale" | "density") || "families";
    } catch {
      return "families";
    }
  });
  const [openBorderSection, setOpenBorderSection] = useState<
    "borders" | "radius" | null
  >(() => {
    try {
      const s = localStorage.getItem("des_right_dock_border_sec");
      return s === "null" ? null : s === "radius" ? "radius" : "borders";
    } catch {
      return "borders";
    }
  });
  const [openEffectSection, setOpenEffectSection] = useState<
    "surface" | "buttons" | null
  >(() => {
    try {
      const s = localStorage.getItem("des_right_dock_effect_sec");
      return s === "null" ? null : s === "buttons" ? "buttons" : "surface";
    } catch {
      return "surface";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("des_right_dock_color_sec", String(openColorSection));
      localStorage.setItem("des_right_dock_font_sec", String(openFontSection));
      localStorage.setItem("des_right_dock_border_sec", String(openBorderSection));
      localStorage.setItem("des_right_dock_effect_sec", String(openEffectSection));
    } catch {
      // ignore storage errors
    }
  }, [openColorSection, openFontSection, openBorderSection, openEffectSection]);
  const [exportUseCase, setExportUseCase] = useState<ExportUseCase>("code-agent");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("md");
  const [exportScope, setExportScope] = useState<ExportScope>("full");
  const [exportDelivery, setExportDelivery] =
    useState<ExportDelivery>("copy");
  const [exportDone, setExportDone] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [promptCopied, setPromptCopied] = useState(false);
  const [includeOpen, setIncludeOpen] = useState(false);
  const [includeQuery, setIncludeQuery] = useState("");
  const [includedComponentIds, setIncludedComponentIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("des_export_components");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return ALL_CATALOG_ITEMS.map((c) => c.id);
  });
  const includeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        "des_export_components",
        JSON.stringify(includedComponentIds)
      );
    } catch {
      // ignore
    }
  }, [includedComponentIds]);

  useEffect(() => {
    if (!includeOpen) return;
    const onDown = (e: MouseEvent) => {
      if (includeRef.current && !includeRef.current.contains(e.target as Node)) {
        setIncludeOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIncludeOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [includeOpen]);

  useEffect(() => {
    if (!isOpen || !isMobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (importModalOpen) {
        setImportModalOpen(false);
        return;
      }
      if (includeOpen) return;
      if (document.querySelectorAll('[role="dialog"]').length > 1) return;
      setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, isMobile, importModalOpen, includeOpen]);

  const handleIconClick = (tabId: RightTabId) => {
    if (activeTab === tabId && isOpen) {
      setIsOpen(false);
    } else {
      setActiveTab(tabId);
      setIsOpen(true);
    }
  };

  const [fontCatalog, setFontCatalog] = useState<FontEntry[] | null>(null);
  const [fontCatalogLoading, setFontCatalogLoading] = useState(false);
  const [exportersMod, setExportersMod] = useState<
    typeof import("@/lib/exporters") | null
  >(null);

  const needsUnlistedFontMetadata =
    !hasFontEntry(config.displayFont) ||
    !hasFontEntry(config.bodyFont) ||
    !hasFontEntry(config.monoFont);

  useEffect(() => {
    if (fontCatalog !== null) return;
    if (activeTab !== "typography" && !needsUnlistedFontMetadata) return;
    let cancelled = false;
    setFontCatalogLoading(true);
    loadFontCatalog()
      .then((entries) => {
        if (cancelled) return;
        setFontCatalog(entries);
        setFontCatalogLoading(false);
        if (needsUnlistedFontMetadata) {
          ensureFontLoaded(config.displayFont);
          ensureFontLoaded(config.bodyFont);
          ensureFontLoaded(config.monoFont);
        }
      })
      .catch(() => {
        if (!cancelled) setFontCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    fontCatalog,
    needsUnlistedFontMetadata,
    config.displayFont,
    config.bodyFont,
    config.monoFont,
  ]);

  useEffect(() => {
    if (activeTab !== "export" || exportersMod !== null) return;
    let cancelled = false;
    import("@/lib/exporters")
      .then((mod) => {
        if (!cancelled) setExportersMod(mod);
      })
      .catch(() => {
        // ignore; handled on explicit export action
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, exportersMod]);

  const fontCounts = useMemo(() => {
    const entries = fontCatalog ?? [];
    const counts: Record<string, number> = {
      all: entries.length,
      featured: 0,
      fontshare: 0,
      foundry: 0,
      google: 0,
      system: 0,
      sans: 0,
      grotesk: 0,
      serif: 0,
      display: 0,
      humanist: 0,
      handwriting: 0,
      mono: 0,
    };
    for (const f of entries) {
      if (f.featured) counts.featured++;
      counts[f.foundry] = (counts[f.foundry] || 0) + 1;
      counts[f.category] = (counts[f.category] || 0) + 1;
    }
    return counts;
  }, [fontCatalog]);

  const fontOptions = useMemo<DropdownOption[]>(() => {
    const entries = fontCatalog ?? [];
    return entries.filter((f) => {
      if (fontFilterGroup === "all") return true;
      if (fontFilterGroup === "featured") return f.featured;
      if (fontFilterGroup === "fontshare") return f.foundry === "fontshare";
      if (fontFilterGroup === "foundry") return f.foundry === "foundry";
      if (fontFilterGroup === "google") return f.foundry === "google";
      if (fontFilterGroup === "system") return f.foundry === "system";
      return f.category === fontFilterGroup;
    }).map((f) => ({
      value: f.name,
      label: f.name,
      fontPreview: f.name,
      meta: f.foundryLabel,
    }));
  }, [fontCatalog, fontFilterGroup]);

  const monoFontOptions = useMemo<DropdownOption[]>(() => {
    const entries = fontCatalog ?? [];
    const monos = entries.filter((f) => f.category === "mono");
    const others = entries.filter((f) => f.category !== "mono");
    return [...monos, ...others].map((f) => ({
      value: f.name,
      label: f.name,
      fontPreview: f.name,
      meta: f.category === "mono" ? "Mono" : f.foundryLabel,
    }));
  }, [fontCatalog]);

  const filteredPreviewIcons = useMemo(() => {
    if (config.iconCategory === "all") return UNIVERSAL_ICONS.slice(0, 18);
    return UNIVERSAL_ICONS.filter((i) => i.category === config.iconCategory);
  }, [config.iconCategory]);

  const activeTitle =
    activeTab === "export"
      ? tr(lang, "Export")
      : tr(lang, RIGHT_TABS.find((t) => t.id === activeTab)?.label ?? "Settings");

  const exportArtifact = useMemo(() => {
    if (activeTab !== "export" || !exportersMod) return null;
    return exportersMod.buildExportArtifact(
      config,
      scales,
      exportFormat,
      exportScope,
      includedComponentIds,
      resolvedMode
    );
  }, [activeTab, exportersMod, config, scales, exportFormat, exportScope, includedComponentIds, resolvedMode]);

  const handleRunExport = async () => {
    if (exportDelivery === "share") {
      const shareUrl = encodeShareConfigUrl(
        config,
        exportFormat,
        exportScope,
        includedComponentIds,
        ALL_CATALOG_ITEMS.length
      );
      await copyToClipboard(shareUrl);
      setExportDone(true);
      toast.success(tr(lang, "Copied shareable preset link"));
      setTimeout(() => setExportDone(false), 1400);
      return;
    }
    if (exportDelivery === "preview") {
      onOpenPreviewModal?.(exportFormat, exportScope, includedComponentIds);
      return;
    }
    const mod = exportersMod ?? (await import("@/lib/exporters"));
    if (!exportersMod) setExportersMod(mod);
    const artifact =
      exportArtifact ??
      mod.buildExportArtifact(
        config,
        scales,
        exportFormat,
        exportScope,
        includedComponentIds,
        resolvedMode
      );
    if (exportDelivery === "copy") {
      await copyToClipboard(artifact.content);
      setExportDone(true);
      toast.success(trFormat(lang, "Copied {filename}", { filename: artifact.filename }));
      setTimeout(() => setExportDone(false), 1400);
      return;
    }
    downloadTextFile(artifact.filename, artifact.content, artifact.mimeType);
    setExportDone(true);
    toast.success(trFormat(lang, "Downloaded {filename}", { filename: artifact.filename }));
    setTimeout(() => setExportDone(false), 1400);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="lg:hidden fixed top-3.5 end-3.5 z-30 h-8 w-8 rounded-item bg-sidebar/90 backdrop-blur-sm shadow-control flex items-center justify-center text-foreground cursor-pointer"
          aria-label={tr(lang, "Open design settings")}
        >
          <LiveIcon name="sliders" size={15} scaleWithSystem={false} />
        </button>
      )}
      <div className="relative flex h-full shrink-0 select-none z-30">
        {isOpen && (
          <div
            className="fixed inset-0 bg-black/25 z-30 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
        <div
          data-sidebar-panel="right"
          role={isOpen && isMobile ? "dialog" : undefined}
          aria-modal={isOpen && isMobile ? true : undefined}
          aria-label={isOpen && isMobile ? "Design settings" : undefined}
          aria-hidden={!isOpen}
          {...(!isOpen ? ({ inert: "" } as Record<string, string>) : {})}
          className={cn(
            "h-full flex flex-col bg-sidebar transition-all duration-200 ease-out overflow-hidden",
            "fixed end-[64px] top-0 bottom-0 z-40 lg:relative lg:end-auto lg:z-auto",
            isOpen
              ? "w-[272px] opacity-100 shadow-elevated lg:shadow-none"
              : "w-0 opacity-0 pointer-events-none"
          )}
        >
        <div className="h-11 px-4 flex items-center justify-between shrink-0 border-b border-border/50">
          <span className="text-xs font-semibold text-foreground">
            {activeTitle}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={async () => {
                const url = encodeShareConfigUrl(config, exportFormat);
                await copyToClipboard(url);
                toast.success(tr(lang, "Copied shareable preset link"));
              }}
              className="h-7 px-2 rounded-item hover:bg-muted flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              title={tr(lang, "Copy shareable preset URL")}
            >
              <LiveIcon name="share" size={12} scaleWithSystem={false} />
              <span>{tr(lang, "Share")}</span>
            </button>
            {activeTab === "presets" && (
              <button
                type="button"
                onClick={() => {
                  resetConfig();
                  toast.success(tr(lang, "Reset to default preset"));
                }}
                className="h-7 px-2 rounded-item hover:bg-muted flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                title={tr(lang, "Reset to defaults")}
              >
                <LiveIcon name="rotate-ccw" size={12} scaleWithSystem={false} />
                <span>{tr(lang, "Reset")}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-7 w-7 rounded-item hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              title={tr(lang, "Collapse")}
              aria-label={tr(lang, "Collapse design settings")}
            >
              <LiveIcon name="panel-right-close" size={14} scaleWithSystem={false} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-44 space-y-3.5">
          {/* 1. PRESETS */}
          {activeTab === "presets" && (
            <>
              <MinimalDropdown
                label={tr(lang, "Preset")}
                value={config.presetId}
                searchable
                searchPlaceholder={tr(lang, "Search preset or category...")}
                options={[
                  {
                    value: "custom",
                    label: tr(lang, "Custom"),
                    swatchHexes: [
                      scales.primaryActiveHex,
                      ...(config.colorCount >= 2 ? [scales.secondaryActiveHex] : []),
                      ...(config.colorCount === 3 ? [scales.tertiaryActiveHex] : []),
                    ],
                    meta: `${tr(lang, resolvedMode === "dark" ? "Dark" : "Light")} · ${config.colorCount}C`,
                  },
                  ...[...DESIGN_PRESETS]
                    .sort((a, b) =>
                      a.group.localeCompare(b.group) || a.name.localeCompare(b.name)
                    )
                    .map((p) => {
                    const count = p.config.colorCount ?? 2;
                    const pMode = tr(lang, p.config.mode === "dark" ? "Dark" : "Light");
                    const dots = [
                      p.config.primaryHex ?? "#3B82F6",
                      ...(count >= 2 ? [p.config.secondaryHex ?? "#3EA782"] : []),
                      ...(count === 3 ? [p.config.tertiaryHex ?? "#8B5CF6"] : []),
                    ];
                    return {
                      value: p.id,
                      label: p.name,
                      group: p.group,
                      swatchHexes: dots,
                      meta: `${pMode} · ${count}C`,
                    };
                  }),
                ]}
                onChange={(id) => {
                  if (id !== "custom") applyPreset(id);
                }}
              />

              <MinimalDropdown
                label={tr(lang, "Mode")}
                value={config.mode === "preset" ? config.presetMode : config.mode}
                options={[
                  { value: "light", label: tr(lang, "Light") },
                  { value: "dark", label: tr(lang, "Dark") },
                  { value: "system", label: tr(lang, "System (Auto)") },
                ]}
                onChange={(v) =>
                  updateConfig({
                    mode: v as "system" | "light" | "dark",
                    presetMode: v as "system" | "light" | "dark",
                    presetId: config.presetId,
                  })
                }
              />

              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="ds-surface rounded-card border-solid border-foreground/15 bg-card p-3 space-y-2.5 mt-1"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-foreground">
                    {tr(lang, "Create with AI")}
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {tr(
                      lang,
                      "1. Copy prompt · 2. Paste in AI with image, Figma, URL or brief · 3. Import .uid / JSON."
                    )}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={async () => {
                      await copyToClipboard(AI_PRESET_PROMPT);
                      setPromptCopied(true);
                      toast.success(tr(lang, "Copied AI preset prompt"));
                      setTimeout(() => setPromptCopied(false), 1600);
                    }}
                  >
                    <LiveIcon
                      name={promptCopied ? "check" : "copy"}
                      size={12}
                      scaleWithSystem={false}
                    />
                    <span>{promptCopied ? tr(lang, "Copied") : tr(lang, "Copy prompt")}</span>
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="default"
                    onClick={() => {
                      setImportError(null);
                      setImportModalOpen(true);
                    }}
                  >
                    <LiveIcon name="upload" size={12} scaleWithSystem={false} />
                    <span>{tr(lang, "Import .uid")}</span>
                  </Button>
                </div>
              </div>
            </>
          )}

          {/* 2. COLORS */}
          {activeTab === "colors" && (
            <>
              {/* Single-Open Color Role Accordions (Primary open by default) */}
              <div className="divide-y divide-foreground/[0.08] dark:divide-white/[0.08]">
                {/* Color Roles & Harmony Accordion */}
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenColorSection((prev) =>
                        prev === "roles" ? null : "roles"
                      )
                    }
                    className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span className="inline-flex items-center -space-x-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                          style={{ backgroundColor: scales.primaryActiveHex }}
                        />
                        {config.colorCount >= 2 && (
                          <span
                            className="w-2.5 h-2.5 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                            style={{ backgroundColor: scales.secondaryActiveHex }}
                          />
                        )}
                        {config.colorCount === 3 && (
                          <span
                            className="w-2.5 h-2.5 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                            style={{ backgroundColor: scales.tertiaryActiveHex }}
                          />
                        )}
                      </span>
                      <span>{trFormat(lang, "Color roles ({count})", { count: config.colorCount })}</span>
                    </span>
                    <LiveIcon
                      name="chevron-down"
                      size={13}
                      scaleWithSystem={false}
                      className={cn(
                        "text-muted-foreground transition-transform duration-150",
                        openColorSection === "roles" && "rotate-180"
                      )}
                    />
                  </button>
                  {openColorSection === "roles" && (
                    <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <MinimalDropdown
                        label={tr(lang, "Active roles")}
                        value={String(config.colorCount)}
                        options={[
                          {
                            value: "1",
                            label: tr(lang, "1 · Primary only"),
                            swatchHexes: [scales.primaryActiveHex],
                          },
                          {
                            value: "2",
                            label: tr(lang, "2 · Primary & Secondary"),
                            swatchHexes: [scales.primaryActiveHex, config.secondaryHex],
                          },
                          {
                            value: "3",
                            label: tr(lang, "3 · Primary, Secondary & Tertiary"),
                            swatchHexes: [
                              scales.primaryActiveHex,
                              config.secondaryHex,
                              config.tertiaryHex,
                            ],
                          },
                        ]}
                        onChange={(v) =>
                          updateConfig({
                            colorCount: Number(v) as ColorCount,
                            presetId: "custom",
                          })
                        }
                      />
                      <MinimalSlider
                        label={tr(lang, "Color usage")}
                        value={config.colorUsage ?? "balanced"}
                        options={[
                          { value: "minimal", label: tr(lang, "Minimal · ~10%") },
                          { value: "balanced", label: tr(lang, "Balanced · ~30%") },
                          { value: "expressive", label: tr(lang, "Expressive · 60%+") },
                        ]}
                        onChange={(v) =>
                          updateConfig({
                            colorUsage: v as ColorUsage,
                            presetId: "custom",
                          })
                        }
                      />
                      {(() => {
                        const lightBg = config.canvasPureWhite
                          ? "#FFFFFF"
                          : scales.neutral[0]?.hex ?? "#FAFAFA";
                        const darkBg = scales.neutral[10]?.hex ?? "#09090B";
                        const lightRatio = getContrastRatio(scales.primaryActiveHex, lightBg);
                        const darkRatio = getContrastRatio(scales.primaryActiveHex, darkBg);
                        const renderPill = (modeLabel: string, ratio: number) => {
                          const low = ratio < 4.5;
                          const badge = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : tr(lang, "Low");
                          return (
                            <span
                              title={trFormat(
                                lang,
                                "{mode} surface vs Primary: {ratio}:1 (WCAG AA requires 4.5:1)",
                                { mode: modeLabel, ratio }
                              )}
                              className={cn(
                                "inline-flex items-center justify-between gap-1 px-2 py-1 rounded-control text-[10px] font-mono",
                                low
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                  : "bg-muted text-muted-foreground"
                              )}
                            >
                              <span>{modeLabel}</span>
                              <span className="font-semibold">
                                {badge} · {ratio}:1
                              </span>
                            </span>
                          );
                        };
                        return (
                          <div className="pt-1 space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                              <span>{tr(lang, "WCAG contrast (Primary vs Canvas)")}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {renderPill(tr(lang, "Light"), lightRatio)}
                              {renderPill(tr(lang, "Dark"), darkRatio)}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
                {/* Primary Accordion */}
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenColorSection((prev) =>
                        prev === "primary" ? null : "primary"
                      )
                    }
                    className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                        style={{ backgroundColor: scales.primaryActiveHex }}
                      />
                      <span>{tr(lang, "Primary")}</span>
                    </span>
                    <LiveIcon
                      name="chevron-down"
                      size={13}
                      scaleWithSystem={false}
                      className={cn(
                        "text-muted-foreground transition-transform duration-150",
                        openColorSection === "primary" && "rotate-180"
                      )}
                    />
                  </button>
                  {openColorSection === "primary" && (
                    <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <ColorHexPicker
                        hex={config.primaryHex}
                        contrastRatio={scales.primaryContrastRatio}
                        onChange={(hex) =>
                          updateConfig({
                            primaryScaleKey: "custom",
                            primaryHex: hex,
                            presetId: "custom",
                          })
                        }
                      />

                      <MinimalDropdown
                        label={tr(lang, "Shade")}
                        value={config.primaryStepUsed}
                        options={scales.primary.map((s) => ({
                          value: s.step,
                          label: trFormat(lang, "Step {step}", { step: s.step }),
                          swatchHex: s.hex,
                          meta: s.hex,
                        }))}
                        onChange={(step) =>
                          updateConfig({ primaryStepUsed: step as ShadeStep })
                        }
                      />

                      <MinimalDropdown
                        label={tr(lang, "Contrast")}
                        value={config.primaryInkMode}
                        options={[
                          { value: "dark", label: tr(lang, "Dark ink (950)") },
                          { value: "auto", label: tr(lang, "Automatic") },
                          { value: "light", label: tr(lang, "White") },
                        ]}
                        onChange={(m) =>
                          updateConfig({ primaryInkMode: m as PrimaryInkMode })
                        }
                      />

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11px] text-muted-foreground">
                          {tr(lang, "Adapt step in Dark Mode")}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(config.adaptPrimaryStepInDark)}
                          aria-label={tr(lang, "Auto-brighten primary in Dark Mode")}
                          onClick={() =>
                            updateConfig({
                              adaptPrimaryStepInDark: !config.adaptPrimaryStepInDark,
                              presetId: "custom",
                            })
                          }
                          className={cn(
                            "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                            config.adaptPrimaryStepInDark ? "bg-primary" : "bg-muted"
                          )}
                        >
                          <div
                            className={cn(
                              "h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                              config.adaptPrimaryStepInDark ? "translate-x-3.5" : "translate-x-0"
                            )}
                          />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Secondary Accordion */}
                {config.colorCount >= 2 && (
                  <div className="py-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenColorSection((prev) =>
                          prev === "secondary" ? null : "secondary"
                        )
                      }
                      className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                          style={{ backgroundColor: scales.secondaryActiveHex }}
                        />
                        <span>{tr(lang, "Secondary")}</span>
                      </span>
                      <LiveIcon
                        name="chevron-down"
                        size={13}
                        scaleWithSystem={false}
                        className={cn(
                          "text-muted-foreground transition-transform duration-150",
                          openColorSection === "secondary" && "rotate-180"
                        )}
                      />
                    </button>
                    {openColorSection === "secondary" && (
                      <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <ColorHexPicker
                          hex={config.secondaryHex}
                          contrastRatio={scales.secondaryContrastRatio}
                          onChange={(hex) =>
                            updateConfig({
                              secondaryScaleKey: "custom",
                              secondaryHex: hex,
                              presetId: "custom",
                            })
                          }
                        />

                        <MinimalDropdown
                          label={tr(lang, "Shade")}
                          value={config.secondaryStepUsed}
                          options={scales.secondary.map((s) => ({
                            value: s.step,
                            label: trFormat(lang, "Step {step}", { step: s.step }),
                            swatchHex: s.hex,
                            meta: s.hex,
                          }))}
                          onChange={(step) =>
                            updateConfig({ secondaryStepUsed: step as ShadeStep })
                          }
                        />

                        <MinimalDropdown
                          label={tr(lang, "Contrast")}
                          value={config.secondaryInkMode}
                          options={[
                            { value: "auto", label: tr(lang, "Automatic") },
                            { value: "light", label: tr(lang, "White") },
                            { value: "dark", label: tr(lang, "Dark ink (950)") },
                          ]}
                          onChange={(m) =>
                            updateConfig({ secondaryInkMode: m as PrimaryInkMode })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Tertiary Accordion */}
                {config.colorCount === 3 && (
                  <div className="py-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenColorSection((prev) =>
                          prev === "tertiary" ? null : "tertiary"
                        )
                      }
                      className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                          style={{ backgroundColor: scales.tertiaryActiveHex }}
                        />
                        <span>{tr(lang, "Tertiary")}</span>
                      </span>
                      <LiveIcon
                        name="chevron-down"
                        size={13}
                        scaleWithSystem={false}
                        className={cn(
                          "text-muted-foreground transition-transform duration-150",
                          openColorSection === "tertiary" && "rotate-180"
                        )}
                      />
                    </button>
                    {openColorSection === "tertiary" && (
                      <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <ColorHexPicker
                          hex={config.tertiaryHex}
                          contrastRatio={scales.tertiaryContrastRatio}
                          onChange={(hex) =>
                            updateConfig({
                              tertiaryScaleKey: "custom",
                              tertiaryHex: hex,
                              presetId: "custom",
                            })
                          }
                        />

                        <MinimalDropdown
                          label={tr(lang, "Shade")}
                          value={config.tertiaryStepUsed}
                          options={scales.tertiary.map((s) => ({
                            value: s.step,
                            label: trFormat(lang, "Step {step}", { step: s.step }),
                            swatchHex: s.hex,
                            meta: s.hex,
                          }))}
                          onChange={(step) =>
                            updateConfig({ tertiaryStepUsed: step as ShadeStep })
                          }
                        />

                        <MinimalDropdown
                          label={tr(lang, "Contrast")}
                          value={config.tertiaryInkMode}
                          options={[
                            { value: "auto", label: tr(lang, "Automatic") },
                            { value: "light", label: tr(lang, "White") },
                            { value: "dark", label: tr(lang, "Dark ink (950)") },
                          ]}
                          onChange={(m) =>
                            updateConfig({ tertiaryInkMode: m as PrimaryInkMode })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Neutrals Accordion */}
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenColorSection((prev) =>
                        prev === "neutrals" ? null : "neutrals"
                      )
                    }
                    className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                        style={{
                          backgroundColor: scales.neutral[2]?.hex ?? "#E5E5E5",
                        }}
                      />
                      <span>{tr(lang, "Neutrals")}</span>
                    </span>
                    <LiveIcon
                      name="chevron-down"
                      size={13}
                      scaleWithSystem={false}
                      className={cn(
                        "text-muted-foreground transition-transform duration-150",
                        openColorSection === "neutrals" && "rotate-180"
                      )}
                    />
                  </button>
                  {openColorSection === "neutrals" && (
                    <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <ColorHexPicker
                        hex={config.neutralHex}
                        contrastRatio={getContrastRatio(
                          scales.neutral[0]?.hex ?? "#FAFAFA",
                          scales.neutral[10]?.hex ?? "#09090B"
                        )}
                        onChange={(hex) =>
                          updateConfig({
                            neutralScaleKey: "custom",
                            neutralHex: hex,
                            presetId: "custom",
                          })
                        }
                      />
                    </div>
                  )}
                </div>

                {/* Gradients Accordion */}
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenColorSection((prev) =>
                        prev === "gradients" ? null : "gradients"
                      )
                    }
                    className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                        style={{
                          background: `linear-gradient(${config.gradientAngle}, ${scales.primaryActiveHex}, ${
                            config.colorCount >= 2
                              ? scales.secondaryActiveHex
                              : scales.primaryActiveHex
                          })`,
                        }}
                      />
                      <span>{tr(lang, "Gradients")}</span>
                    </span>
                    <LiveIcon
                      name="chevron-down"
                      size={13}
                      scaleWithSystem={false}
                      className={cn(
                        "text-muted-foreground transition-transform duration-150",
                        openColorSection === "gradients" && "rotate-180"
                      )}
                    />
                  </button>
                  {openColorSection === "gradients" && (
                    <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                      <MinimalDropdown
                        label={tr(lang, "Gradient style")}
                        value={config.buttonFillStyle}
                        options={[
                          { value: "solid", label: tr(lang, "Off · Solid") },
                          { value: "gradient-tonal", label: tr(lang, "Tonal Gradient") },
                          { value: "gradient-blend", label: tr(lang, "Chromatic Blend") },
                          { value: "gradient-soft", label: tr(lang, "Soft Shimmer") },
                        ]}
                        onChange={(v) =>
                          updateConfig({ buttonFillStyle: v as ButtonFillStyle })
                        }
                      />

                      <MinimalDropdown
                        label={tr(lang, "Direction")}
                        value={config.gradientAngle}
                        options={[
                          { value: "135deg", label: tr(lang, "135deg · Diagonal") },
                          { value: "90deg", label: tr(lang, "90deg · Left → Right") },
                          { value: "180deg", label: tr(lang, "180deg · Top → Bottom") },
                          { value: "25deg", label: tr(lang, "25deg · Soft Tilt") },
                        ]}
                        onChange={(v) =>
                          updateConfig({ gradientAngle: v as GradientAngle })
                        }
                      />

                      <div
                        className="h-7 w-full rounded-item ring-1 ring-inset ring-black/10 dark:ring-white/15"
                        style={{
                          background:
                            config.colorCount === 3
                              ? `linear-gradient(${config.gradientAngle}, ${scales.primaryActiveHex}, ${scales.secondaryActiveHex}, ${scales.tertiaryActiveHex})`
                              : config.colorCount === 2
                              ? `linear-gradient(${config.gradientAngle}, ${scales.primaryActiveHex}, ${scales.secondaryActiveHex})`
                              : `linear-gradient(${config.gradientAngle}, ${scales.primary[3]?.hex ?? scales.primaryActiveHex}, ${scales.primaryActiveHex})`,
                        }}
                        title={tr(lang, "Live gradient preview")}
                      />

                      {config.buttonFillStyle !== "solid" && (
                        <details className="group pt-1 border-t border-foreground/[0.08] dark:border-white/[0.08]" open>
                          <summary className="list-none cursor-pointer flex items-center justify-between text-[11px] font-medium text-muted-foreground hover:text-foreground py-1">
                            <span>{tr(lang, "Apply gradient to")}</span>
                            <LiveIcon
                              name="chevron-down"
                              size={13}
                              scaleWithSystem={false}
                              className="transition-transform group-open:rotate-180"
                            />
                          </summary>
                          <div className="space-y-2 pt-1.5 pb-0.5">
                            {[
                              {
                                label: "Primary CTA",
                                checked: config.gradientPrimary !== false,
                                toggle: () =>
                                  updateConfig({
                                    gradientPrimary: !(config.gradientPrimary !== false),
                                    presetId: "custom",
                                  }),
                              },
                              {
                                label: "Secondary & Tertiary",
                                checked: config.gradientSecondary !== false,
                                toggle: () =>
                                  updateConfig({
                                    gradientSecondary: !(config.gradientSecondary !== false),
                                    presetId: "custom",
                                  }),
                              },
                              {
                                label: "Destructive",
                                checked: config.gradientDestructive === true,
                                toggle: () =>
                                  updateConfig({
                                    gradientDestructive: !(config.gradientDestructive === true),
                                    presetId: "custom",
                                  }),
                              },
                              {
                                label: "Badges & pills",
                                checked: config.gradientBadges === true,
                                toggle: () =>
                                  updateConfig({
                                    gradientBadges: !(config.gradientBadges === true),
                                    presetId: "custom",
                                  }),
                              },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center justify-between gap-2"
                              >
                                <span className="text-xs text-foreground">
                                  {tr(lang, item.label)}
                                </span>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={item.checked}
                                  aria-label={tr(lang, item.label)}
                                  onClick={item.toggle}
                                  className={cn(
                                    "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                                    item.checked ? "bg-primary" : "bg-muted"
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "w-3.5 h-3.5 rounded-full bg-white shadow transition-transform",
                                      item.checked ? "translate-x-3.5" : "translate-x-0"
                                    )}
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* 3. TYPOGRAPHY */}
          {activeTab === "typography" && (
            <div className="divide-y divide-foreground/[0.08] dark:divide-white/[0.08]">
              {/* Typefaces Accordion (open by default) */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenFontSection((prev) =>
                      prev === "families" ? null : "families"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Typefaces")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openFontSection === "families" && "rotate-180"
                    )}
                  />
                </button>
                {openFontSection === "families" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    {fontCatalogLoading && !fontCatalog ? (
                      <div className="py-4 text-center text-[11px] font-mono text-muted-foreground">
                        Loading font catalog...
                      </div>
                    ) : (
                      <>
                    <MinimalDropdown
                      label={tr(lang, "Category")}
                      value={fontFilterGroup}
                      options={[
                        {
                          value: "all",
                          label: tr(lang, "All Typefaces"),
                          meta: fontCounts.all.toLocaleString("en-US"),
                        },
                        {
                          value: "featured",
                          label: tr(lang, "Curated UI & Code"),
                          meta: String(fontCounts.featured),
                        },
                        {
                          value: "fontshare",
                          label: "Fontshare (ITF)",
                          meta: String(fontCounts.fontshare),
                        },
                        {
                          value: "foundry",
                          label: tr(lang, "Open Foundries"),
                          meta: String(fontCounts.foundry),
                        },
                        {
                          value: "google",
                          label: "Google Fonts",
                          meta: fontCounts.google.toLocaleString("en-US"),
                        },
                        {
                          value: "sans",
                          label: "Sans-Serif",
                          meta: String(fontCounts.sans),
                        },
                        {
                          value: "grotesk",
                          label: tr(lang, "Grotesque"),
                          meta: String(fontCounts.grotesk),
                        },
                        {
                          value: "serif",
                          label: tr(lang, "Editorial Serif"),
                          meta: String(fontCounts.serif),
                        },
                        {
                          value: "display",
                          label: tr(lang, "Display & Expressive"),
                          meta: String(fontCounts.display),
                        },
                        {
                          value: "humanist",
                          label: tr(lang, "Humanist"),
                          meta: String(fontCounts.humanist),
                        },
                        {
                          value: "handwriting",
                          label: tr(lang, "Handwriting & Script"),
                          meta: String(fontCounts.handwriting),
                        },
                        {
                          value: "mono",
                          label: tr(lang, "Monospace & Code"),
                          meta: String(fontCounts.mono),
                        },
                        {
                          value: "system",
                          label: tr(lang, "System Native"),
                          meta: String(fontCounts.system),
                        },
                      ]}
                      onChange={setFontFilterGroup}
                    />

                    <MinimalDropdown
                      label={tr(lang, "Headings")}
                      value={config.displayFont}
                      options={fontOptions}
                      searchable
                      allowCustomFont
                      searchPlaceholder={tr(lang, "Search or type font...")}
                      onChange={(font) => updateConfig({ displayFont: font })}
                    />

                    <MinimalDropdown
                      label={tr(lang, "Body")}
                      value={config.bodyFont}
                      options={fontOptions}
                      searchable
                      allowCustomFont
                      searchPlaceholder={tr(lang, "Search or type font...")}
                      onChange={(font) => updateConfig({ bodyFont: font })}
                    />

                    <MinimalDropdown
                      label={tr(lang, "Monospace")}
                      value={config.monoFont}
                      options={monoFontOptions}
                      searchable
                      allowCustomFont
                      searchPlaceholder={tr(lang, "Search mono font...")}
                      onChange={(font) => updateConfig({ monoFont: font })}
                    />
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Type Scale Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenFontSection((prev) =>
                      prev === "scale" ? null : "scale"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Type Scale")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openFontSection === "scale" && "rotate-180"
                    )}
                  />
                </button>
                {openFontSection === "scale" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    {(() => {
                      const WEIGHT_LABELS: Record<string, string> = {
                        "300": "300 · Light",
                        "400": "400 · Regular",
                        "500": "500 · Medium",
                        "600": "600 · SemiBold",
                        "700": "700 · Bold",
                        "800": "800 · ExtraBold",
                      };
                      const supported = getFontSupportedWeights(config.displayFont);
                      const weightOptions = supported.map((w) => ({
                        value: w,
                        label: WEIGHT_LABELS[w] ?? w,
                      }));
                      const activeWeight = supported.includes(config.headingWeight)
                        ? config.headingWeight
                        : supported.includes("400")
                        ? "400"
                        : supported[0];
                      return (
                        <MinimalDropdown
                          label={tr(lang, "Heading weight")}
                          value={activeWeight}
                          options={weightOptions}
                          onChange={(w) =>
                            updateConfig({
                              headingWeight: w as typeof config.headingWeight,
                            })
                          }
                        />
                      );
                    })()}

                    <MinimalSlider
                      label={tr(lang, "Heading tracking")}
                      value={config.headingTracking}
                      options={[
                        { value: "-0.04em", label: tr(lang, "-0.04em · Tight") },
                        { value: "-0.03em", label: tr(lang, "-0.03em · Crisp") },
                        { value: "-0.02em", label: tr(lang, "-0.02em · Default") },
                        { value: "-0.01em", label: tr(lang, "-0.01em · Soft") },
                        { value: "0em", label: tr(lang, "0em · Normal") },
                      ]}
                      onChange={(t) =>
                        updateConfig({
                          headingTracking: t as typeof config.headingTracking,
                        })
                      }
                    />

                    <MinimalSlider
                      label={tr(lang, "Base size")}
                      value={String(config.baseFontSizePx)}
                      options={[
                        { value: "14", label: tr(lang, "14px · Compact") },
                        { value: "15", label: tr(lang, "15px · Dense") },
                        { value: "16", label: tr(lang, "16px · Default") },
                        { value: "17", label: tr(lang, "17px · Editorial") },
                        { value: "18", label: tr(lang, "18px · Large") },
                      ]}
                      onChange={(px) =>
                        updateConfig({ baseFontSizePx: Number(px) })
                      }
                    />

                    <MinimalDropdown
                      label={tr(lang, "Type scale")}
                      value={String(config.typeScaleRatio ?? 1.25)}
                      options={[
                        { value: "1.067", label: "1.067 · Minor Second" },
                        { value: "1.125", label: "1.125 · Major Second" },
                        { value: "1.2", label: "1.200 · Minor Third" },
                        { value: "1.25", label: "1.250 · Major Third" },
                        { value: "1.333", label: "1.333 · Perfect Fourth" },
                        { value: "1.414", label: "1.414 · Aug. Fourth" },
                        { value: "1.5", label: "1.500 · Perfect Fifth" },
                        { value: "1.618", label: "1.618 · Golden Ratio" },
                      ]}
                      onChange={(r) =>
                        updateConfig({
                          typeScaleRatio: Number(r),
                          presetId: "custom",
                        })
                      }
                    />

                    <MinimalDropdown
                      label={tr(lang, "Text case")}
                      value={config.textCase ?? "natural"}
                      options={[
                        { value: "natural", label: tr(lang, "Natural · Mixed case") },
                        { value: "labels-upper", label: tr(lang, "Labels & badges · UPPER") },
                        { value: "ui-upper", label: tr(lang, "UI & headings · UPPER") },
                        { value: "lowercase", label: tr(lang, "Minimal · lowercase") },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          textCase: v as TextCaseMode,
                          presetId: "custom",
                        })
                      }
                    />
                  </div>
                )}
              </div>

              {/* Layout & Control Scale Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenFontSection((prev) =>
                      prev === "density" ? null : "density"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Layout & Control Scale")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openFontSection === "density" && "rotate-180"
                    )}
                  />
                </button>
                {openFontSection === "density" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    <MinimalSlider
                      label={tr(lang, "Density")}
                      value={config.density ?? "comfortable"}
                      options={[
                        { value: "compact", label: tr(lang, "Compact · 32px") },
                        { value: "comfortable", label: tr(lang, "Default · 36px") },
                        { value: "spacious", label: tr(lang, "Spacious · 42px") },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          density: v as DensityMode,
                          controlHeightPx: undefined,
                          presetId: "custom",
                        })
                      }
                    />

                    <MinimalSlider
                      label={tr(lang, "Control size")}
                      value={String(
                        config.controlHeightPx ??
                          (config.density === "compact"
                            ? 32
                            : config.density === "spacious"
                            ? 40
                            : 36)
                      )}
                      options={[
                        { value: "28", label: "XS · 28px" },
                        { value: "32", label: "SM · 32px" },
                        { value: "36", label: "MD · 36px" },
                        { value: "40", label: "LG · 40px" },
                        { value: "44", label: "XL · 44px" },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          controlHeightPx: Number(v),
                          presetId: "custom",
                        })
                      }
                    />

                    <MinimalSlider
                      label={tr(lang, "Scrollbar")}
                      value={config.scrollbarStyle ?? "minimal"}
                      options={[
                        { value: "minimal", label: tr(lang, "Minimal · 4px") },
                        { value: "thin", label: tr(lang, "Thin · 6px") },
                        { value: "classic", label: tr(lang, "Classic · 10px") },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          scrollbarStyle: v as ScrollbarStyle,
                          presetId: "custom",
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3b. SURFACES */}
          {activeTab === "surfaces" && (
            <>
              <MinimalDropdown
                label={tr(lang, "Card fill")}
                value={config.surfaceStyle}
                options={[
                  { value: "flat", label: tr(lang, "Flat · Muted") },
                  { value: "outline", label: tr(lang, "Clean · Canvas") },
                  { value: "tonal", label: tr(lang, "Tonal · Primary tint") },
                ]}
                onChange={(v) =>
                  updateConfig({ surfaceStyle: v as SurfaceStyle })
                }
              />

              {(() => {
                const darkTones = [
                  { value: "oled", label: "OLED (0%)", pureWhite: false },
                  { value: "carbon", label: "Carbon", pureWhite: false },
                  { value: "onyx", label: "Onyx", pureWhite: false },
                  { value: "obsidian", label: "Obsidian", pureWhite: false },
                  { value: "charcoal", label: "Charcoal", pureWhite: false },
                  { value: "graphite", label: "Graphite", pureWhite: false },
                  { value: "deep", label: "Deep", pureWhite: false },
                  { value: "balanced", label: "Balanced", pureWhite: false },
                  { value: "elevated", label: "Elevated", pureWhite: false },
                  { value: "soft", label: "Soft", pureWhite: false },
                  { value: "mist", label: "Mist", pureWhite: false },
                ] as const;
                const lightTones = [
                  { value: "deep", label: "Pure white", pureWhite: true },
                  { value: "deep", label: "Crisp", pureWhite: false },
                  { value: "balanced", label: "Balanced", pureWhite: false },
                  { value: "elevated", label: "Elevated", pureWhite: false },
                  { value: "soft", label: "Soft", pureWhite: false },
                  { value: "mist", label: "Tinted", pureWhite: false },
                ] as const;
                const tones = resolvedMode === "dark" ? darkTones : lightTones;
                const rawIdx =
                  resolvedMode === "light" && config.canvasPureWhite
                    ? 0
                    : tones.findIndex(
                        (t) =>
                          t.value === config.neutralTone &&
                          t.pureWhite === (resolvedMode === "light" ? config.canvasPureWhite : false)
                      );
                const idx = Math.max(0, rawIdx);
                return (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        {tr(lang, "Surface tone")}
                      </span>
                      <span className="font-mono text-foreground">
                        {tr(lang, tones[idx]?.label ?? config.neutralTone)}
                      </span>
                    </div>
                    <RangeSlider
                      min={0}
                      max={tones.length - 1}
                      step={1}
                      value={idx}
                      ariaLabel={tr(lang, "Surface tone")}
                      onChange={(v) => {
                        const next = tones[v];
                        if (next) {
                          updateConfig({
                            neutralTone: next.value,
                            canvasPureWhite: next.pureWhite,
                            presetId: "custom",
                          });
                        }
                      }}
                    />
                  </div>
                );
              })()}

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">
                    {tr(lang, "Brightness")}
                  </span>
                  <span className="font-mono text-foreground">
                    {config.surfaceLightnessOffset > 0
                      ? `+${config.surfaceLightnessOffset}%`
                      : `${config.surfaceLightnessOffset ?? 0}%`}
                  </span>
                </div>
                <RangeSlider
                  min={-12}
                  max={12}
                  step={1}
                  centered
                  value={config.surfaceLightnessOffset ?? 0}
                  ariaLabel={tr(lang, "Brightness")}
                  onChange={(v) =>
                    updateConfig({
                      surfaceLightnessOffset: v,
                      presetId: "custom",
                    })
                  }
                />
              </div>

              <details className="group pt-1" open>
                <summary className="flex items-center justify-between text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer list-none select-none py-1">
                  <span>{tr(lang, "Apply fill to")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className="transition-transform group-open:rotate-180"
                  />
                </summary>
                <div className="space-y-2.5 pt-2 pb-1">
                  {(() => {
                    const inputsFilled =
                      config.fillInputs ??
                      (config.borderMode === "none" ||
                        config.borderMode === "surfaces" ||
                        config.borderControls === false);
                    return [
                      {
                        label: "Cards & panels",
                        checked: config.fillCards !== false,
                        toggle: () =>
                          updateConfig({
                            fillCards: !(config.fillCards !== false),
                            presetId: "custom",
                          }),
                      },
                      {
                        label: "Inputs & selects",
                        checked: inputsFilled,
                        toggle: () =>
                          updateConfig({
                            fillInputs: !inputsFilled,
                            presetId: "custom",
                          }),
                      },
                      {
                        label: "Badges & tags",
                        checked: config.fillBadges !== false,
                        toggle: () =>
                          updateConfig({
                            fillBadges: !(config.fillBadges !== false),
                            presetId: "custom",
                          }),
                      },
                      {
                        label: "Tables",
                        checked: config.fillTables !== false,
                        toggle: () =>
                          updateConfig({
                            fillTables: !(config.fillTables !== false),
                            presetId: "custom",
                          }),
                      },
                    ];
                  })().map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-foreground">
                        {tr(lang, item.label)}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.checked}
                        aria-label={tr(lang, item.label)}
                        onClick={item.toggle}
                        className={cn(
                          "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                          item.checked ? "bg-primary" : "bg-muted"
                        )}
                      >
                        <div
                          className={cn(
                            "h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                            item.checked ? "translate-x-3.5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>
                  ))}
                  {(() => {
                    const noBorder = config.borderMode === "none" || config.borderWidthPx === 0;
                    const cardsInvisible =
                      config.fillCards === false && (noBorder || config.borderCards === false);
                    const inputsFilled =
                      config.fillInputs ??
                      (config.borderMode === "none" ||
                        config.borderMode === "surfaces" ||
                        config.borderControls === false);
                    const inputsInvisible =
                      !inputsFilled && (noBorder || config.borderControls === false);
                    if (!cardsInvisible && !inputsInvisible) return null;
                    return (
                      <div className="rounded-control border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11px] leading-snug text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <LiveIcon name="alert-triangle" size={13} scaleWithSystem={false} className="shrink-0 mt-0.5" />
                        <span>
                          {cardsInvisible && inputsInvisible
                            ? tr(
                                lang,
                                "Cards and inputs have no fill and no border — enable a border in Borders so surfaces stay visible."
                              )
                            : cardsInvisible
                            ? tr(
                                lang,
                                "Cards have no fill and no border — enable Card borders in Borders so surfaces stay visible."
                              )
                            : tr(
                                lang,
                                "Inputs have no fill and no border — enable Control borders in Borders so fields stay visible."
                              )}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </details>
            </>
          )}

          {/* 4. BORDERS */}
          {activeTab === "borders" && (() => {
            const cardsOn =
              config.borderCards ??
              (config.borderMode === "all" ||
                config.borderMode === "surfaces" ||
                config.borderMode === "subtle");
            const panelsOn = config.borderPanels ?? cardsOn;
            const inputsOn =
              config.borderControls ??
              (config.borderMode !== "none" &&
                config.borderMode !== "surfaces");
            const buttonsOn = config.borderButtons ?? inputsOn;
            const badgesOn = config.borderBadges ?? cardsOn;
            const tablesOn = config.borderTables ?? cardsOn;

            const toggleBorderTarget = (
              patch: Partial<
                Pick<
                  typeof config,
                  | "borderCards"
                  | "borderPanels"
                  | "borderControls"
                  | "borderButtons"
                  | "borderBadges"
                  | "borderTables"
                >
              >,
              enabling: boolean,
              fallbackMode: "surfaces" | "controls"
            ) =>
              updateConfig({
                borderCards: cardsOn,
                borderPanels: panelsOn,
                borderControls: inputsOn,
                borderButtons: buttonsOn,
                borderBadges: badgesOn,
                borderTables: tablesOn,
                ...patch,
                borderMode:
                  enabling && config.borderMode === "none"
                    ? fallbackMode
                    : config.borderMode,
                presetId: "custom",
              });

            const borderTargets = [
              {
                label: "Cards",
                checked: cardsOn,
                toggle: () =>
                  toggleBorderTarget({ borderCards: !cardsOn }, !cardsOn, "surfaces"),
              },
              {
                label: "Panels & overlays",
                checked: panelsOn,
                toggle: () =>
                  toggleBorderTarget({ borderPanels: !panelsOn }, !panelsOn, "surfaces"),
              },
              {
                label: "Inputs & selects",
                checked: inputsOn,
                toggle: () =>
                  toggleBorderTarget({ borderControls: !inputsOn }, !inputsOn, "controls"),
              },
              {
                label: "Buttons",
                checked: buttonsOn,
                toggle: () =>
                  toggleBorderTarget({ borderButtons: !buttonsOn }, !buttonsOn, "controls"),
              },
              {
                label: "Badges & tags",
                checked: badgesOn,
                toggle: () =>
                  toggleBorderTarget({ borderBadges: !badgesOn }, !badgesOn, "surfaces"),
              },
              {
                label: "Tables",
                checked: tablesOn,
                toggle: () =>
                  toggleBorderTarget({ borderTables: !tablesOn }, !tablesOn, "surfaces"),
              },
            ];

            return (
            <div className="divide-y divide-foreground/[0.08] dark:divide-white/[0.08]">
              {/* Borders & Input Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenBorderSection((prev) =>
                      prev === "borders" ? null : "borders"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Borders & Input")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openBorderSection === "borders" && "rotate-180"
                    )}
                  />
                </button>
                {openBorderSection === "borders" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-3">
                    <div className="space-y-2.5">
                      <span className="block text-[11px] font-medium text-muted-foreground">
                        {tr(lang, "Apply borders to")}
                      </span>
                      {borderTargets.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-xs text-foreground">
                            {tr(lang, item.label)}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.checked}
                            aria-label={tr(lang, item.label)}
                            onClick={item.toggle}
                            className={cn(
                              "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                              item.checked ? "bg-primary" : "bg-muted"
                            )}
                          >
                            <div
                              className={cn(
                                "h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                                item.checked ? "translate-x-3.5" : "translate-x-0"
                              )}
                            />
                          </button>
                        </div>
                      ))}
                    </div>

                    {(cardsOn || panelsOn || inputsOn || buttonsOn || badgesOn || tablesOn) && (
                      <>
                        <MinimalSlider
                          label={tr(lang, "Border width")}
                          value={String(config.borderWidthPx)}
                          options={[
                            { value: "0", label: tr(lang, "0px · None") },
                            { value: "0.5", label: tr(lang, "0.5px · Ultra-thin") },
                            { value: "1", label: tr(lang, "1px · Hairline") },
                            { value: "1.5", label: tr(lang, "1.5px · Medium") },
                            { value: "2", label: tr(lang, "2px · Bold") },
                          ]}
                          onChange={(v) => updateConfig({ borderWidthPx: Number(v) })}
                        />
                        <MinimalSlider
                          label={tr(lang, "Border contrast")}
                          value={config.borderContrast ?? "balanced"}
                          options={[
                            { value: "hairline", label: tr(lang, "Hairline · ~5%") },
                            { value: "balanced", label: tr(lang, "Balanced · Default") },
                            { value: "high", label: tr(lang, "High · Crisp") },
                          ]}
                          onChange={(v) =>
                            updateConfig({
                              borderContrast: v as BorderContrast,
                              presetId: "custom",
                            })
                          }
                        />
                      </>
                    )}

                    <MinimalDropdown
                      label={tr(lang, "Input style")}
                      value={config.inputVariant ?? "outline-box"}
                      options={[
                        { value: "outline-box", label: tr(lang, "Box · Full outline") },
                        { value: "filled-underline", label: tr(lang, "Underline · Carbon / M3") },
                        { value: "bevel", label: tr(lang, "Bevel · Retro 3D") },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          inputVariant: v as InputVariant,
                          presetId: "custom",
                        })
                      }
                    />
                  </div>
                )}
              </div>

              {/* Corner Radius Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenBorderSection((prev) =>
                      prev === "radius" ? null : "radius"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Corner Radius")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openBorderSection === "radius" && "rotate-180"
                    )}
                  />
                </button>
                {openBorderSection === "radius" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    <MinimalSlider
                      label={tr(lang, "Input & control radius")}
                      value={String(config.controlRadiusPx)}
                      options={[
                        { value: "0", label: tr(lang, "0px · Sharp") },
                        { value: "2", label: tr(lang, "2px · Micro") },
                        { value: "4", label: tr(lang, "4px · Subtle") },
                        { value: "6", label: tr(lang, "6px · Compact") },
                        { value: "8", label: tr(lang, "8px · Default") },
                        { value: "10", label: tr(lang, "10px · Medium") },
                        { value: "12", label: tr(lang, "12px · Soft") },
                        { value: "16", label: tr(lang, "16px · Rounded") },
                        { value: "9999", label: tr(lang, "9999px · Pill") },
                      ]}
                      onChange={(v) => updateConfig({ controlRadiusPx: Number(v) })}
                    />

                    <MinimalSlider
                      label={tr(lang, "Button radius")}
                      value={
                        config.buttonRadiusPx === undefined
                          ? "linked"
                          : String(config.buttonRadiusPx)
                      }
                      options={[
                        {
                          value: "linked",
                          label: trFormat(lang, "Linked ({val})", {
                            val:
                              config.controlRadiusPx === 9999
                                ? tr(lang, "Pill")
                                : `${config.controlRadiusPx}px`,
                          }),
                        },
                        { value: "0", label: tr(lang, "0px · Sharp") },
                        { value: "4", label: tr(lang, "4px · Subtle") },
                        { value: "6", label: tr(lang, "6px · Compact") },
                        { value: "8", label: tr(lang, "8px · Default") },
                        { value: "10", label: tr(lang, "10px · Medium") },
                        { value: "12", label: tr(lang, "12px · Soft") },
                        { value: "16", label: tr(lang, "16px · Rounded") },
                        { value: "9999", label: tr(lang, "9999px · Pill") },
                      ]}
                      onChange={(v) =>
                        updateConfig({
                          buttonRadiusPx: v === "linked" ? undefined : Number(v),
                          presetId: "custom",
                        })
                      }
                    />

                    <MinimalSlider
                      label={tr(lang, "Card & modal radius")}
                      value={String(config.cardRadiusPx)}
                      options={[
                        { value: "0", label: tr(lang, "0px · Sharp") },
                        { value: "6", label: tr(lang, "6px · Compact") },
                        { value: "8", label: tr(lang, "8px · Subtle") },
                        { value: "12", label: tr(lang, "12px · Tile") },
                        { value: "16", label: tr(lang, "16px · Default") },
                        { value: "20", label: tr(lang, "20px · Large") },
                        { value: "24", label: tr(lang, "24px · Editorial") },
                      ]}
                      onChange={(v) => updateConfig({ cardRadiusPx: Number(v) })}
                    />
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {/* 5. SHADOWS */}
          {activeTab === "shadows" && (
            <>
              <MinimalDropdown
                label={tr(lang, "Elevation")}
                value={config.hasShadow ? "yes" : "no"}
                options={[
                  { value: "no", label: tr(lang, "Off · Flat (0dp)") },
                  { value: "yes", label: tr(lang, "On · Multi-level hierarchy") },
                ]}
                onChange={(v) => updateConfig({ hasShadow: v === "yes" })}
              />

              {config.hasShadow && (
                <>
                  <MinimalSlider
                    label={tr(lang, "Intensity")}
                    value={config.shadowStrength}
                    options={[
                      { value: "soft", label: tr(lang, "Subtle · Low contrast") },
                      { value: "normal", label: tr(lang, "Balanced · Default") },
                      { value: "medium", label: tr(lang, "Pronounced · Medium") },
                      { value: "strong", label: tr(lang, "High Contrast · Deep") },
                    ]}
                    onChange={(v) =>
                      updateConfig({
                        hasShadow: true,
                        shadowStrength: v as ShadowStrength,
                      })
                    }
                  />

                  <MinimalDropdown
                    label={tr(lang, "Elevation profile")}
                    value={config.shadowSize}
                    options={[
                      { value: "xs", label: tr(lang, "Tight · Crisp SaaS") },
                      { value: "sm", label: tr(lang, "Balanced · Ambient dual") },
                      { value: "md", label: tr(lang, "Layered · Soft floating") },
                      { value: "lg", label: tr(lang, "Deep · High altitude") },
                      { value: "xl", label: tr(lang, "Spatial · Maximum spread") },
                      { value: "inset", label: tr(lang, "Tactile · Bevel & inset") },
                      { value: "hard", label: tr(lang, "Brutalist · Hard offset") },
                    ]}
                    onChange={(v) =>
                      updateConfig({
                        hasShadow: true,
                        shadowSize: v as ShadowSize,
                      })
                    }
                  />

                  <details className="group pt-1">
                    <summary className="flex items-center justify-between text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer list-none select-none py-1">
                      <span>{tr(lang, "Apply shadows to")}</span>
                      <LiveIcon
                        name="chevron-down"
                        size={13}
                        scaleWithSystem={false}
                        className="transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <div className="space-y-2.5 pt-2 pb-1">
                      {[
                        {
                          label: "Cards & panels",
                          checked: config.shadowCards !== false,
                          toggle: () =>
                            updateConfig({
                              shadowCards: !(config.shadowCards !== false),
                              presetId: "custom",
                            }),
                        },
                        {
                          label: "Buttons",
                          checked: config.shadowControls !== false,
                          toggle: () =>
                            updateConfig({
                              shadowControls: !(config.shadowControls !== false),
                              presetId: "custom",
                            }),
                        },
                        {
                          label: "Inputs & selects",
                          checked: config.shadowInputs !== false,
                          toggle: () =>
                            updateConfig({
                              shadowInputs: !(config.shadowInputs !== false),
                              presetId: "custom",
                            }),
                        },
                        {
                          label: "Popovers & modals",
                          checked: config.shadowPopovers !== false,
                          toggle: () =>
                            updateConfig({
                              shadowPopovers: !(config.shadowPopovers !== false),
                              presetId: "custom",
                            }),
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-xs text-foreground">
                            {tr(lang, item.label)}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.checked}
                            aria-label={tr(lang, item.label)}
                            onClick={item.toggle}
                            className={cn(
                              "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                              item.checked ? "bg-primary" : "bg-muted"
                            )}
                          >
                            <div
                              className={cn(
                                "h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                                item.checked ? "translate-x-3.5" : "translate-x-0"
                              )}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </details>

                  <div className="pt-2 space-y-2">
                    <span className="block text-[11px] font-medium text-muted-foreground">
                      {tr(lang, "Hierarchy preview")}
                    </span>
                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-box bg-background/60">
                      {[
                        { label: "L1 · Input", cls: "shadow-input" },
                        { label: "L2 · Control", cls: "shadow-control" },
                        { label: "L3 · Card", cls: "shadow-card" },
                        { label: "L4 · Raised", cls: "shadow-raised" },
                        { label: "L5 · Popover", cls: "shadow-elevated" },
                        { label: "L6 · Modal", cls: "shadow-modal" },
                      ].map((tier) => (
                        <div
                          key={tier.label}
                          style={{ borderWidth: "var(--border-width)" }}
                          className={cn(
                            "h-9 rounded-item bg-card border-solid border-foreground/15 flex items-center justify-center font-mono text-[10px] text-foreground transition-shadow",
                            tier.cls
                          )}
                        >
                          {tr(lang, tier.label)}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* 6. EFFECTS (GLASS & BUTTON FINISH) */}
          {activeTab === "effects" && (
            <div className="divide-y divide-foreground/[0.08] dark:divide-white/[0.08]">
              {/* Material & Glass Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenEffectSection((prev) =>
                      prev === "surface" ? null : "surface"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Material & Glass")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openEffectSection === "surface" && "rotate-180"
                    )}
                  />
                </button>
                {openEffectSection === "surface" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    {(() => {
                        const blurs = [
                          { value: 0 as const, label: "0px · Off (Matte)" },
                          { value: 8 as const, label: "8px · Soft" },
                          { value: 14 as const, label: "14px · Balanced" },
                          { value: 22 as const, label: "22px · Deep" },
                          { value: 32 as const, label: "32px · Ultra" },
                        ];
                        const idx =
                          config.materialMode === "matte"
                            ? 0
                            : Math.max(1, blurs.findIndex((b) => b.value === config.glassBlurPx));
                        return (
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-muted-foreground">{tr(lang, "Backdrop blur")}</span>
                              <span className="font-mono text-foreground">{tr(lang, blurs[idx]?.label ?? `${config.glassBlurPx}px`)}</span>
                            </div>
                            <RangeSlider
                              min={0}
                              max={blurs.length - 1}
                              step={1}
                              value={idx}
                              ariaLabel={tr(lang, "Glass blur")}
                              onChange={(v) => {
                                const next = blurs[v];
                                if (!next) return;
                                if (next.value === 0) {
                                  updateConfig({ materialMode: "matte" });
                                } else {
                                  updateConfig({
                                    materialMode: config.specularRim === "crisp" ? "liquid" : "glass",
                                    glassBlurPx: next.value,
                                  });
                                }
                              }}
                            />
                          </div>
                        );
                      })()}

                    {config.materialMode !== "matte" && (() => {
                      const opacities: { value: GlassOpacity; label: string }[] = [
                        { value: "dense", label: "Dense" },
                        { value: "balanced", label: "Balanced" },
                        { value: "sheer", label: "Sheer · Crystal" },
                      ];
                      const idx = Math.max(0, opacities.findIndex((o) => o.value === config.glassOpacity));
                      return (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-muted-foreground">{tr(lang, "Translucency")}</span>
                            <span className="font-mono text-foreground">{tr(lang, opacities[idx]?.label ?? config.glassOpacity)}</span>
                          </div>
                          <RangeSlider
                            min={0}
                            max={opacities.length - 1}
                            step={1}
                            value={idx}
                            ariaLabel={tr(lang, "Glass opacity")}
                            onChange={(v) => {
                              const next = opacities[v];
                              if (next) updateConfig({ glassOpacity: next.value });
                            }}
                          />
                        </div>
                      );
                    })()}

                    {config.materialMode !== "matte" && (
                      <>
                        {(() => {
                          const rims: { value: SpecularRim; label: string }[] = [
                            { value: "off", label: "Off" },
                            { value: "subtle", label: "Subtle" },
                            { value: "crisp", label: "Crisp · 3D" },
                          ];
                          const idx = Math.max(0, rims.findIndex((r) => r.value === config.specularRim));
                          return (
                            <div className="space-y-1.5 pt-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-muted-foreground">{tr(lang, "Specular rim")}</span>
                                <span className="font-mono text-foreground">{tr(lang, rims[idx]?.label ?? config.specularRim)}</span>
                              </div>
                              <RangeSlider
                                min={0}
                                max={rims.length - 1}
                                step={1}
                                value={idx}
                                ariaLabel={tr(lang, "Specular rim")}
                                onChange={(v) => {
                                  const next = rims[v];
                                  if (next) {
                                    updateConfig({
                                      specularRim: next.value,
                                      materialMode: next.value === "crisp" ? "liquid" : "glass",
                                    });
                                  }
                                }}
                              />
                            </div>
                          );
                        })()}

                        <details className="group pt-1" open>
                          <summary className="flex items-center justify-between text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer list-none select-none py-1">
                            <span>{tr(lang, "Apply material to")}</span>
                            <LiveIcon
                              name="chevron-down"
                              size={13}
                              scaleWithSystem={false}
                              className="transition-transform group-open:rotate-180"
                            />
                          </summary>
                          <div className="space-y-2.5 pt-2 pb-1">
                            {[
                              {
                                label: "Cards & panels",
                                checked: config.materialCards !== false,
                                toggle: () =>
                                  updateConfig({
                                    materialCards: !(config.materialCards !== false),
                                    presetId: "custom",
                                  }),
                              },
                              {
                                label: "Buttons",
                                checked: config.materialButtons !== false,
                                toggle: () =>
                                  updateConfig({
                                    materialButtons: !(config.materialButtons !== false),
                                    presetId: "custom",
                                  }),
                              },
                              {
                                label: "Popovers & modals",
                                checked: config.materialPopovers !== false,
                                toggle: () =>
                                  updateConfig({
                                    materialPopovers: !(config.materialPopovers !== false),
                                    presetId: "custom",
                                  }),
                              },
                            ].map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center justify-between gap-2"
                              >
                                <span className="text-xs text-foreground">
                                  {tr(lang, item.label)}
                                </span>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={item.checked}
                                  aria-label={tr(lang, item.label)}
                                  onClick={item.toggle}
                                  className={cn(
                                    "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                                    item.checked ? "bg-primary" : "bg-muted"
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                                      item.checked
                                        ? "translate-x-3.5"
                                        : "translate-x-0"
                                    )}
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        </details>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Button Finish & Glow Accordion */}
              <div className="py-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenEffectSection((prev) =>
                      prev === "buttons" ? null : "buttons"
                    )
                  }
                  className="w-full py-2.5 px-1 flex items-center justify-between text-xs font-medium text-foreground hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <span>{tr(lang, "Button Finish & Glow")}</span>
                  <LiveIcon
                    name="chevron-down"
                    size={13}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150",
                      openEffectSection === "buttons" && "rotate-180"
                    )}
                  />
                </button>
                {openEffectSection === "buttons" && (
                  <div className="pb-3.5 pt-1 px-1 space-y-2.5">
                    <MinimalDropdown
                      label={tr(lang, "Button finish")}
                      value={config.buttonFillStyle}
                      options={[
                        { value: "solid", label: tr(lang, "Flat · Solid") },
                        { value: "glossy", label: tr(lang, "Glossy · Top Sheen") },
                        { value: "gradient-tonal", label: tr(lang, "Tonal Gradient · Depth") },
                        { value: "gradient-blend", label: tr(lang, "Chromatic Gradient · Blend") },
                        { value: "gradient-soft", label: tr(lang, "Soft Shimmer · Tint") },
                        { value: "glass", label: tr(lang, "Crystal · Translucent Glass") },
                      ]}
                      onChange={(v) =>
                        updateConfig({ buttonFillStyle: v as ButtonFillStyle })
                      }
                    />

                    <MinimalSlider
                      label={tr(lang, "Button glow")}
                      value={config.buttonGlow}
                      options={[
                        { value: "none", label: tr(lang, "Off") },
                        { value: "soft", label: tr(lang, "Soft · Chromatic Halo") },
                        { value: "vivid", label: tr(lang, "Vivid · AI Bloom") },
                      ]}
                      onChange={(v) =>
                        updateConfig({ buttonGlow: v as ButtonGlow })
                      }
                    />

                    {(config.buttonFillStyle === "gradient-tonal" ||
                      config.buttonFillStyle === "gradient-blend" ||
                      config.buttonFillStyle === "ai-aurora" ||
                      config.buttonFillStyle === "gradient-border" ||
                      config.buttonFillStyle === "gradient-soft") && (
                      <MinimalDropdown
                        label={tr(lang, "Gradient angle")}
                        value={config.gradientAngle}
                        options={[
                          { value: "135deg", label: tr(lang, "135deg · Diagonal") },
                          { value: "90deg", label: tr(lang, "90deg · Horizontal (L→R)") },
                          { value: "180deg", label: tr(lang, "180deg · Vertical") },
                          { value: "25deg", label: tr(lang, "25deg · Soft Tilt") },
                        ]}
                        onChange={(v) =>
                          updateConfig({ gradientAngle: v as GradientAngle })
                        }
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Live Optical Refraction & Button Finish Preview */}
              <div className="pt-2 space-y-1.5">
                <span className="block text-[11px] font-medium text-muted-foreground">
                  {tr(lang, "Material preview")}
                </span>
                <div className="relative rounded-box overflow-hidden p-3.5 bg-background ring-1 ring-inset ring-foreground/[0.06] dark:ring-white/[0.08]">
                  {config.ambientGlow !== "none" && (
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-0 overflow-hidden",
                        config.ambientGlow === "subtle" ? "opacity-55" : "opacity-100"
                      )}
                    >
                      <div className="absolute -top-6 -left-4 h-24 w-24 rounded-full bg-primary/45 blur-xl" />
                      <div className="absolute -bottom-6 -right-4 h-24 w-24 rounded-full bg-secondary/45 blur-xl" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-20 rounded-full bg-tertiary/35 blur-xl" />
                    </div>
                  )}

                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="ds-surface relative z-10 rounded-card bg-card border-solid border-foreground/15 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">
                        {config.materialMode === "liquid"
                          ? tr(lang, "Liquid Crystal")
                          : config.materialMode === "glass"
                          ? tr(lang, "Frosted Glass")
                          : tr(lang, "Matte Surface")}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {config.materialMode === "matte"
                          ? "0px"
                          : `${config.glassBlurPx}px`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button size="xs" variant="default" className="flex-1">
                        {tr(lang, "Primary")}
                      </Button>
                      {config.colorCount >= 2 && (
                        <Button size="xs" variant="secondary" className="flex-1">
                          {tr(lang, "Secondary")}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. ICONS */}
          {activeTab === "icons" && (
            <>
              <MinimalDropdown
                label={tr(lang, "Library (12)")}
                value={config.iconLibrary}
                searchable
                searchPlaceholder={tr(lang, "Search icon library...")}
                options={[
                  { value: "phosphor", label: "Phosphor Icons", meta: "Multi-weight" },
                  { value: "lucide", label: "Lucide Icons", meta: "Rounded" },
                  { value: "heroicons", label: "Heroicons", meta: "Outline & Solid" },
                  { value: "radix", label: "Radix Icons", meta: "15px Crisp" },
                  { value: "material", label: "Material Icons", meta: "Outlined & Filled" },
                  { value: "carbon", label: "Carbon Icons", meta: "Square 0px" },
                  { value: "remix", label: "Remix Icon", meta: "Line & Fill" },
                  { value: "tabler", label: "Tabler Icons", meta: "Technical" },
                  { value: "iconoir", label: "Iconoir", meta: "Artistic" },
                  { value: "ionicons", label: "Ionicons", meta: "Clean UI" },
                  { value: "octicons", label: "Octicons", meta: "Compact" },
                  { value: "bootstrap", label: "Bootstrap Icons", meta: "Web UI" },
                ]}
                onChange={(v) =>
                  updateConfig({ iconLibrary: v as IconLibraryChoice })
                }
              />

              {config.iconLibrary === "phosphor" && (
                <MinimalDropdown
                  label={tr(lang, "Weight")}
                  value={config.phosphorWeight}
                  options={[
                    { value: "thin", label: tr(lang, "Thin") },
                    { value: "light", label: tr(lang, "Light") },
                    { value: "regular", label: tr(lang, "Regular") },
                    { value: "bold", label: tr(lang, "Bold") },
                    { value: "fill", label: tr(lang, "Fill") },
                    { value: "duotone", label: tr(lang, "Duotone") },
                  ]}
                  onChange={(v) =>
                    updateConfig({
                      phosphorWeight: v as typeof config.phosphorWeight,
                    })
                  }
                />
              )}

              {(config.iconLibrary === "heroicons" ||
                config.iconLibrary === "material" ||
                config.iconLibrary === "remix" ||
                config.iconLibrary === "ionicons" ||
                config.iconLibrary === "bootstrap") && (
                <MinimalDropdown
                  label={tr(lang, "Style")}
                  value={config.iconStyle}
                  options={[
                    { value: "outline", label: tr(lang, "Outline / Line") },
                    { value: "solid", label: tr(lang, "Solid / Filled") },
                  ]}
                  onChange={(v) =>
                    updateConfig({ iconStyle: v as IconVariantStyle })
                  }
                />
              )}

              {(config.iconLibrary === "lucide" ||
                config.iconLibrary === "tabler" ||
                config.iconLibrary === "iconoir" ||
                (config.iconLibrary === "heroicons" &&
                  config.iconStyle === "outline")) && (
                <MinimalSlider
                  label={tr(lang, "Stroke width")}
                  value={String(config.iconStrokeWidth)}
                  options={[
                    { value: "1.25", label: tr(lang, "1.25px · Thin") },
                    { value: "1.5", label: tr(lang, "1.5px · Light") },
                    { value: "1.75", label: tr(lang, "1.75px · Balanced") },
                    { value: "2", label: tr(lang, "2px · Regular") },
                    { value: "2.25", label: tr(lang, "2.25px · Medium") },
                    { value: "2.5", label: tr(lang, "2.5px · Bold") },
                  ]}
                  onChange={(v) =>
                    updateConfig({ iconStrokeWidth: Number(v) })
                  }
                />
              )}

              <MinimalSlider
                label={tr(lang, "Size")}
                value={String(config.iconSizePx)}
                options={[
                  { value: "14", label: tr(lang, "14px · Compact") },
                  { value: "16", label: tr(lang, "16px · Default") },
                  { value: "18", label: tr(lang, "18px · Medium") },
                  { value: "20", label: tr(lang, "20px · Large") },
                  { value: "24", label: tr(lang, "24px · XL") },
                ]}
                onChange={(v) => updateConfig({ iconSizePx: Number(v) })}
              />

              <MinimalDropdown
                label={tr(lang, "Container")}
                value={config.iconContainerStyle}
                options={[
                  { value: "none", label: tr(lang, "None") },
                  { value: "soft", label: tr(lang, "Soft (Muted)") },
                  { value: "tonal", label: tr(lang, "Tonal (Primary)") },
                  { value: "circle", label: tr(lang, "Circle") },
                  { value: "outline", label: tr(lang, "Outline") },
                ]}
                onChange={(v) =>
                  updateConfig({
                    iconContainerStyle: v as IconContainerStyle,
                  })
                }
              />

              <MinimalDropdown
                label={tr(lang, "Category")}
                value={config.iconCategory}
                options={ICON_CATEGORIES.map((c) => ({
                  value: c.id,
                  label: tr(lang, c.label),
                }))}
                onChange={(v) =>
                  updateConfig({ iconCategory: v as IconCategoryKey })
                }
              />

              <div className="grid grid-cols-6 gap-1.5 pt-2">
                {filteredPreviewIcons.map((ic) => (
                  <div
                    key={ic.id}
                    title={ic.label}
                    className={cn(
                      "h-9 rounded-item flex items-center justify-center text-foreground",
                      config.iconContainerStyle === "none" && "bg-background/80"
                    )}
                  >
                    <LiveIcon name={ic.id} withContainer />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* 7. EXPORT */}
          {activeTab === "export" && !exportArtifact && (
            <div className="py-8 text-center text-xs font-mono text-muted-foreground">
              Loading export tools...
            </div>
          )}
          {activeTab === "export" && exportArtifact && (
            <>
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-muted-foreground">
                  {tr(lang, "System name")}
                </label>
                <input
                  type="text"
                  value={config.systemName}
                  onChange={(e) =>
                    updateConfig({ systemName: e.target.value || "Des" })
                  }
                  placeholder="Des"
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 shadow-input text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <MinimalDropdown
                label={tr(lang, "Use case")}
                value={exportUseCase}
                options={[
                  { value: "code-agent", label: tr(lang, "Codex / Cursor / Agent") },
                  { value: "chat-ai", label: tr(lang, "Claude / ChatGPT (No-code)") },
                  { value: "developer", label: tr(lang, "Developer (HTML + CSS)") },
                  { value: "designer", label: tr(lang, "Designer (Styleguide / Figma)") },
                  { value: "custom", label: tr(lang, "Custom") },
                ]}
                onChange={(v) => {
                  const next = v as ExportUseCase;
                  setExportUseCase(next);
                  if (next === "code-agent") {
                    if (
                      exportFormat !== "md" &&
                      exportFormat !== "cursor" &&
                      exportFormat !== "claude" &&
                      exportFormat !== "agents"
                    ) {
                      setExportFormat("md");
                    }
                    setExportScope("full");
                    setIncludedComponentIds(CORE_COMPONENT_IDS);
                    setExportDelivery("download");
                  } else if (next === "chat-ai") {
                    setExportFormat("prompt");
                    setExportScope("full");
                    setIncludedComponentIds(CORE_COMPONENT_IDS);
                    setExportDelivery("copy");
                  } else if (next === "developer") {
                    setExportFormat("html");
                    setExportScope("full");
                    setIncludedComponentIds(ALL_CATALOG_ITEMS.map((c) => c.id));
                    setExportDelivery("download");
                  } else if (next === "designer") {
                    setExportFormat("figma");
                    setExportScope("full");
                    setIncludedComponentIds(ALL_CATALOG_ITEMS.map((c) => c.id));
                    setExportDelivery("download");
                  }
                }}
              />

              {exportUseCase === "code-agent" && (
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-muted-foreground">
                    Agent rule target
                  </label>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-control bg-muted/70">
                    {(
                      [
                        { value: "md", label: "DESIGN", title: "DESIGN.md" },
                        { value: "cursor", label: "Cursor", title: ".cursor/rules/design-system.mdc" },
                        { value: "claude", label: "Claude", title: "CLAUDE.md" },
                        { value: "agents", label: "Codex", title: "AGENTS.md" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        title={opt.title}
                        onClick={() => setExportFormat(opt.value)}
                        className={cn(
                          "h-7 px-1 rounded-sm text-[11px] font-medium transition-colors cursor-pointer truncate",
                          exportFormat === opt.value
                            ? "bg-background text-foreground shadow-control"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <MinimalDropdown
                label={tr(lang, "Format")}
                value={exportFormat}
                options={[
                  { value: "md", label: tr(lang, "DESIGN.md (Agents)"), meta: ".md" },
                  { value: "cursor", label: "IDE Rule", meta: ".mdc" },
                  { value: "claude", label: "Agent Instructions", meta: "CLAUDE.md" },
                  { value: "agents", label: "Project Agents", meta: "AGENTS.md" },
                  { value: "prompt", label: tr(lang, "Chat AI Prompt"), meta: ".txt" },
                  { value: "html", label: tr(lang, "HTML Design System"), meta: ".html" },
                  { value: "css", label: tr(lang, "CSS Variables"), meta: ".css" },
                  { value: "json", label: tr(lang, "JSON Tokens"), meta: ".json" },
                  { value: "figma", label: tr(lang, "Figma (Tokens JSON)"), meta: ".json" },
                  { value: "uid", label: tr(lang, "Des Preset (.uid)"), meta: ".uid" },
                ]}
                onChange={(v) => {
                  const nextFmt = v as ExportFormat;
                  setExportFormat(nextFmt);
                  if (
                    nextFmt === "md" ||
                    nextFmt === "cursor" ||
                    nextFmt === "claude" ||
                    nextFmt === "agents"
                  ) {
                    setExportUseCase("code-agent");
                  } else {
                    setExportUseCase("custom");
                  }
                }}
              />
              <p className="text-[11px] leading-snug text-muted-foreground -mt-1.5">
                {tr(
                  lang,
                  exportFormat === "md"
                    ? "Best for coding agents and IDEs. Pair with the Visual PNG below for exact visual fidelity."
                    : exportFormat === "prompt"
                    ? "Best for AI chat and no-code builders. Paste this prompt and attach the Visual PNG below."
                    : exportFormat === "html"
                    ? "Self-contained interactive styleguide ready to open in any browser or share with your team."
                    : exportFormat === "css"
                    ? "Drop directly into your global stylesheet (:root + .dark) for Tailwind or vanilla CSS."
                    : exportFormat === "figma"
                    ? "W3C-compatible tokens JSON for design token pipelines and variable importers."
                    : exportFormat === "uid"
                    ? "Portable Des snapshot to reload or share this exact preset anytime."
                    : "Structured JSON tokens for custom build pipelines and scripts."
                )}
              </p>

              <div ref={includeRef} className={cn("space-y-1 relative", includeOpen ? "z-50" : "z-auto")}>
                <label className="block text-[11px] font-medium text-muted-foreground">
                  {tr(lang, "Include")}
                </label>
                <div
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="w-full h-9 pl-3 pr-1 rounded-control border-solid border-foreground/15 shadow-input flex items-center justify-between gap-2 transition-colors focus-within:border-primary"
                >
                  <button
                    type="button"
                    onClick={() => setIncludeOpen((o) => !o)}
                    className="flex-1 min-w-0 text-left text-xs font-medium text-foreground truncate cursor-pointer"
                  >
                    {exportFormat === "cursor" ||
                    exportFormat === "claude" ||
                    exportFormat === "agents"
                      ? "Compact rules + Tailwind v4"
                      : exportFormat === "css"
                      ? exportScope === "compact"
                        ? tr(lang, "Active tokens only")
                        : tr(lang, "Full 50–950 scales")
                      : exportScope === "tokens"
                      ? tr(lang, "Foundations & tokens")
                      : exportScope === "compact"
                      ? tr(lang, "Compact spec")
                      : trFormat(lang, "Full ({selected}/{total} comp.)", {
                          selected: includedComponentIds.length,
                          total: ALL_CATALOG_ITEMS.length,
                        })}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={tr(lang, "Configure included content")}
                    aria-expanded={includeOpen}
                    onClick={() => setIncludeOpen((o) => !o)}
                  >
                    <LiveIcon name="settings" size={14} scaleWithSystem={false} />
                  </Button>
                </div>

                {includeOpen && (() => {
                  const allCount = ALL_CATALOG_ITEMS.length;
                  const presetKey =
                    exportScope === "tokens"
                      ? "tokens"
                      : exportScope === "compact"
                      ? "compact"
                      : includedComponentIds.length === allCount
                      ? "all"
                      : includedComponentIds.length === CORE_COMPONENT_IDS.length &&
                        CORE_COMPONENT_IDS.every((id) =>
                          includedComponentIds.includes(id)
                        )
                      ? "core"
                      : includedComponentIds.length ===
                          FORMS_DATA_COMPONENT_IDS.length &&
                        FORMS_DATA_COMPONENT_IDS.every((id) =>
                          includedComponentIds.includes(id)
                        )
                      ? "forms"
                      : includedComponentIds.length ===
                          NAV_OVERLAY_COMPONENT_IDS.length &&
                        NAV_OVERLAY_COMPONENT_IDS.every((id) =>
                          includedComponentIds.includes(id)
                        )
                      ? "nav"
                      : includedComponentIds.length === 0
                      ? "none"
                      : "custom";

                  return (
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="absolute left-0 right-0 top-[58px] z-50 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground shadow-elevated p-3 space-y-3"
                  >
                    <MinimalDropdown
                      label={tr(lang, "Preset")}
                      value={presetKey}
                      options={
                        exportFormat === "css"
                          ? [
                              { value: "all", label: tr(lang, "Full 50–950 scales") },
                              { value: "compact", label: tr(lang, "Active tokens only") },
                            ]
                          : [
                              { value: "all", label: trFormat(lang, "All components ({count})", { count: allCount }) },
                              { value: "core", label: tr(lang, "Core essentials (8)") },
                              { value: "forms", label: tr(lang, "Forms & Data (13)") },
                              { value: "nav", label: tr(lang, "Navigation & Overlays (12)") },
                              { value: "tokens", label: tr(lang, "Foundations & Tokens only") },
                              { value: "compact", label: tr(lang, "Compact spec") },
                              { value: "none", label: tr(lang, "No components (0)") },
                              ...(presetKey === "custom"
                                ? [{ value: "custom", label: trFormat(lang, "Custom ({count})", { count: includedComponentIds.length }) }]
                                : []),
                            ]
                      }
                      onChange={(val) => {
                        setExportUseCase("custom");
                        if (val === "tokens") {
                          setExportScope("tokens");
                        } else if (val === "compact") {
                          setExportScope("compact");
                        } else {
                          setExportScope("full");
                          if (val === "all") {
                            setIncludedComponentIds(ALL_CATALOG_ITEMS.map((c) => c.id));
                          } else if (val === "core") {
                            setIncludedComponentIds(CORE_COMPONENT_IDS);
                          } else if (val === "forms") {
                            setIncludedComponentIds(FORMS_DATA_COMPONENT_IDS);
                          } else if (val === "nav") {
                            setIncludedComponentIds(NAV_OVERLAY_COMPONENT_IDS);
                          } else if (val === "none") {
                            setIncludedComponentIds([]);
                          }
                        }
                      }}
                    />

                    {exportScope === "full" &&
                      exportFormat !== "css" &&
                      exportFormat !== "figma" &&
                      exportFormat !== "uid" &&
                      exportFormat !== "cursor" &&
                      exportFormat !== "claude" &&
                      exportFormat !== "agents" && (
                        <div className="space-y-2 border-t border-border/60 pt-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {trFormat(lang, "Components ({selected}/{total})", {
                                selected: includedComponentIds.length,
                                total: allCount,
                              })}
                            </span>
                          </div>

                          <input
                            type="search"
                            value={includeQuery}
                            onChange={(e) => setIncludeQuery(e.target.value)}
                            placeholder={tr(lang, "Filter components...")}
                            style={{
                              borderWidth: "var(--control-border-width)",
                              backgroundColor: "var(--input-bg)",
                            }}
                            className="w-full h-7 px-2.5 rounded-control border-solid border-foreground/15 text-[11px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                          />

                          <div className="max-h-44 overflow-y-auto space-y-0.5 pr-1">
                            {ALL_CATALOG_ITEMS.filter((c) => {
                              const q = normalizeSearchText(includeQuery);
                              if (!q) return true;
                              return (
                                normalizeSearchText(c.name).includes(q) ||
                                normalizeSearchText(c.id).includes(q) ||
                                normalizeSearchText(c.atomic).includes(q) ||
                                normalizeSearchText(tr("es", c.name)).includes(q) ||
                                normalizeSearchText(tr("es", c.atomic)).includes(q)
                              );
                            }).map((comp) => {
                              const checked = includedComponentIds.includes(comp.id);
                              return (
                                <button
                                  key={comp.id}
                                  type="button"
                                  onClick={() =>
                                    setIncludedComponentIds((prev) =>
                                      prev.includes(comp.id)
                                        ? prev.filter((id) => id !== comp.id)
                                        : [...prev, comp.id]
                                    )
                                  }
                                  className="w-full px-2 py-1 rounded-control flex items-center justify-between gap-2 text-left text-[11px] hover:bg-muted/70 transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={cn(
                                        "h-3.5 w-3.5 rounded-sm shrink-0 flex items-center justify-center border transition-colors",
                                        checked
                                          ? "bg-primary border-primary text-primary-foreground"
                                          : "border-foreground/25 bg-transparent"
                                      )}
                                    >
                                      {checked && (
                                        <LiveIcon
                                          name="check"
                                          size={10}
                                          scaleWithSystem={false}
                                        />
                                      )}
                                    </span>
                                    <span className="truncate text-foreground">
                                      {tr(lang, comp.name)}
                                    </span>
                                  </span>
                                  <span className="font-mono text-[9px] text-muted-foreground shrink-0">
                                    {tr(lang, comp.atomic)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </div>
                  );
                })()}
              </div>

              <MinimalDropdown
                label={tr(lang, "Method")}
                value={exportDelivery}
                options={[
                  { value: "copy", label: tr(lang, "Copy to clipboard") },
                  { value: "download", label: tr(lang, "Download file") },
                  { value: "preview", label: tr(lang, "Preview code") },
                  { value: "share", label: tr(lang, "Share link (URL)") },
                ]}
                onChange={(v) => setExportDelivery(v as ExportDelivery)}
              />

              <div className="rounded-box bg-background/80 px-3 py-2.5 flex items-center justify-between text-[11px]">
                <span className="font-mono font-medium text-foreground truncate">
                  {exportArtifact.filename}
                </span>
                <span className="font-mono text-muted-foreground shrink-0 ml-2">
                  {trFormat(lang, "{lines} lines · {kb} KB", {
                    lines: exportArtifact.content.split("\n").length,
                    kb: (new Blob([exportArtifact.content]).size / 1024).toFixed(1),
                  })}
                </span>
              </div>

              <div className="pt-1 space-y-2">
                <Button
                  size="sm"
                  variant="default"
                  className="w-full"
                  onClick={handleRunExport}
                >
                  <LiveIcon
                    name={
                      exportDone
                        ? "check"
                        : exportDelivery === "copy"
                        ? "copy"
                        : exportDelivery === "share"
                        ? "link"
                        : exportDelivery === "preview"
                        ? "eye"
                        : "download"
                    }
                    size={14}
                    scaleWithSystem={false}
                  />
                  <span>
                    {exportDone
                      ? exportDelivery === "copy" || exportDelivery === "share"
                        ? tr(lang, "Copied")
                        : tr(lang, "Downloaded")
                      : exportDelivery === "copy"
                      ? trFormat(lang, "Copy {label}", { label: exportArtifact.formatLabel })
                      : exportDelivery === "share"
                      ? tr(lang, "Copy shareable link")
                      : exportDelivery === "preview"
                      ? trFormat(lang, "Preview {label}", { label: exportArtifact.formatLabel })
                      : trFormat(lang, "Download {label}", { label: exportArtifact.formatLabel })}
                  </span>
                </Button>

                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={async () => {
                      try {
                        const { blob, filename } = await renderVisualSpecPng(config, scales);
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = filename;
                        a.click();
                        URL.revokeObjectURL(url);
                        toast.success(trFormat(lang, "Downloaded {filename}", { filename }));
                      } catch {
                        toast.error(tr(lang, "Could not generate Visual PNG"));
                      }
                    }}
                  >
                    <LiveIcon name="image" size={12} scaleWithSystem={false} />
                    <span>{tr(lang, "Visual PNG (L+D)")}</span>
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={async () => {
                      try {
                        const { blob, filename } = await renderVisualSpecPng(config, scales);
                        if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
                          await navigator.clipboard.write([
                            new ClipboardItem({ "image/png": blob }),
                          ]);
                          toast.success(tr(lang, "Visual PNG copied to clipboard"));
                        } else {
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = filename;
                          a.click();
                          URL.revokeObjectURL(url);
                          toast.info(tr(lang, "Clipboard image unsupported here — downloaded PNG instead"));
                        }
                      } catch {
                        toast.error(tr(lang, "Could not copy image (try Download Visual PNG)"));
                      }
                    }}
                  >
                    <LiveIcon name="copy" size={12} scaleWithSystem={false} />
                    <span>{tr(lang, "Copy PNG")}</span>
                  </Button>
                </div>

                {exportDelivery !== "preview" && onOpenPreviewModal && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPreviewModal(
                        exportFormat,
                        exportScope,
                        includedComponentIds
                      )
                    }
                    className="w-full py-1 text-[11px] text-muted-foreground hover:text-foreground flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <LiveIcon name="eye" size={12} scaleWithSystem={false} />
                    <span>{tr(lang, "Inspect generated code")}</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <aside
        data-sidebar-panel="right"
        className={cn(
          "w-[64px] h-full flex-col items-center justify-between py-4 px-1.5 bg-sidebar shrink-0 z-40",
          isOpen
            ? "flex fixed end-0 top-0 bottom-0 lg:relative lg:end-auto"
            : "hidden lg:flex"
        )}
        aria-label={tr(lang, "Settings")}
      >
        <div className="w-full flex flex-col items-center gap-1.5">
          {RIGHT_TABS.map((tab) => {
            const active = isOpen && activeTab === tab.id;
            const showDividerBefore =
              tab.id === "surfaces" || tab.id === "effects";
            const tabLabel = tr(lang, tab.label);
            return (
              <React.Fragment key={tab.id}>
                {showDividerBefore && (
                  <div className="w-7 h-px bg-border my-1" />
                )}
                <button
                  type="button"
                  onClick={() => handleIconClick(tab.id)}
                  className={cn(
                    "w-full py-2 px-1 rounded-item flex flex-col items-center justify-center gap-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                    active
                      ? config.colorCount >= 2
                        ? "bg-secondary-soft text-foreground font-medium"
                        : "bg-primary-soft text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/70"
                  )}
                  title={tabLabel}
                >
                  <LiveIcon name={tab.iconName} size={14} scaleWithSystem={false} />
                  <span className="text-[10px] leading-none tracking-tight truncate max-w-full">
                    {tabLabel}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <div className="w-full flex flex-col items-center gap-1 pt-2 border-t border-border/60">
          <button
            type="button"
            onClick={() => handleIconClick("export")}
            className={cn(
              "w-full py-2.5 px-1 rounded-item flex flex-col items-center justify-center gap-1 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer bg-primary text-primary-foreground shadow-control hover:bg-primary-hover font-medium",
              isOpen && activeTab === "export" && "ring-2 ring-ring ring-offset-1 ring-offset-sidebar"
            )}
            title={tr(lang, "Export")}
          >
            <LiveIcon name="download" size={14} scaleWithSystem={false} />
            <span className="text-[10px] leading-none tracking-tight truncate max-w-full">
              {tr(lang, "Export")}
            </span>
          </button>
        </div>
      </aside>

      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 ds-overlay flex items-center justify-center p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{ borderWidth: "var(--border-width)" }}
            className="w-full max-w-md rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-5 shadow-modal space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="ds-heading text-base font-semibold">
                  {tr(lang, "Import Design (CSS / DESIGN.md / JSON)")}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tr(lang, "Paste")} <code className="font-mono">globals.css</code> (Tailwind v3/v4, shadcn, Lovable, v0), <code className="font-mono">DESIGN.md</code>, {tr(lang, "or a")} <code className="font-mono">.uid</code> JSON.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setImportModalOpen(false)}
                aria-label={tr(lang, "Close")}
              >
                <LiveIcon name="x" size={14} scaleWithSystem={false} />
              </Button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-primary hover:underline cursor-pointer">
                <LiveIcon name="file" size={12} scaleWithSystem={false} />
                <span>{tr(lang, "Load .css / .md / .uid / .json")}</span>
                <input
                  type="file"
                  accept=".uid,.json,.css,.md,.txt,application/json,text/css,text/markdown"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setImportText(reader.result);
                        setImportError(null);
                      }
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setImportText("");
                  setImportError(null);
                }}
                className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {tr(lang, "Clear")}
              </button>
            </div>

            <textarea
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                if (importError) setImportError(null);
              }}
              placeholder=':root { --primary: 221 83% 53%; --radius: 0.5rem; }  or  DESIGN.md / JSON...'
              rows={7}
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className="w-full p-3 rounded-box border-solid border-foreground/15 font-mono text-[11px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary resize-y"
            />

            {(() => {
              const trimmed = importText.trim();
              if (!trimmed || trimmed.startsWith("{") || trimmed.startsWith("```json")) return null;
              const preview = parseCssOrDesignMd(trimmed);
              if (!preview.ok || !preview.summary) return null;
              return (
                <div className="rounded-control bg-muted/60 p-2.5 space-y-1 text-[11px]">
                  <div className="text-foreground font-medium">
                    {tr(lang, "Detected:")}{" "}
                    <span className="font-mono font-normal text-muted-foreground">
                      {preview.summary.detected.join(" · ")}
                    </span>
                  </div>
                  {preview.summary.autoFilled.length > 0 && (
                    <div className="text-muted-foreground">
                      {tr(lang, "Auto-completed:")}{" "}
                      <span className="font-mono">{preview.summary.autoFilled.join(", ")}</span>
                    </div>
                  )}
                  {preview.summary.ignoredCount > 0 && (
                    <div className="text-muted-foreground font-mono text-[10px]">
                      {trFormat(lang, "Ignored {count} external CSS vars safely", {
                        count: preview.summary.ignoredCount,
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {importError && (
              <p className="text-[11px] text-red-950 dark:text-red-200">
                {importError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setImportModalOpen(false)}
              >
                {tr(lang, "Cancel")}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!importText.trim()}
                onClick={() => {
                  const res = importPresetJson(importText);
                  if (!res.ok) {
                    setImportError(res.error ?? tr(lang, "Invalid JSON"));
                    return;
                  }
                  setImportModalOpen(false);
                  toast.success(
                    res.name
                      ? trFormat(lang, 'Applied preset "{name}"', { name: res.name })
                      : tr(lang, "Applied imported preset")
                  );
                  if (res.warnings && res.warnings.length > 0) {
                    toast.warning(
                      trFormat(lang, "Imported with auto-fixes: {warnings}", {
                        warnings: res.warnings.join(" · "),
                      }),
                      {
                        duration: 6000,
                      }
                    );
                  }
                }}
              >
                {tr(lang, "Apply Preset")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};
