import React, { useState } from "react";
import { toast } from "sonner";
import { cn, copyToClipboard } from "@/lib/utils";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { LiveIcon } from "./LiveIcon";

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
  const styles = {
    default: "bg-primary text-primary-foreground",
    secondary: "bg-secondary-soft text-foreground",
    tertiary: "bg-tertiary-soft text-foreground",
    destructive: "bg-red-500/15 dark:bg-red-500/20 text-red-700 dark:text-red-300",
    soft: "bg-primary-soft text-foreground",
    muted: "bg-foreground/[0.08] text-foreground",
    outline: "border-solid border-[length:var(--badge-border-width)] border-input bg-transparent text-foreground",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-item text-xs font-medium leading-none",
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
        "ds-surface rounded-card shadow-card border border-border transition-all",
        resolved === "glass"
          ? "ds-glass-panel"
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
}> = ({ label, checked, onChange }) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors select-none cursor-pointer py-0.5"
    >
      <span
        className={cn(
          "h-3.5 w-3.5 rounded-[4px] flex items-center justify-center transition-colors",
          checked
            ? "bg-foreground text-background"
            : "bg-background ring-1 ring-inset ring-foreground/20 dark:ring-white/25"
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
    <label className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      {label && <span>{label}</span>}
      <span className="relative inline-flex items-center">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 pl-2 pr-6 rounded-md bg-background ring-1 ring-inset ring-foreground/15 dark:ring-white/15 text-[11px] font-medium text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-foreground/40"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <LiveIcon
          name="chevron-down"
          size={11}
          scaleWithSystem={false}
          className="text-muted-foreground absolute right-1.5 pointer-events-none"
        />
      </span>
    </label>
  );
};

export const Input: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & {
    leadingIcon?: string;
    invalid?: boolean;
  }
> = ({ leadingIcon, invalid, className, style, ...rest }) => {
  const { config } = useDesignSystem();
  return (
    <div className="relative flex items-center w-full">
      {leadingIcon && (
        <LiveIcon
          name={leadingIcon}
          size={15}
          className="text-muted-foreground absolute left-3 pointer-events-none"
        />
      )}
      <input
        {...rest}
        style={{ borderWidth: "var(--control-border-width)", ...style }}
        className={cn(
          "w-full h-9 pr-3 rounded-control border-solid border-foreground/15 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
          config.borderMode === "none" || config.borderMode === "surfaces"
            ? "bg-foreground/[0.045] dark:bg-white/[0.06]"
            : config.borderMode === "all"
            ? "bg-foreground/[0.03] dark:bg-white/[0.04]"
            : "bg-background",
          leadingIcon ? "pl-9" : "pl-3",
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
  className?: string;
}> = ({ value, options, onChange, className }) => {
  const { config } = useDesignSystem();
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value) ?? options[0];

  const bgCls =
    config.borderMode === "none" || config.borderMode === "surfaces"
      ? "bg-foreground/[0.045] dark:bg-white/[0.06]"
      : config.borderMode === "all"
      ? "bg-foreground/[0.03] dark:bg-white/[0.04]"
      : "bg-background";

  return (
    <div className={cn("relative w-full", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ borderWidth: "var(--control-border-width)" }}
        className={cn(
          "w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-sm text-foreground flex items-center justify-between gap-2 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors cursor-pointer",
          bgCls
        )}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <LiveIcon
          name="chevron-down"
          size={14}
          scaleWithSystem={false}
          className={cn(
            "text-muted-foreground transition-transform shrink-0",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div
          style={{ borderWidth: "var(--border-width)" }}
          className="absolute left-0 right-0 top-full mt-1.5 rounded-box border-solid border-border bg-popover text-popover-foreground p-1 shadow-floating text-xs z-30 space-y-0.5"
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
                  "w-full text-left px-2.5 py-1.5 rounded-item flex items-center justify-between transition-colors cursor-pointer",
                  active
                    ? "bg-primary-soft text-foreground font-medium"
                    : "text-foreground hover:bg-accent"
                )}
              >
                <span>{opt.label}</span>
                {active && (
                  <LiveIcon
                    name="check"
                    size={12}
                    scaleWithSystem={false}
                    className="text-primary"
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
      <div className="relative w-full rounded-xl ring-1 ring-inset ring-foreground/[0.06] dark:ring-white/[0.07] bg-background">
        {/* Ambient chromatic light refraction field (visible only when Glass / Ambient Light is active) */}
        <div
          aria-hidden="true"
          className="ds-stage-ambient pointer-events-none absolute inset-0 rounded-xl overflow-hidden"
        >
          <div className="absolute -top-16 -left-12 h-48 w-48 rounded-full bg-primary/20 dark:bg-primary/25 blur-3xl" />
          <div className="absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-secondary/20 dark:bg-secondary/25 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-40 w-56 rounded-full bg-tertiary/15 dark:bg-tertiary/20 blur-3xl" />
        </div>

        {toolbar && (
          <div className="relative z-10 px-4 py-2 bg-muted/35 border-b border-px border-foreground/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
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
