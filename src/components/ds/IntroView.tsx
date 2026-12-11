import React from "react";
import { toast } from "sonner";
import {
  useDesignSystem,
  type ColorCount,
} from "@/context/DesignSystemContext";
import type { ShadeEntry, ShadeStep } from "@/lib/colorEngine";
import { cn, copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LiveIcon, UNIVERSAL_ICONS } from "./LiveIcon";
import { Badge, Card } from "./DSShared";

function CompactScale({
  label,
  roleTag,
  entries,
  activeStep,
}: {
  label: string;
  roleTag?: string;
  entries: ShadeEntry[];
  activeStep?: ShadeStep;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">{label}</span>
          {roleTag && (
            <span className="font-mono text-[10px] text-muted-foreground">
              {roleTag}
            </span>
          )}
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
                toast.success(`Copied ${item.hex}`);
              }}
              title={`${item.step} · ${item.hex}`}
              className={cn(
                "group text-left rounded-item overflow-hidden bg-muted transition-all hover:opacity-90 cursor-pointer",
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

export const IntroView: React.FC = () => {
  const { config, scales, updateConfig, revolveColors } = useDesignSystem();

  const previewIcons =
    config.iconCategory === "all"
      ? UNIVERSAL_ICONS.slice(0, 12)
      : UNIVERSAL_ICONS.filter((i) => i.category === config.iconCategory);

  const chartSeries = [
    { label: "W1", p: 46, s: 32, t: 24 },
    { label: "W2", p: 64, s: 48, t: 36 },
    { label: "W3", p: 58, s: 70, t: 44 },
    { label: "W4", p: 84, s: 62, t: 54 },
    { label: "W5", p: 94, s: 76, t: 68 },
  ];

  return (
    <div className="space-y-14">
      <header className="space-y-2">
        <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
          Introduction
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl">
          Real-time configurable design system built on open components and live tokens.
        </p>
      </header>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="ds-heading text-lg text-foreground">Colors</h2>

          {/* Color count and revolve controls are managed in the right settings dock */}
        </div>

        <div className="space-y-5">
          <CompactScale
            label="Primary"
            roleTag="Actions & Focus"
            entries={scales.primary}
            activeStep={config.primaryStepUsed}
          />
          {config.colorCount >= 2 && (
            <CompactScale
              label="Secondary"
              roleTag="Navigation & Containers"
              entries={scales.secondary}
              activeStep={config.secondaryStepUsed}
            />
          )}
          {config.colorCount === 3 && (
            <CompactScale
              label="Tertiary"
              roleTag="Accents & Highlights"
              entries={scales.tertiary}
              activeStep={config.tertiaryStepUsed}
            />
          )}
          <CompactScale label="Neutrals" roleTag="Surfaces & Ink" entries={scales.neutral} />
        </div>

        {/* Live Role Distribution Preview (Adapts automatically to 1, 2, or 3 colors) */}
        <div className="grid sm:grid-cols-3 gap-3.5 pt-2">
          {/* Role 1: Primary CTA & Progress */}
          <Card className="p-4 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] text-muted-foreground uppercase">
                  Primary Role
                </span>
                <div className="ds-heading text-xl text-foreground">
                  98.4% Ready
                </div>
              </div>
              <span className="h-7 w-7 rounded-item bg-primary-soft text-primary-600 dark:text-primary-300 flex items-center justify-center">
                <LiveIcon name="sparkles" size={14} />
              </span>
            </div>

            <div className="space-y-3">
              <div className="h-1.5 w-full rounded-full bg-accent overflow-hidden">
                <div className="h-full w-[82%] rounded-full bg-primary transition-colors" />
              </div>
              <div className="flex items-center gap-2">
                <Button size="xs" variant="default" className="flex-1">
                  Publish
                </Button>
                <Button size="xs" variant="tonal">
                  Preview
                </Button>
              </div>
            </div>
          </Card>

          {/* Role 2: Secondary Navigation & Supporting Chips */}
          <Card className="p-4 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] text-muted-foreground uppercase">
                  {config.colorCount >= 2 ? "Secondary Role" : "Neutral Support"}
                </span>
                <div className="ds-heading text-xl text-foreground">
                  Navigation
                </div>
              </div>
              <Badge variant="secondary">
                {config.colorCount >= 2 ? "Tonal" : "Mono"}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-item bg-secondary-soft text-foreground text-xs font-medium transition-colors">
                <span className="inline-flex items-center gap-1.5">
                  <LiveIcon name="layers" size={14} />
                  <span>Design Tokens</span>
                </span>
                <LiveIcon name="arrow-up-right" size={14} className="opacity-75" />
              </div>
              <div className="flex items-center gap-1.5">
                <Button size="xs" variant="secondary" className="flex-1">
                  Secondary
                </Button>
                <Button size="xs" variant="outline">
                  Filter
                </Button>
              </div>
            </div>
          </Card>

          {/* Role 3: Multi-Role Harmony & Data Series */}
          <Card className="p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] text-muted-foreground uppercase">
                  {config.colorCount === 3
                    ? "Tertiary & Balance"
                    : config.colorCount === 2
                    ? "Dual-Tone Balance"
                    : "Single-Hue Balance"}
                </span>
                <div className="ds-heading text-xl text-foreground">
                  {config.colorCount} {config.colorCount === 1 ? "Role" : "Roles"}
                </div>
              </div>
              <Badge
                variant={
                  config.colorCount === 3
                    ? "tertiary"
                    : config.colorCount === 2
                    ? "secondary"
                    : "soft"
                }
              >
                {config.harmonyMode === "manual" ? "Active" : config.harmonyMode}
              </Badge>
            </div>

            <div className="h-16 flex items-end gap-2 pt-1">
              {chartSeries.map((d) => (
                <div
                  key={d.label}
                  className="flex-1 h-full flex items-end justify-center gap-0.5"
                >
                  <span
                    className="flex-1 rounded-t-xs bg-primary transition-all"
                    style={{ height: `${d.p}%` }}
                  />
                  {config.colorCount >= 2 && (
                    <span
                      className="flex-1 rounded-t-xs bg-secondary transition-all"
                      style={{ height: `${d.s}%` }}
                    />
                  )}
                  {config.colorCount === 3 && (
                    <span
                      className="flex-1 rounded-t-xs bg-tertiary transition-all"
                      style={{ height: `${d.t}%` }}
                    />
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="ds-heading text-lg text-foreground">Typography</h2>
          <span className="font-mono text-xs text-muted-foreground">
            {config.displayFont} · {config.bodyFont} · {config.monoFont}
          </span>
        </div>

        <div className="py-2 space-y-4">
          <div className="ds-heading text-4xl sm:text-5xl text-foreground leading-[1.06]">
            Display · Visual Clarity
          </div>
          <div className="ds-heading text-2xl sm:text-3xl text-foreground leading-[1.15]">
            H1 · Primary Page Heading
          </div>
          <div className="ds-heading text-xl text-foreground leading-[1.25]">
            H2 · Section Heading
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Clean body copy with balanced ink contrast and clear hierarchy.
          </p>
          <div className="font-mono text-xs text-foreground tabular-nums">
            DES-01 · --radius: {config.controlRadiusPx}px · 99.98%
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="ds-heading text-lg text-foreground">Icons</h2>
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
          <h2 className="ds-heading text-lg text-foreground">Elevation</h2>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {config.hasShadow
                ? `${config.shadowSize.toUpperCase()} · ${config.shadowStrength}`
                : "Flat · 0dp"}
            </span>
            <Button
              size="xs"
              variant={config.hasShadow ? "tonal" : "subtle"}
              onClick={() => updateConfig({ hasShadow: !config.hasShadow })}
            >
              {config.hasShadow ? "Enabled" : "Off"}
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
              className={cn(
                "h-20 rounded-box border border-border p-3 flex flex-col justify-between transition-shadow",
                tier.cls
              )}
            >
              <span className="font-mono text-[10px] text-muted-foreground">
                {tier.level}
              </span>
              <span className="text-xs font-medium text-foreground">
                {tier.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="ds-heading text-lg text-foreground">Backgrounds</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="h-28 flex items-center justify-center text-xs text-muted-foreground">
            Muted Surface
          </Card>
          <div className="relative h-28 rounded-card border border-border/60 overflow-hidden flex items-center justify-center text-xs text-muted-foreground">
            <div className="absolute inset-0 bg-dot-grid mask-radial-fade pointer-events-none" />
            <span className="relative z-10">Dot Grid</span>
          </div>
          <div className="relative h-28 rounded-card border border-border/60 overflow-hidden flex items-center justify-center text-xs text-muted-foreground">
            <div className="absolute inset-0 bg-line-grid mask-radial-fade pointer-events-none" />
            <span className="relative z-10">Line Grid</span>
          </div>
        </div>
      </section>
    </div>
  );
};
