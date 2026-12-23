import React from "react";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { resolveAccessiblePair, resolveModePrimary, type ShadeEntry, type ShadeStep } from "@/lib/colorEngine";
import { resolveExportSurfaces } from "@/lib/exporters";
import { cn, copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LiveIcon, UNIVERSAL_ICONS } from "./LiveIcon";
import { Badge, Input } from "./DSShared";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { RouteLink } from "@/lib/router";
import { tr, trFormat, type AppLanguage } from "@/lib/i18n";

function CompactScale({
  label,
  baseHex,
  entries,
  activeStep,
  lang,
}: {
  label: string;
  baseHex: string;
  entries: ShadeEntry[];
  activeStep?: ShadeStep;
  lang: AppLanguage;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">{label}</span>
          <span className="font-mono text-[10px] text-muted-foreground">
            Base {baseHex.toUpperCase()}
            {activeStep ? ` · ${tr(lang, "Step")} ${activeStep}` : ""}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">50 – 950</span>
      </div>
      <div className="grid grid-cols-11 gap-1.5">
        {entries.map((item) => {
          const isActive = activeStep === item.step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={async () => {
                await copyToClipboard(item.hex);
                toast.success(trFormat(lang, "Copied {name}", { name: item.hex }));
              }}
              title={`${item.step} · ${item.hex}`}
              className={cn(
                "group text-left rounded-lg overflow-hidden bg-muted transition-all hover:opacity-90 cursor-pointer",
                isActive && "ring-2 ring-foreground ring-offset-1 ring-offset-background"
              )}
            >
              <div
                className="h-11 w-full p-1.5 flex items-end justify-between"
                style={{ backgroundColor: item.hex }}
              >
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    item.isLight ? "text-neutral-900" : "text-white"
                  )}
                >
                  {item.step}
                </span>
                {isActive && (
                  <LiveIcon
                    name="check"
                    size={12}
                    scaleWithSystem={false}
                    className={cn(
                      item.isLight ? "text-neutral-900" : "text-white"
                    )}
                  />
                )}
              </div>
              <div className="px-1.5 py-1 font-mono text-[9px] text-muted-foreground truncate hidden sm:block">
                {item.hex}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface TypeScaleItem {
  token: string;
  role: string;
  rem: number;
  lineHeight: string;
  isHeading: boolean;
  sample: string;
}

const TAILWIND_TYPE_SCALE: TypeScaleItem[] = [
  { token: "text-5xl", role: "Display", rem: 3, lineHeight: "1.0", isHeading: true, sample: "Visual Clarity" },
  { token: "text-4xl", role: "H1 · Page Title", rem: 2.25, lineHeight: "1.11", isHeading: true, sample: "Design System Contract" },
  { token: "text-3xl", role: "H2 · Section", rem: 1.875, lineHeight: "1.2", isHeading: true, sample: "Foundations & Surfaces" },
  { token: "text-2xl", role: "H3 · Panel", rem: 1.5, lineHeight: "1.33", isHeading: true, sample: "Component Specifications" },
  { token: "text-xl", role: "H4 · Card Title", rem: 1.25, lineHeight: "1.4", isHeading: true, sample: "Interactive Controls" },
  { token: "text-lg", role: "Lead", rem: 1.125, lineHeight: "1.55", isHeading: false, sample: "Lead copy for AI-generated product interfaces." },
  { token: "text-base", role: "Body", rem: 1, lineHeight: "1.5", isHeading: false, sample: "Default body text with balanced contrast and legible rhythm across screens." },
  { token: "text-sm", role: "Small · UI", rem: 0.875, lineHeight: "1.43", isHeading: false, sample: "Secondary descriptions, form labels, table rows, and helper text." },
  { token: "text-xs", role: "Caption", rem: 0.75, lineHeight: "1.33", isHeading: false, sample: "Badges, metadata timestamps, keyboard shortcuts, and micro-labels." },
];

export const IntroView: React.FC = () => {
  const { config, scales, updateConfig } = useDesignSystem();
  const lang = config.language;

  const previewIcons =
    config.iconCategory === "all"
      ? UNIVERSAL_ICONS.slice(0, 12)
      : UNIVERSAL_ICONS.filter((i) => i.category === config.iconCategory);

  return (
    <div className="space-y-14">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="soft">{tr(lang, "Exclusively for Vibe Coding")}</Badge>
          <a
            href="https://carlosdamian.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
          >
            <span>{tr(lang, "By Carlos Damian · UX Designer")}</span>
            <LiveIcon name="arrow-up-right" size={11} scaleWithSystem={false} />
          </a>
        </div>

        <div className="space-y-2">
          <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
            {tr(lang, "Introduction")}
          </h1>
          {lang === "es" ? (
            <>
              <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                <strong>Des</strong> no es un framework tradicional solo para desarrolladores — está diseñado exclusivamente para <strong>vibe coding</strong>. Ajusta visualmente tus colores, tipografía, superficies, bordes, sombras y efectos, selecciona solo los componentes que necesita tu proyecto y exporta un{" "}
                <code className="font-mono text-xs text-foreground">DESIGN.md</code>{" "}
                o especificación de tokens lista para herramientas de IA sin saturar el prompt.
              </p>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                Construido para estilizar apps existentes o nuevas de forma segura: las especificaciones exportadas preservan tu diseño, barras laterales, anchos de contenedor y arquitectura mientras homologan tokens visuales, espaciado y detalles de UI.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                <strong>Des</strong> is not a traditional developer-only
                framework — it is designed exclusively for <strong>vibe coding</strong>.
                Dial in your colors, typography, surfaces, borders, shadows, and effects
                visually, select only the components your project needs, and export a
                clean <code className="font-mono text-xs text-foreground">DESIGN.md</code>{" "}
                or token spec ready for AI tools without prompt bloat.
              </p>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                Built to style existing or new apps safely: exported specs preserve your
                layout, sidebars, container widths, and architecture while homologating
                visual tokens, spacing, and UI details (such as dropdown chevron padding,
                hover states, and scrollbars).
              </p>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          {[
            { label: tr(lang, "Color"), value: `${config.colorCount} ${tr(lang, config.colorCount === 1 ? "Role" : "Roles")}`, to: "/styles/color", icon: "palette" },
            { label: tr(lang, "Typography"), value: config.displayFont, to: "/styles/typography", icon: "type" },
            { label: tr(lang, "Spacing & Radius"), value: `${config.density ?? "comfortable"} · ${config.controlRadiusPx === 9999 ? tr(lang, "Pill") : `${config.controlRadiusPx}px`}`, to: "/styles/spacing", icon: "box" },
            { label: tr(lang, "Elevation"), value: `${config.materialMode} · ${config.borderWidthPx}px`, to: "/styles/elevation", icon: "layers" },
          ].map((item) => (
            <RouteLink
              key={item.to}
              to={item.to}
              style={{ borderWidth: "var(--border-width)" }}
              className="ds-surface rounded-card border-solid border-foreground/15 bg-card p-3 hover:bg-accent/40 transition-colors space-y-1"
            >
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{item.label}</span>
                <LiveIcon name={item.icon} size={12} scaleWithSystem={false} />
              </div>
              <div className="text-xs font-semibold text-foreground truncate">{item.value}</div>
            </RouteLink>
          ))}
        </div>
      </header>

      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="ds-heading text-lg text-foreground">{tr(lang, "Colors")}</h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            {tr(lang, "Click any swatch to copy hex")}
          </span>
        </div>

        <div className="space-y-5">
          <CompactScale
            label={tr(lang, "Primary")}
            baseHex={config.primaryHex}
            entries={scales.primary}
            activeStep={config.primaryStepUsed}
            lang={lang}
          />
          {config.colorCount >= 2 && (
            <CompactScale
              label={tr(lang, "Secondary")}
              baseHex={config.secondaryHex}
              entries={scales.secondary}
              activeStep={config.secondaryStepUsed}
              lang={lang}
            />
          )}
          {config.colorCount === 3 && (
            <CompactScale
              label={tr(lang, "Tertiary")}
              baseHex={config.tertiaryHex}
              entries={scales.tertiary}
              activeStep={config.tertiaryStepUsed}
              lang={lang}
            />
          )}
          <CompactScale
            label={tr(lang, "Neutrals")}
            baseHex={config.neutralHex}
            entries={scales.neutral}
            lang={lang}
          />
        </div>
      </section>

      {(() => {
        const surfaces = resolveExportSurfaces(config, scales);
        const lightFg = scales.neutral[10]?.hsl ?? "0 0% 11%";
        const lightMutedFg = scales.neutral[6]?.hsl ?? "0 0% 42%";
        const darkFg = scales.neutral[0]?.hsl ?? "0 0% 96%";
        const darkMutedFg = scales.neutral[3]?.hsl ?? "0 0% 66%";
        const basePrimaryHex =
          scales.primary.find((e) => e.step === config.primaryStepUsed)?.hex ??
          config.primaryHex;
        const modes = [
          { id: "light" as const, label: "Light Mode (:root)", s: surfaces.light, fg: lightFg, mutedFg: lightMutedFg },
          { id: "dark" as const, label: "Dark Mode (.dark)", s: surfaces.dark, fg: darkFg, mutedFg: darkMutedFg },
        ];
        return (
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="ds-heading text-lg text-foreground">
                {tr(lang, "Dual Light + Dark Validation")}
              </h2>
              <span className="font-mono text-[11px] text-muted-foreground">
                {tr(lang, "Both :root and .dark blocks are included in DESIGN.md & CSS export")}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modes.map(({ id, label, s, fg, mutedFg }) => {
                const darkInkHex =
                  scales.neutral.find((e) => e.step === "950")?.hex ?? "#151617";
                const basePair = resolveAccessiblePair(
                  basePrimaryHex,
                  darkInkHex,
                  config.primaryInkMode
                );
                const modePrimary = resolveModePrimary(
                  scales.primary,
                  basePair.bgHex,
                  basePair.fgHex,
                  s.bgHex,
                  id
                );
                const ratio = modePrimary.ratio;
                const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Low";
                const isLow = ratio < 4.5;
                return (
                  <div
                    key={id}
                    className={cn(
                      id === "dark" && "dark",
                      "rounded-card p-5 space-y-4 border border-border/70 transition-colors"
                    )}
                    style={{
                      ["--background" as string]: s.bgHsl,
                      ["--foreground" as string]: fg,
                      ["--card" as string]: s.cardHsl,
                      ["--card-foreground" as string]: fg,
                      ["--primary" as string]: modePrimary.hsl,
                      ["--primary-foreground" as string]: modePrimary.fgHsl,
                      ["--muted" as string]: s.mutedHsl,
                      ["--muted-foreground" as string]: mutedFg,
                      ["--accent" as string]: s.accentHsl,
                      ["--accent-foreground" as string]: fg,
                      ["--secondary" as string]: s.mutedHsl,
                      ["--secondary-foreground" as string]: fg,
                      ["--primary-soft" as string]: s.mutedHsl,
                      ["--primary-soft-fg" as string]: fg,
                      ["--border" as string]: s.borderHsl,
                      ["--input" as string]: s.borderHsl,
                      ["--input-bg" as string]:
                        config.inputVariant === "filled-underline"
                          ? `hsl(${s.mutedHsl})`
                          : "transparent",
                      backgroundColor: `hsl(${s.bgHsl})`,
                      color: `hsl(${fg})`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold">
                        {tr(lang, label)}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full font-mono text-[10px] font-medium",
                          isLow
                            ? "bg-amber-500/20 text-amber-500"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {grade === "Low" ? tr(lang, "Low") : grade} · {ratio}:1
                      </span>
                    </div>

                    <div
                      style={{
                        borderWidth: "var(--border-width)",
                        backgroundColor: `hsl(${s.cardHsl})`,
                        borderColor: `hsl(${s.borderHsl})`,
                      }}
                      className="rounded-card border-solid p-4 shadow-card space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="ds-heading text-base font-semibold">
                          {trFormat(lang, "{name} Preview", { name: config.systemName })}
                        </h3>
                        <Badge variant="soft">{tr(lang, "Active")}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {trFormat(
                          lang,
                          "Body ink, card contrast, input border, and primary CTA rendered with your {mode} tokens.",
                          { mode: tr(lang, id === "light" ? "light" : "dark") }
                        )}
                      </p>
                      <Input
                        readOnly
                        value="design@carlosdamian.com"
                        aria-label={`${id} sample input`}
                        style={{ borderColor: `hsl(${s.borderHsl})` }}
                      />
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button size="sm">{tr(lang, "Primary CTA")}</Button>
                        <Button
                          size="sm"
                          variant="outline"
                          style={{ borderColor: `hsl(${s.borderHsl})` }}
                        >
                          {tr(lang, "Secondary")}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="ds-heading text-lg text-foreground">{tr(lang, "Typography")}</h2>
          <span className="font-mono text-xs text-muted-foreground">
            {config.displayFont} · {config.bodyFont} · {config.monoFont} · Base {config.baseFontSizePx}px
          </span>
        </div>

        <div
          style={{ borderWidth: "var(--border-width)" }}
          className="ds-surface rounded-card border-solid border-foreground/15 bg-card divide-y divide-border/50"
        >
          {TAILWIND_TYPE_SCALE.map((item) => {
            const px = Math.round(item.rem * config.baseFontSizePx);
            return (
              <div
                key={item.token}
                className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5"
              >
                <div className="w-48 shrink-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-[11px] font-semibold text-primary-600 dark:text-primary-300">
                      {item.token}
                    </code>
                    <span className="text-[11px] text-muted-foreground">
                      {item.role}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                    {px}px / {item.rem}rem · lh {item.lineHeight}
                    {item.isHeading ? ` · w${config.headingWeight}` : ""}
                  </div>
                </div>

                <div
                  style={{
                    fontSize: `${px}px`,
                    lineHeight: item.lineHeight,
                  }}
                  className={cn(
                    "min-w-0 flex-1 truncate py-2 -my-2",
                    item.isHeading
                      ? "ds-heading text-foreground"
                      : "text-foreground/90"
                  )}
                >
                  {item.sample}
                </div>
              </div>
            );
          })}

          <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
            <div className="w-48 shrink-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <code className="font-mono text-[11px] font-semibold text-primary-600 dark:text-primary-300">
                  font-mono
                </code>
                <span className="text-[11px] text-muted-foreground">
                  {tr(lang, "Code & Tokens")}
                </span>
              </div>
              <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {Math.round(0.75 * config.baseFontSizePx)}px / 0.75rem · tabular-nums
              </div>
            </div>
            <div className="font-mono text-xs text-foreground tabular-nums truncate">
              --radius: {config.controlRadiusPx}px · --radius-card: {config.cardRadiusPx}px · 99.98%
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="ds-heading text-lg text-foreground">{tr(lang, "Icons")}</h2>
          <span className="font-mono text-xs text-muted-foreground capitalize">
            {config.iconLibrary} · {config.iconSizePx}px
          </span>
        </div>

        <div className="py-2">
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-3">
            {previewIcons.map((ic, idx) => (
              <div
                key={ic.id}
                className="flex flex-col items-center justify-center gap-1.5 py-2"
                title={ic.label}
              >
                <LiveIcon
                  name={ic.id}
                  withContainer
                  role={
                    (["primary", "secondary", "tertiary"] as const)[
                      idx % config.colorCount
                    ]
                  }
                />
                <span className="text-[10px] text-muted-foreground truncate max-w-full">
                  {ic.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="ds-heading text-lg text-foreground">{tr(lang, "Elevation")}</h2>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {config.hasShadow
                ? `${config.shadowSize.toUpperCase()} · ${config.shadowStrength}`
                : tr(lang, "Flat · 0dp")}
            </span>
            <Button
              size="xs"
              variant={config.hasShadow ? "tonal" : "subtle"}
              onClick={() => updateConfig({ hasShadow: !config.hasShadow })}
            >
              {tr(lang, config.hasShadow ? "Enabled" : "Off")}
            </Button>
          </div>
        </div>

        <div className="rounded-card bg-muted/55 p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-6 gap-3">
          {[
            { level: "L0", role: "Flat", cls: "shadow-none bg-muted" },
            { level: "L1", role: "Input", cls: "shadow-input bg-background" },
            { level: "L2", role: "Control", cls: "shadow-control bg-background" },
            { level: "L3", role: "Card", cls: "shadow-card bg-background" },
            { level: "L4", role: "Raised", cls: "shadow-raised bg-background" },
            { level: "L5", role: "Overlay", cls: "shadow-elevated bg-background" },
          ].map((tier) => (
            <div
              key={tier.level}
              style={{ borderWidth: "var(--border-width)" }}
              className={cn(
                "h-20 rounded-box border-solid border-foreground/15 p-3 flex flex-col justify-between transition-shadow",
                tier.cls
              )}
            >
              <span className="font-mono text-[10px] text-muted-foreground">
                {tier.level}
              </span>
              <span className="text-xs font-medium text-foreground">
                {tr(lang, tier.role)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="ds-heading text-lg text-foreground">
            {trFormat(lang, "Components Overview ({count})", { count: ALL_CATALOG_ITEMS.length })}
          </h2>
          <RouteLink
            to="/test"
            className="font-mono text-[11px] text-primary-600 dark:text-primary-300 hover:underline inline-flex items-center gap-1"
          >
            <span>{tr(lang, "Open Test Playground")}</span>
            <LiveIcon name="arrow-right" size={11} scaleWithSystem={false} />
          </RouteLink>
        </div>

        <div className="space-y-4">
          {(["Atom", "Molecule", "Organism"] as const).map((tier) => {
            const items = ALL_CATALOG_ITEMS.filter((c) => c.atomic === tier);
            return (
              <div key={tier} className="space-y-2">
                <div className="font-mono text-[11px] text-muted-foreground">
                  {tr(lang, `${tier}s`)} ({items.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((c) => (
                    <RouteLink
                      key={c.id}
                      to={`/components/${c.id}`}
                      style={{ borderWidth: "var(--control-border-width)" }}
                      className="px-2.5 py-1 rounded-control border-solid border-foreground/15 bg-card hover:bg-accent/60 text-xs text-foreground transition-colors"
                    >
                      {tr(lang, c.name)}
                    </RouteLink>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="pt-6 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
        <span>Des v{typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "1.0.0"}</span>
        <span>
          {tr(lang, "Updated")}{" "}
          {typeof __BUILD_TIME__ !== "undefined"
            ? new Date(__BUILD_TIME__).toLocaleString(lang === "es" ? "es-ES" : undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })
            : tr(lang, "just now")}
        </span>
      </footer>
    </div>
  );
};
