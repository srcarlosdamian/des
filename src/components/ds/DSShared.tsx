import React, { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { toast } from "sonner";
import { cn, copyToClipboard } from "@/lib/utils";
import { useDesignSystem } from "@/context/DesignSystemContext";

export const EditorialPill: React.FC<{
  variant?: "primary" | "secondary" | "shell" | "ink";
  children: React.ReactNode;
  className?: string;
}> = ({ variant = "secondary", children, className }) => {
  const styles = {
    primary: "bg-primary-soft text-foreground",
    secondary: "bg-secondary-soft text-foreground",
    shell: "bg-stone text-foreground",
    ink: "bg-foreground text-background",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control text-xs font-medium leading-none",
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
    toast.success(`Copiado: ${value}`);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copiar: ${value}`}
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-shell hover:bg-stone border border-border/60 font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
        className
      )}
    >
      <span>{label ?? value}</span>
      {copied ? (
        <Check className="h-3 w-3 text-emerald-600" />
      ) : (
        <Copy className="h-2.5 w-2.5 opacity-60" />
      )}
    </button>
  );
};

export const SurfaceCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  const { config } = useDesignSystem();
  return (
    <div
      className={cn(
        "rounded-card shadow-ds-card transition-colors",
        config.surfaceStyle === "folio-flat"
          ? "bg-shell/85"
          : "bg-card",
        config.borderWidthPx > 0 ? "border border-border" : "border-0",
        className
      )}
      style={{
        borderWidth:
          config.surfaceStyle === "folio-flat" && config.borderWidthPx === 1
            ? "0px"
            : `${config.borderWidthPx}px`,
      }}
    >
      {children}
    </div>
  );
};

export const DSSectionHeader: React.FC<{
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
}> = ({ id, eyebrow, title, description, badge }) => {
  return (
    <div id={id} className="space-y-2 scroll-mt-16">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {eyebrow}
        </span>
        {badge && <EditorialPill variant="primary">{badge}</EditorialPill>}
      </div>
      <h2 className="ds-heading text-2xl sm:text-3xl text-foreground leading-[1.15]">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
        {description}
      </p>
    </div>
  );
};

export const ComponentDocCard: React.FC<{
  index: number;
  id: string;
  name: string;
  group: string;
  isNew?: boolean;
  description: string;
  vibeRule: string;
  importSnippet: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}> = ({
  index,
  id,
  name,
  group,
  isNew,
  description,
  vibeRule,
  importSnippet,
  children,
  fullWidth,
}) => {
  return (
    <SurfaceCard
      className={cn(
        "p-5 sm:p-6 flex flex-col justify-between gap-4 scroll-mt-16",
        fullWidth && "md:col-span-2"
      )}
    >
      <div id={`comp-${id}`} className="space-y-2 scroll-mt-20">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-background/80 border border-border/50 text-muted-foreground">
              #{String(index).padStart(2, "0")}
            </span>
            <h3 className="ds-heading text-lg font-medium text-foreground">
              {name}
            </h3>
            {isNew && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-secondary text-secondary-foreground">
                New
              </span>
            )}
            <span className="text-[11px] font-mono text-muted-foreground">
              · {group}
            </span>
          </div>
          <TokenChip value={importSnippet} />
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {/* Live Interactive Preview Stage */}
      <div className="rounded-xl bg-background border border-border/70 p-4 sm:p-5 min-h-[120px] flex flex-col justify-center">
        {children}
      </div>

      {/* Vibe Coding Guardrail Note */}
      <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-background/60 rounded-lg px-3 py-2 border border-border/40">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary-600 dark:text-primary-300" />
        <span>
          <strong className="text-foreground font-medium">Vibe Rule:</strong>{" "}
          {vibeRule}
        </span>
      </div>
    </SurfaceCard>
  );
};
