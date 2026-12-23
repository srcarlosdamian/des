import React from "react";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { Badge, SystemColorsGrid } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { RouteLink } from "@/lib/router";
import { cn, copyToClipboard } from "@/lib/utils";
import { tr, trFormat } from "@/lib/i18n";

export type StyleSection = "color" | "typography" | "spacing" | "elevation";

const STYLE_TABS: { id: StyleSection; label: string; icon: string }[] = [
  { id: "color", label: "Color", icon: "palette" },
  { id: "typography", label: "Typography", icon: "type" },
  { id: "spacing", label: "Spacing & Radius", icon: "box" },
  { id: "elevation", label: "Elevation & Borders", icon: "layers" },
];

export const StylesView: React.FC<{ section?: string }> = ({ section }) => {
  const { config, scales, resolvedMode } = useDesignSystem();
  const lang = config.language;
  const active: StyleSection =
    section === "typography" || section === "spacing" || section === "elevation"
      ? section
      : "color";

  const scaleRows = [
    { label: "Primary", prefix: "primary", entries: scales.primary, activeStep: config.primaryStepUsed },
    ...(config.colorCount >= 2
      ? [{ label: "Secondary", prefix: "secondary", entries: scales.secondary, activeStep: config.secondaryStepUsed }]
      : []),
    ...(config.colorCount === 3
      ? [{ label: "Tertiary", prefix: "tertiary", entries: scales.tertiary, activeStep: config.tertiaryStepUsed }]
      : []),
    { label: "Neutral", prefix: "neutral", entries: scales.neutral, activeStep: resolvedMode === "dark" ? "900" : "50" },
  ];

  const ratio = config.typeScaleRatio ?? 1.25;
  const base = config.baseFontSizePx;
  const typeScale = [
    { token: "text-4xl", name: "Display", sizePx: Math.round(base * ratio * ratio * ratio * ratio), cls: "ds-heading", sample: "Design systems for vibe coding" },
    { token: "text-3xl", name: "Heading 1", sizePx: Math.round(base * ratio * ratio * ratio), cls: "ds-heading", sample: "Token-driven interfaces" },
    { token: "text-2xl", name: "Heading 2", sizePx: Math.round(base * ratio * ratio), cls: "ds-heading", sample: "Section hierarchy & rhythm" },
    { token: "text-lg", name: "Heading 3", sizePx: Math.round(base * ratio), cls: "ds-heading font-semibold", sample: "Card title & group header" },
    { token: "text-base", name: "Body", sizePx: base, cls: "", sample: "Readable body copy bound to your base font size and line height." },
    { token: "text-xs", name: "Caption", sizePx: Math.max(11, Math.round(base / ratio)), cls: "text-muted-foreground", sample: "Helper text, metadata, and table captions." },
    { token: "font-mono", name: "Mono", sizePx: Math.max(12, base - 2), cls: "font-mono", sample: "--primary: hsl(var(--primary-500));" },
  ];

  const spacingSteps = [
    { tw: "1", px: 4 },
    { tw: "2", px: 8 },
    { tw: "3", px: 12 },
    { tw: "4", px: 16 },
    { tw: "6", px: 24 },
    { tw: "8", px: 32 },
    { tw: "12", px: 48 },
    { tw: "16", px: 64 },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="soft">{tr(lang, "Foundations")}</Badge>
          <span className="font-mono text-[11px] text-muted-foreground">
            {tr(lang, resolvedMode === "dark" ? "Dark Mode" : "Light Mode")} · Tailwind CSS
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
            {tr(lang, STYLE_TABS.find((t) => t.id === active)?.label ?? "Styles")}
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            {tr(
              lang,
              "Live Tailwind-compatible style tokens generated from your active preset."
            )}
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-control bg-muted gap-1">
          {STYLE_TABS.map((tab) => (
            <RouteLink
              key={tab.id}
              to={`/styles/${tab.id}`}
              className={cn(
                "px-3 py-1.5 rounded-item text-xs font-medium inline-flex items-center gap-1.5 transition-colors",
                active === tab.id
                  ? "bg-background text-foreground shadow-control"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LiveIcon name={tab.icon} size={13} scaleWithSystem={false} />
              <span>{tr(lang, tab.label)}</span>
            </RouteLink>
          ))}
        </div>
      </header>

      {active === "color" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { name: "Background", token: "--background", cls: "bg-background text-foreground border border-border" },
              { name: "Card", token: "--card", cls: "bg-card text-card-foreground border border-border" },
              { name: "Primary", token: "--primary", cls: "bg-primary text-primary-foreground" },
              { name: "Muted", token: "--muted", cls: "bg-muted text-muted-foreground" },
            ].map((role) => (
              <div
                key={role.name}
                className={cn("rounded-card p-3.5 flex flex-col justify-between h-20", role.cls)}
              >
                <span className="text-xs font-medium">{tr(lang, role.name)}</span>
                <span className="font-mono text-[10px] opacity-80">{role.token}</span>
              </div>
            ))}
          </div>

          <div className="space-y-5">
            {scaleRows.map((row) => (
              <div key={row.prefix} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">{tr(lang, row.label)}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    --{row.prefix}-50..950 ({tr(lang, "active")}: {row.activeStep})
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                  {row.entries.map((e) => (
                    <div key={e.step} className="space-y-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await copyToClipboard(e.hex);
                          toast.success(trFormat(lang, "Copied {name}", { name: e.hex }));
                        }}
                        title={`--${row.prefix}-${e.step}: ${e.hex}`}
                        aria-label={`${tr(lang, "Copy")} ${tr(lang, row.label)} ${e.step} (${e.hex})`}
                        style={{
                          backgroundColor: e.hex,
                          color: e.isLight ? "#171717" : "#FFFFFF",
                        }}
                        className={cn(
                          "w-full h-10 rounded-item border border-foreground/15 flex items-center justify-center font-mono text-[10px] cursor-pointer transition-transform hover:scale-[1.03]",
                          e.step === row.activeStep &&
                            "ring-2 ring-primary ring-offset-2 ring-offset-background font-semibold"
                        )}
                      >
                        <span className="opacity-0 hover:opacity-100 transition-opacity">
                          {e.hex}
                        </span>
                      </button>
                      <div className="text-center font-mono text-[10px] text-muted-foreground">
                        {e.step}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <SystemColorsGrid />
        </div>
      )}

      {active === "typography" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { role: tr(lang, "Display"), font: config.displayFont, meta: `${trFormat(lang, "Weight {weight}", { weight: config.headingWeight })} · ${config.headingTracking}` },
              { role: tr(lang, "Body"), font: config.bodyFont, meta: `${trFormat(lang, "{px}px base", { px: config.baseFontSizePx })} · ${config.density ?? "comfortable"}` },
              { role: tr(lang, "Monospace"), font: config.monoFont, meta: `${tr(lang, "Case:")} ${config.textCase ?? "natural"}` },
            ].map((item) => (
              <div key={item.role} className="ds-surface rounded-card border border-border bg-card p-4 space-y-1">
                <div className="font-mono text-[10px] text-muted-foreground uppercase">{item.role}</div>
                <div className="text-sm font-semibold text-foreground">{item.font}</div>
                <div className="text-[11px] text-muted-foreground">{item.meta}</div>
              </div>
            ))}
          </div>

          <div className="ds-surface rounded-card border border-border bg-card divide-y divide-border/50">
            {typeScale.map((t) => (
              <div key={t.name} className="p-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                <div className="w-36 shrink-0 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span>{t.token}</span>
                  <span>·</span>
                  <span>{t.sizePx}px</span>
                </div>
                <div style={{ fontSize: t.sizePx }} className={cn("text-foreground leading-snug", t.cls)}>
                  {t.sample}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "spacing" && (
        <div className="space-y-8">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { name: tr(lang, "Control radius"), token: "--radius", val: config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`, radius: config.controlRadiusPx },
              { name: tr(lang, "Button radius"), token: "--radius-button", val: (config.buttonRadiusPx ?? config.controlRadiusPx) === 9999 ? "9999px" : `${config.buttonRadiusPx ?? config.controlRadiusPx}px`, radius: config.buttonRadiusPx ?? config.controlRadiusPx },
              { name: tr(lang, "Card & modal radius"), token: "--radius-card", val: `${config.cardRadiusPx}px`, radius: config.cardRadiusPx },
            ].map((r) => (
              <div key={r.token} className="ds-surface rounded-card border border-border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{r.name}</span>
                  <span className="font-mono text-muted-foreground">{r.val}</span>
                </div>
                <div
                  style={{ borderRadius: r.radius }}
                  className="h-12 bg-primary-soft border border-primary/40 flex items-center justify-center font-mono text-[11px] text-foreground"
                >
                  {r.token}
                </div>
              </div>
            ))}
          </div>

          <div className="ds-surface rounded-card border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">{tr(lang, "Tailwind Spacing Scale")}</span>
              <span className="font-mono text-muted-foreground">{tr(lang, "Density:")} {config.density ?? "comfortable"}</span>
            </div>
            <div className="space-y-2">
              {spacingSteps.map((s) => (
                <div key={s.tw} className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-mono text-muted-foreground">
                    p-{s.tw} · {s.px}px
                  </span>
                  <div className="h-2.5 rounded-full bg-primary" style={{ width: s.px * 3 }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {active === "elevation" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { level: "L1", role: "Input", cls: "shadow-input bg-background" },
              { level: "L2", role: "Control", cls: "shadow-control bg-background" },
              { level: "L3", role: "Card", cls: "shadow-card bg-card" },
              { level: "L4", role: "Raised", cls: "shadow-raised bg-card" },
              { level: "L5", role: "Modal", cls: "shadow-modal bg-popover" },
            ].map((tier) => (
              <div
                key={tier.level}
                style={{ borderWidth: "var(--border-width)" }}
                className={cn(
                  "h-24 rounded-card border-solid border-foreground/15 p-3 flex flex-col justify-between",
                  tier.cls
                )}
              >
                <span className="font-mono text-[10px] text-muted-foreground">{tier.level}</span>
                <span className="text-xs font-medium text-foreground">{tr(lang, tier.role)}</span>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="ds-surface rounded-card border border-border bg-card p-4 space-y-1">
              <div className="font-mono text-[10px] text-muted-foreground">{tr(lang, "BORDERS")}</div>
              <div className="font-semibold text-foreground">{config.borderWidthPx}px · {config.borderContrast ?? "balanced"}</div>
              <div className="text-muted-foreground">{tr(lang, "Mode:")} {config.borderMode}</div>
            </div>
            <div className="ds-surface rounded-card border border-border bg-card p-4 space-y-1">
              <div className="font-mono text-[10px] text-muted-foreground">{tr(lang, "MATERIAL")}</div>
              <div className="font-semibold text-foreground">{config.materialMode}</div>
              <div className="text-muted-foreground">{trFormat(lang, "Blur {px}px · Rim {rim}", { px: config.glassBlurPx, rim: config.specularRim })}</div>
            </div>
            <div className="ds-surface rounded-card border border-border bg-card p-4 space-y-1">
              <div className="font-mono text-[10px] text-muted-foreground">{tr(lang, "SURFACE")}</div>
              <div className="font-semibold text-foreground">{config.surfaceStyle}</div>
              <div className="text-muted-foreground">{tr(lang, "Shadow:")} {config.hasShadow ? `${config.shadowSize} (${config.shadowStrength})` : tr(lang, "off")}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
