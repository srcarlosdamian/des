import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { Badge } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { RouteLink } from "@/lib/router";
import { copyToClipboard } from "@/lib/utils";
import { tr, trFormat } from "@/lib/i18n";
import {
  formatSnippet,
  getCachedSnippetBuilder,
  loadSnippetBuilder,
  type SnippetBuilder,
  type SnippetFormat,
} from "@/lib/snippets";
import { CatalogPart1 } from "./CatalogPart1";
import { CatalogPart2 } from "./CatalogPart2";
import { CatalogPart3 } from "./CatalogPart3";
import { CatalogPart4 } from "./CatalogPart4";

export const ComponentDetailView: React.FC<{ slug: string }> = ({ slug }) => {
  const { config } = useDesignSystem();
  const lang = config.language;
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [snippetFormat, setSnippetFormat] = useState<SnippetFormat>("tsx");
  const [examplesOpen, setExamplesOpen] = useState(false);
  const index = ALL_CATALOG_ITEMS.findIndex((c) => c.id === slug);
  const current = index >= 0 ? ALL_CATALOG_ITEMS[index] : null;
  const prev = index > 0 ? ALL_CATALOG_ITEMS[index - 1] : null;
  const next =
    index >= 0 && index < ALL_CATALOG_ITEMS.length - 1
      ? ALL_CATALOG_ITEMS[index + 1]
      : null;

  const [loadedBuilder, setLoadedBuilder] = useState<{
    id: string;
    builder: SnippetBuilder;
  } | null>(() => {
    if (!current) return null;
    const cached = getCachedSnippetBuilder(current.id);
    return cached ? { id: current.id, builder: cached } : null;
  });
  const [loadingSnippet, setLoadingSnippet] = useState(false);
  const [snippetError, setSnippetError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const visibleSet = useMemo(
    () => (current ? new Set([current.id]) : new Set<string>()),
    [current]
  );

  // Sync cached builder or reset error when switching components
  useEffect(() => {
    if (!current) {
      setLoadedBuilder(null);
      setSnippetError(null);
      setLoadingSnippet(false);
      return;
    }
    const cached = getCachedSnippetBuilder(current.id);
    setLoadedBuilder(cached ? { id: current.id, builder: cached } : null);
    setSnippetError(null);
  }, [current]);

  // Lazy-load snippet chunk on demand when the Usage panel is expanded
  useEffect(() => {
    if (!current || !snippetOpen) return;
    const cached = getCachedSnippetBuilder(current.id);
    if (cached) {
      setLoadedBuilder({ id: current.id, builder: cached });
      setSnippetError(null);
      setLoadingSnippet(false);
      return;
    }

    let cancelled = false;
    setLoadingSnippet(true);
    setSnippetError(null);

    loadSnippetBuilder(current.id)
      .then((builder) => {
        if (cancelled) return;
        setLoadedBuilder({ id: current.id, builder });
        setLoadingSnippet(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSnippetError("Could not load this code snippet. Check your connection and try again.");
        setLoadingSnippet(false);
      });

    return () => {
      cancelled = true;
    };
  }, [current, snippetOpen, retryCount]);

  const activeBuilder = useMemo(() => {
    if (!current) return null;
    if (loadedBuilder?.id === current.id) return loadedBuilder.builder;
    return getCachedSnippetBuilder(current.id);
  }, [current, loadedBuilder]);

  const snippet = useMemo(() => {
    if (!activeBuilder || !current) return null;
    return formatSnippet(activeBuilder(config), snippetFormat, {
      name: current.name,
      systemName: config.systemName,
    });
  }, [activeBuilder, config, current, snippetFormat]);

  const handleCopySnippet = useCallback(async () => {
    if (!current || copying) return;
    setCopying(true);
    try {
      const builder = activeBuilder ?? (await loadSnippetBuilder(current.id));
      setLoadedBuilder({ id: current.id, builder });
      setSnippetError(null);
      const code = formatSnippet(builder(config), snippetFormat, {
        name: current.name,
        systemName: config.systemName,
      });
      await copyToClipboard(code);
      setCopied(true);
      toast.success(`Copied ${current.name} (${snippetFormat.toUpperCase()})`);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      const message = `Failed to load ${current.name} snippet. Check your connection and try again.`;
      setSnippetError(message);
      toast.error(message, {
        action: {
          label: "Retry",
          onClick: () => {
            void handleCopySnippet();
          },
        },
      });
    } finally {
      setCopying(false);
    }
  }, [activeBuilder, config, copying, current, snippetFormat]);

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

  const currentName = tr(lang, current.name);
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
            disabled={copying}
            onClick={(e) => {
              e.stopPropagation();
              void handleCopySnippet();
            }}
          >
            <LiveIcon name={copied ? "check" : "copy"} size={13} />
            <span>{copying ? tr(lang, "Loading...") : tr(lang, copied ? "Copied" : "Copy")}</span>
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
            {loadingSnippet && !snippet ? (
              <div className="p-4 text-xs font-mono text-muted-foreground">
                Loading {current.name} snippet...
              </div>
            ) : snippetError && !snippet ? (
              <div className="p-4 flex items-center justify-between gap-3 text-xs">
                <span className="text-destructive">{snippetError}</span>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setRetryCount((c) => c + 1)}
                >
                  Retry
                </Button>
              </div>
            ) : snippet ? (
              <pre className="p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
                <code>{snippet}</code>
              </pre>
            ) : null}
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
