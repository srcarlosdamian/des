import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cn, copyToClipboard } from "@/lib/utils";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { LiveIcon } from "./LiveIcon";
import { TAILWIND_SCALES, SHADE_STEPS } from "@/lib/colorEngine";

export function useOverlayFocus<T extends HTMLElement = HTMLDivElement>(
  open: boolean,
  onClose: () => void,
  initialFocusRef?: React.RefObject<HTMLElement>
): React.RefObject<T> {
  const overlayRef = useRef<T>(null);
  const wasOpenRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const target = initialFocusRef?.current ?? overlayRef.current;
      target?.focus();
    } else if (!open && wasOpenRef.current) {
      const previousEl = previousFocusRef.current;
      previousFocusRef.current = null;
      if (previousEl && previousEl.isConnected) {
        previousEl.focus();
      }
    }
    wasOpenRef.current = open;
  }, [open, initialFocusRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return overlayRef;
}

export function useOverlayFocus<T extends HTMLElement = HTMLDivElement>(
  open: boolean,
  onClose: () => void,
  initialFocusRef?: React.RefObject<HTMLElement>
): React.RefObject<T> {
  const overlayRef = useRef<T>(null);
  const wasOpenRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const target = initialFocusRef?.current ?? overlayRef.current;
      target?.focus();
    } else if (!open && wasOpenRef.current) {
      const previousEl = previousFocusRef.current;
      previousFocusRef.current = null;
      if (previousEl && previousEl.isConnected) {
        previousEl.focus();
      }
    }
    wasOpenRef.current = open;
  }, [open, initialFocusRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return overlayRef;
}

export const Badge: React.FC<{
  variant?:
    | "default"
    | "secondary"
    | "tertiary"
    | "destructive"
    | "outline"
    | "soft"
    | "muted";
  children: React.ReactNode;
  className?: string;
}> = ({ variant = "secondary", children, className }) => {
  const { config } = useDesignSystem();
  const noFill = config.fillBadges === false;
  const isMinimalColor = config.colorUsage === "minimal";
  const styles = {
    default: noFill
      ? isMinimalColor
        ? "bg-transparent text-foreground"
        : "bg-transparent text-primary"
      : isMinimalColor
      ? "bg-foreground/10 text-foreground"
      : "bg-primary text-primary-foreground",
    secondary: noFill ? "bg-transparent text-foreground" : "bg-secondary-soft text-foreground",
    tertiary: noFill ? "bg-transparent text-foreground" : "bg-tertiary-soft text-foreground",
    destructive: noFill
      ? "bg-transparent text-red-700 dark:text-red-300"
      : "bg-red-500/15 dark:bg-red-500/20 text-red-700 dark:text-red-300",
    soft: noFill ? "bg-transparent text-foreground" : "bg-primary-soft text-foreground",
    muted: noFill ? "bg-transparent text-foreground" : "bg-foreground/[0.08] text-foreground",
    outline: "border-solid border-[length:var(--badge-border-width)] border-input bg-transparent text-foreground",
  }[variant];

  return (
    <span
      className={cn(
        "ds-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-item text-xs font-medium leading-none",
        variant === "default" && !noFill && !isMinimalColor && "ds-badge-primary",
        variant === "secondary" && !noFill && "ds-badge-secondary",
        styles,
        className
      )}
    >
      {children}
    </span>
  );
};

export const TokenChip: React.FC<{
  value: string;
  label?: string;
  className?: string;
}> = ({ value, label, className }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(value);
    setCopied(true);
    toast.success(`Copied: ${value}`);
    setTimeout(() => setCopied(false), 1300);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${value}`}
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-muted hover:bg-accent font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
        className
      )}
    >
      <span>{label ?? value}</span>
      {copied ? (
        <LiveIcon name="check" size={12} className="text-emerald-600" />
      ) : (
        <LiveIcon name="copy" size={11} className="opacity-60" />
      )}
    </button>
  );
};

export const Card: React.FC<{
  variant?: "flat" | "outline" | "tonal" | "glass";
  children: React.ReactNode;
  className?: string;
}> = ({ variant, children, className }) => {
  const { config } = useDesignSystem();
  const resolved = variant ?? config.surfaceStyle;
  const hasSurfaceBorder = config.borderMode === "all" && config.borderWidthPx > 0;
  const cleanSurfaceClass =
    !hasSurfaceBorder && !config.hasShadow ? "bg-muted/65" : "bg-card";

  return (
    <div
      className={cn(
        "ds-surface rounded-card shadow-card border-solid border-[length:var(--border-width)] border-border transition-[color,background-color,border-color,box-shadow]",
        resolved === "glass"
          ? "ds-glass-panel"
          : config.fillCards === false
          ? "bg-transparent"
          : resolved === "flat"
          ? "bg-muted"
          : resolved === "tonal"
          ? "bg-primary-soft/45"
          : cleanSurfaceClass,
        className
      )}
    >
      {children}
    </div>
  );
};

export const PlaygroundCheck: React.FC<{
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  className?: string;
}> = ({ label, checked, onChange, className }) => {
  const { config } = useDesignSystem();
  const boxRadius = `${Math.min(config.controlRadiusPx, 5)}px`;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors select-none cursor-pointer py-0.5",
        className
      )}
    >
      <span
        style={
          checked
            ? { borderRadius: boxRadius }
            : {
                borderRadius: boxRadius,
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }
        }
        className={cn(
          "h-3.5 w-3.5 flex items-center justify-center transition-colors",
          checked
            ? "bg-primary text-primary-foreground border border-primary"
            : "border-solid border-foreground/25 dark:border-white/25"
        )}
      >
        {checked && (
          <LiveIcon name="check" size={10} scaleWithSystem={false} />
        )}
      </span>
      <span className={cn(checked && "text-foreground font-medium")}>
        {label}
      </span>
    </button>
  );
};

export const PlaygroundSelect: React.FC<{
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (next: string) => void;
}> = ({ label, value, options, onChange }) => {
  return (
    <div className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      {label && <span>{label}</span>}
      <Select
        value={value}
        options={options}
        onChange={onChange}
        compact
        className="w-auto min-w-[100px]"
      />
    </div>
  );
};

export const Input: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & {
    leadingIcon?: string;
    invalid?: boolean;
  }
> = ({ leadingIcon, invalid, className, style, ...rest }) => {
  return (
    <div className="relative flex items-center w-full">
      {leadingIcon && (
        <LiveIcon
          name={leadingIcon}
          size={15}
          className="text-muted-foreground absolute start-3 pointer-events-none"
        />
      )}
      <input
        {...rest}
        style={{
          borderWidth: "var(--control-border-width)",
          backgroundColor: "var(--input-bg)",
          ...style,
        }}
        className={cn(
          "w-full h-9 pe-3 rounded-control border-solid border-foreground/15 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
          leadingIcon ? "ps-9" : "ps-3",
          invalid && "border-red-500 ring-2 ring-red-500/20",
          className
        )}
      />
    </div>
  );
};

export const Select: React.FC<{
  value: string;
  options: { value: string; label: string }[];
  onChange: (next: string) => void;
  compact?: boolean;
  className?: string;
}> = ({ value, options, onChange, compact = false, className }) => {
  const [open, setOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!selectRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={selectRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          borderWidth: "var(--control-border-width)",
          backgroundColor: "var(--input-bg)",
        }}
        className={cn(
          "ds-field-control w-full rounded-control border-solid border-foreground/15 text-foreground flex items-center justify-between gap-2 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors cursor-pointer",
          compact ? "h-7 px-2.5 text-[11px] font-medium" : "h-9 px-3 text-sm"
        )}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <LiveIcon
          name="chevron-down"
          size={compact ? 11 : 14}
          scaleWithSystem={false}
          className={cn(
            "text-muted-foreground transition-transform shrink-0",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div
          style={{ borderWidth: "var(--panel-border-width)" }}
          className="absolute left-0 top-full mt-1.5 min-w-full w-max max-w-[260px] rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-1 shadow-elevated text-xs z-40 space-y-0.5"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full text-left px-2.5 py-1.5 rounded-control flex items-center justify-between gap-3 transition-colors cursor-pointer",
                  active
                    ? "bg-primary-soft text-foreground font-medium"
                    : "text-foreground hover:bg-accent"
                )}
              >
                <span className="truncate">{opt.label}</span>
                {active && (
                  <LiveIcon
                    name="check"
                    size={12}
                    scaleWithSystem={false}
                    className="text-primary shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ComponentDocCard: React.FC<{
  id: string;
  name: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, toolbar, children }) => {
  const meta = ALL_CATALOG_ITEMS.find((c) => c.id === id);
  return (
    <div id={`comp-${id}`} className="space-y-3">
      <div className="relative w-full rounded-xl border border-foreground/[0.07] dark:border-white/[0.08] bg-background">
        {toolbar && (
          <div className="relative z-20 px-4 py-2 rounded-t-[11px] bg-muted/35 border-b border-foreground/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-start gap-x-4 gap-y-2">
            {toolbar}
          </div>
        )}
        <div className="relative z-10 min-h-[280px] sm:min-h-[320px] w-full px-8 py-12 sm:px-14 sm:py-16 flex items-center justify-center">
          <div className="w-full flex flex-col items-center justify-center">
            {children}
          </div>
        </div>
      </div>
      {meta && (
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>{meta.atomic}</span>
          <span className="font-mono text-[11px]">/components/{id}</span>
        </div>
      )}
    </div>
  );
};

const BASIC_TAILWIND_KEYS = ["red", "amber", "green", "blue"] as const;

export const SystemColorsGrid: React.FC = () => {
  const scales = BASIC_TAILWIND_KEYS.map((k) =>
    TAILWIND_SCALES.find((s) => s.key === k)
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="space-y-5 pt-4 border-t border-border/60">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">Tailwind Utility Scales</span>
          <span className="font-mono text-[10px] text-muted-foreground">
            50–950 · Semantic &amp; status tokens
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          Click any swatch to copy hex
        </span>
      </div>
      <div className="space-y-4">
        {scales.map((scale) => (
          <div key={scale.key} className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">{scale.name}</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {scale.key}-50..950
              </span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
              {SHADE_STEPS.map((step) => {
                const hex = scale.shades[step];
                const isLight = Number(step) <= 400;
                return (
                  <div key={step} className="space-y-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await copyToClipboard(hex);
                        toast.success(`Copied ${scale.key}-${step} (${hex})`);
                      }}
                      title={`${scale.key}-${step}: ${hex}`}
                      aria-label={`Copy ${scale.name} ${step} (${hex})`}
                      style={{
                        backgroundColor: hex,
                        color: isLight ? "#171717" : "#FFFFFF",
                      }}
                      className="w-full h-10 rounded-item border border-foreground/15 flex items-center justify-center font-mono text-[10px] cursor-pointer transition-transform hover:scale-[1.03]"
                    >
                      <span className="opacity-0 hover:opacity-100 transition-opacity">
                        {hex}
                      </span>
                    </button>
                    <div className="text-center font-mono text-[10px] text-muted-foreground">
                      {step}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const RangeSlider: React.FC<{
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  centered?: boolean;
}> = ({ min = 0, max = 100, step = 1, value, onChange, ariaLabel, centered = false }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const clampStep = (raw: number) => {
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.max(min, Math.min(max, Number(stepped.toFixed(6))));
  };

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    onChange(clampStep(min + ratio * (max - min)));
  };

  const span = Math.max(1e-6, max - min);
  const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
  const midPct = centered ? Math.max(0, Math.min(100, ((0 - min) / span) * 100)) : 0;
  const fillLeft = centered ? Math.min(pct, midPct) : 0;
  const fillWidth = centered ? Math.abs(pct - midPct) : pct;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        if (dragging) {
          setDragging(false);
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }
      }}
      onPointerCancel={() => setDragging(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(clampStep(value + step));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(clampStep(value - step));
        } else if (e.key === "Home") {
          e.preventDefault();
          onChange(min);
        } else if (e.key === "End") {
          e.preventDefault();
          onChange(max);
        }
      }}
      className="relative h-5 w-full flex items-center select-none touch-none cursor-pointer focus:outline-none group"
    >
      <div className="relative h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "absolute top-0 h-full rounded-full bg-primary",
            !dragging && "transition-all duration-150"
          )}
          style={{ left: `${fillLeft}%`, width: `${fillWidth}%` }}
        />
      </div>
      <div
        className={cn(
          "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-primary shadow-sm ring-2 ring-background group-focus-visible:ring-ring transition-transform",
          dragging ? "scale-110 transition-none" : "group-hover:scale-105"
        )}
        style={{ left: `${pct}%` }}
      />
    </div>
  );
};
