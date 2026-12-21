import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { Badge } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { Button } from "@/components/ui/button";
import { useDesignSystem, type DesignSystemConfig } from "@/context/DesignSystemContext";
import { RouteLink } from "@/lib/router";
import { copyToClipboard } from "@/lib/utils";
import { tr, trFormat } from "@/lib/i18n";
import { CatalogPart1 } from "./CatalogPart1";
import { CatalogPart2 } from "./CatalogPart2";
import { CatalogPart3 } from "./CatalogPart3";
import { CatalogPart4 } from "./CatalogPart4";

function buildComponentSnippet(
  id: string,
  name: string,
  config: DesignSystemConfig,
  format: "tsx" | "html" = "tsx"
): string {
  const tag = name.replace(/[^a-zA-Z0-9]/g, "") || "Component";
  const btnRadius = config.buttonRadiusPx ?? config.controlRadiusPx;
  const surfaceCls =
    config.materialMode !== "matte"
      ? "ds-surface backdrop-blur-md"
      : config.surfaceStyle === "tonal"
      ? "bg-primary-soft/60"
      : "bg-card border border-border";
  const densityCls =
    config.density === "compact" ? "h-8 px-3 text-xs" : config.density === "spacious" ? "h-10 px-5 text-sm" : "h-9 px-4 text-xs";

  const bodies: Record<string, string> = {
    accordion: `<div className="${surfaceCls} rounded-[${config.cardRadiusPx}px] divide-y divide-border">
      <details open className="p-4">
        <summary className="font-medium cursor-pointer">Accessible by default</summary>
        <p className="mt-2 text-sm text-muted-foreground">Built with ${config.bodyFont} and ${config.borderWidthPx}px borders.</p>
      </details>
    </div>`,
    alert: `<div role="alert" className="flex items-start gap-3 p-3.5 rounded-[${config.cardRadiusPx}px] bg-muted border border-border">
      <span className="text-primary font-semibold">Heads up!</span>
      <p className="text-sm text-muted-foreground">Tokens synced for ${config.systemName}.</p>
    </div>`,
    "alert-dialog": `<div role="alertdialog" aria-modal="true" className="${surfaceCls} rounded-[${config.cardRadiusPx}px] p-6 max-w-md space-y-4">
      <h3 className="font-semibold text-base">Delete preset?</h3>
      <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
      <div className="flex justify-end gap-2">
        <button className="${densityCls} rounded-[${btnRadius}px] border border-border">Cancel</button>
        <button className="${densityCls} rounded-[${btnRadius}px] bg-red-600 text-white">Delete</button>
      </div>
    </div>`,
    attachment: `<div className="flex items-center gap-3 p-3 rounded-[${config.cardRadiusPx}px] bg-muted border border-border max-w-xs">
      <div className="h-9 w-9 rounded bg-accent flex items-center justify-center text-xs font-mono">MD</div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium truncate">DESIGN.md</div>
        <div className="text-[11px] text-muted-foreground font-mono">18 KB · Ready</div>
      </div>
    </div>`,
    avatar: `<div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
      DS
    </div>`,
    badge: `<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary text-primary-foreground">
      Active · ${config.textCase ?? "natural"}
    </span>`,
    button: `<div className="flex items-center gap-2">
      <button className="${densityCls} rounded-[${btnRadius}px] bg-primary text-primary-foreground font-medium">Primary (${config.buttonFillStyle})</button>
      <button className="${densityCls} rounded-[${btnRadius}px] border border-border bg-transparent">Outline</button>
    </div>`,
    card: `<div className="${surfaceCls} rounded-[${config.cardRadiusPx}px] p-5 space-y-2">
      <h3 className="font-semibold text-base">Card Title</h3>
      <p className="text-sm text-muted-foreground">Surface: ${config.surfaceStyle} · Material: ${config.materialMode}</p>
    </div>`,
    input: `<input
      type="email"
      placeholder="hello@carlosdamian.com"
      className="w-full max-w-xs ${densityCls} rounded-[${config.controlRadiusPx}px] ${config.inputVariant === "filled-underline" ? "border-b bg-muted/60 rounded-b-none" : "border border-input bg-background"} focus:outline-none focus:ring-2 focus:ring-ring"
    />`,
    switch: `<button type="button" role="switch" aria-checked="true" className="w-9 h-5 rounded-full bg-primary p-0.5 flex justify-end">
      <span className="h-4 w-4 rounded-full bg-primary-foreground shadow" />
    </button>`,
    table: `<table className="w-full text-sm border-collapse">
      <thead><tr className="border-b border-border text-left text-muted-foreground"><th className="py-2">Token</th><th className="py-2">Value</th></tr></thead>
      <tbody><tr className="border-b border-border/50"><td className="py-2.5 font-mono">density</td><td className="py-2.5">${config.density ?? "comfortable"}</td></tr></tbody>
    </table>`,
    tabs: `<div role="tablist" className="inline-flex p-1 rounded-[${config.controlRadiusPx}px] bg-muted gap-1">
      <button role="tab" aria-selected="true" className="px-3 py-1.5 rounded bg-background text-xs font-medium shadow-sm">Overview</button>
      <button role="tab" aria-selected="false" className="px-3 py-1.5 text-xs text-muted-foreground">Tokens</button>
    </div>`,
  };

  const body =
    bodies[id] ??
    `<div className="${surfaceCls} rounded-[${config.cardRadiusPx}px] p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-medium text-sm">${name}</span>
        <span className="text-xs font-mono text-muted-foreground">${config.iconLibrary} · ${config.density ?? "comfortable"}</span>
      </div>
      <button className="${densityCls} rounded-[${btnRadius}px] bg-primary text-primary-foreground font-medium">
        Trigger ${tag}
      </button>
    </div>`;

  if (format === "html") {
    const htmlBody = body
      .replace(/\bclassName=/g, "class=")
      .replace(/\bhtmlFor=/g, "for=")
      .replace(/^\s{4}/gm, "");
    return `<!-- ${name} · ${config.systemName} (${config.density ?? "comfortable"}, ${config.surfaceStyle}) -->\n${htmlBody}`;
  }

  return `// ${name} · ${config.systemName} (${config.density ?? "comfortable"}, ${config.surfaceStyle}, ${config.iconLibrary})
export function Example${tag}() {
  return (
    ${body}
  );
}`;
}

export const ComponentDetailView: React.FC<{ slug: string }> = ({ slug }) => {
  const { config } = useDesignSystem();
  const lang = config.language;
  const [copied, setCopied] = useState(false);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [snippetFormat, setSnippetFormat] = useState<"tsx" | "html">("tsx");
  const [examplesOpen, setExamplesOpen] = useState(false);
  const index = ALL_CATALOG_ITEMS.findIndex((c) => c.id === slug);
  const current = index >= 0 ? ALL_CATALOG_ITEMS[index] : null;
  const prev = index > 0 ? ALL_CATALOG_ITEMS[index - 1] : null;
  const next =
    index >= 0 && index < ALL_CATALOG_ITEMS.length - 1
      ? ALL_CATALOG_ITEMS[index + 1]
      : null;

  const visibleSet = useMemo(
    () => (current ? new Set([current.id]) : new Set<string>()),
    [current]
  );

  if (!current) {
    return (
      <div className="py-16 text-center space-y-4">
        <Badge variant="muted">{tr(lang, "404 · Not found")}</Badge>
        <h1 className="ds-heading text-2xl sm:text-3xl text-foreground">
          {trFormat(lang, "Component “{slug}” not found", { slug })}
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {trFormat(
            lang,
            "This component slug does not exist in the {count}-component Des catalog.",
            { count: ALL_CATALOG_ITEMS.length }
          )}
        </p>
        <div className="pt-2">
          <RouteLink to="/components">
            <Button size="sm" variant="default">
              <LiveIcon name="arrow-left" size={14} />
              <span>{tr(lang, "Browse all components")}</span>
            </Button>
          </RouteLink>
        </div>
      </div>
    );
  }

  const snippet = buildComponentSnippet(current.id, current.name, config, snippetFormat);
  const currentName = tr(lang, current.name);

  const handleCopySnippet = async () => {
    await copyToClipboard(snippet);
    setCopied(true);
    toast.success(
      trFormat(lang, "Copied {name} ({format})", {
        name: currentName,
        format: snippetFormat.toUpperCase(),
      })
    );
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
              {currentName}
            </h1>
            <Badge
              variant={
                config.colorCount === 3
                  ? "tertiary"
                  : config.colorCount === 2
                  ? "secondary"
                  : "soft"
              }
            >
              {tr(lang, current.atomic)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{current.shortDesc}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-1">
          {prev && (
            <RouteLink
              to={`/components/${prev.id}`}
              title={tr(lang, prev.name)}
              className="h-8 w-8 rounded-control bg-muted hover:bg-accent flex items-center justify-center text-foreground transition-colors"
            >
              <LiveIcon name="arrow-left" size={14} />
            </RouteLink>
          )}
          {next && (
            <RouteLink
              to={`/components/${next.id}`}
              title={tr(lang, next.name)}
              className="h-8 w-8 rounded-control bg-muted hover:bg-accent flex items-center justify-center text-foreground transition-colors"
            >
              <LiveIcon name="arrow-right" size={14} />
            </RouteLink>
          )}
        </div>
      </div>

      {/* Live Interactive Component Stage */}
      <div>
        <CatalogPart1 visibleIds={visibleSet} />
        <CatalogPart2 visibleIds={visibleSet} />
        <CatalogPart3 visibleIds={visibleSet} />
        <CatalogPart4 visibleIds={visibleSet} />
      </div>

      {/* Collapsible Copyable Code Snippet */}
      <div
        style={{ borderWidth: "var(--border-width)" }}
        className="rounded-card border-solid border-foreground/15 bg-card overflow-hidden"
      >
        <div
          role="button"
          tabIndex={0}
          aria-expanded={snippetOpen}
          onClick={() => setSnippetOpen((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSnippetOpen((v) => !v);
            }
          }}
          data-inspect-badge="Code Snippet"
          data-inspect-title={`Usage · ${current.id}.${snippetFormat}`}
          data-inspect="Expands copy-paste React TSX or HTML+Tailwind code already wired to your active tokens — no CLI required."
          className={
            "px-4 py-2.5 flex items-center justify-between text-xs cursor-pointer select-none hover:bg-muted/40 transition-colors" +
            (snippetOpen ? " border-b border-border/60" : "")
          }
        >
          <span className="inline-flex items-center gap-2 font-mono text-muted-foreground">
            <LiveIcon
              name="chevron-down"
              size={14}
              scaleWithSystem={false}
              className={`transition-transform duration-150 ${snippetOpen ? "rotate-180" : ""}`}
            />
            <span>
              {trFormat(lang, "Usage · {id}.{format}", {
                id: current.id,
                format: snippetFormat,
              })}
            </span>
          </span>
          <Button
            size="xs"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleCopySnippet();
            }}
          >
            <LiveIcon name={copied ? "check" : "copy"} size={13} />
            <span>{tr(lang, copied ? "Copied" : "Copy")}</span>
          </Button>
        </div>
        {snippetOpen && (
          <div>
            <div className="px-4 py-2 border-b border-border/50 flex items-center justify-between gap-2 bg-muted/20">
              <div className="inline-flex items-center p-0.5 rounded-control bg-muted gap-0.5">
                {(
                  [
                    { id: "tsx", label: "React TSX" },
                    { id: "html", label: "HTML + Tailwind" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSnippetFormat(tab.id)}
                    className={
                      "px-2.5 py-1 rounded-item text-[11px] font-medium transition-colors cursor-pointer " +
                      (snippetFormat === tab.id
                        ? "bg-background text-foreground shadow-control"
                        : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-muted-foreground hidden sm:inline">
                {tr(lang, "Tokens applied · No CLI required")}
              </span>
            </div>
            <pre className="p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
              <code>{snippet}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Collapsible When-to-Use Examples */}
      {current.whenToUse.length > 0 && (
        <div
          style={{ borderWidth: "var(--border-width)" }}
          className="rounded-card border-solid border-foreground/15 bg-card overflow-hidden"
        >
          <button
            type="button"
            aria-expanded={examplesOpen}
            onClick={() => setExamplesOpen((v) => !v)}
            data-inspect-badge="UX Guidance"
            data-inspect-title={`When to use ${current.name}`}
            data-inspect="Lists practical scenarios for choosing this component over similar alternatives."
            className={
              "w-full px-4 py-2.5 flex items-center justify-between text-xs cursor-pointer select-none hover:bg-muted/40 transition-colors" +
              (examplesOpen ? " border-b border-border/60" : "")
            }
          >
            <span className="inline-flex items-center gap-2 font-mono text-muted-foreground">
              <LiveIcon
                name="chevron-down"
                size={14}
                scaleWithSystem={false}
                className={`transition-transform duration-150 ${examplesOpen ? "rotate-180" : ""}`}
              />
              <span>
                {trFormat(lang, "Examples · When to use {name}", { name: currentName })}
              </span>
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {trFormat(lang, "{count} use cases", { count: current.whenToUse.length })}
            </span>
          </button>
          {examplesOpen && (
            <ul className="p-4 space-y-2 text-xs text-muted-foreground leading-relaxed">
              {current.whenToUse.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <LiveIcon
                    name="check"
                    size={13}
                    scaleWithSystem={false}
                    className="text-primary shrink-0 mt-0.5"
                  />
                  <span className="text-foreground/90">{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Clean Bottom Prev / Next Links */}
      <div className="pt-6 border-t border-border/50 flex items-center justify-between text-xs">
        {prev ? (
          <RouteLink
            to={`/components/${prev.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <LiveIcon name="arrow-left" size={14} />
            <span>{tr(lang, prev.name)}</span>
          </RouteLink>
        ) : (
          <span />
        )}

        {next ? (
          <RouteLink
            to={`/components/${next.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>{tr(lang, next.name)}</span>
            <LiveIcon name="arrow-right" size={14} />
          </RouteLink>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
};
