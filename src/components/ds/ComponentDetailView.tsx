import React, { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { Badge } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { RouteLink } from "@/lib/router";
import { copyToClipboard, lazyWithReload } from "@/lib/utils";

const CatalogPart1 = lazyWithReload(() =>
  import("./CatalogPart1").then((m) => ({ default: m.CatalogPart1 }))
);
const CatalogPart2 = lazyWithReload(() =>
  import("./CatalogPart2").then((m) => ({ default: m.CatalogPart2 }))
);
const CatalogPart3 = lazyWithReload(() =>
  import("./CatalogPart3").then((m) => ({ default: m.CatalogPart3 }))
);
const CatalogPart4 = lazyWithReload(() =>
  import("./CatalogPart4").then((m) => ({ default: m.CatalogPart4 }))
);

function buildComponentSnippet(id: string, name: string, systemName: string): string {
  const tag = name.replace(/[^a-zA-Z0-9]/g, "") || "Component";
  return `// ${name} · ${systemName} Design System
import { ${tag} } from "@/components/ui/${id}";

export function Example${tag}() {
  return (
    <${tag} className="rounded-control border-control" />
  );
}`;
}

export const ComponentDetailView: React.FC<{ slug: string }> = ({ slug }) => {
  const { config } = useDesignSystem();
  const [copied, setCopied] = useState(false);
  const [snippetOpen, setSnippetOpen] = useState(false);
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
        <Badge variant="muted">404 · Not found</Badge>
        <h1 className="ds-heading text-2xl sm:text-3xl text-foreground">
          Component “{slug}” not found
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          This component slug does not exist in the 59-component Des catalog.
        </p>
        <div className="pt-2">
          <RouteLink to="/components">
            <Button size="sm" variant="default">
              <LiveIcon name="arrow-left" size={14} />
              <span>Browse all components</span>
            </Button>
          </RouteLink>
        </div>
      </div>
    );
  }

  const snippet = buildComponentSnippet(current.id, current.name, config.systemName);

  const handleCopySnippet = async () => {
    await copyToClipboard(snippet);
    setCopied(true);
    toast.success(`Copied ${current.name} snippet`);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
              {current.name}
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
              {current.atomic}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{current.shortDesc}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-1">
          {prev && (
            <RouteLink
              to={`/components/${prev.id}`}
              title={prev.name}
              className="h-8 w-8 rounded-control bg-muted hover:bg-accent flex items-center justify-center text-foreground transition-colors"
            >
              <LiveIcon name="arrow-left" size={14} />
            </RouteLink>
          )}
          {next && (
            <RouteLink
              to={`/components/${next.id}`}
              title={next.name}
              className="h-8 w-8 rounded-control bg-muted hover:bg-accent flex items-center justify-center text-foreground transition-colors"
            >
              <LiveIcon name="arrow-right" size={14} />
            </RouteLink>
          )}
        </div>
      </div>

      {/* Live Interactive Component Stage */}
      <Suspense
        fallback={
          <div className="py-12 text-xs text-muted-foreground font-mono">
            Loading component preview...
          </div>
        }
      >
        <div>
          <CatalogPart1 visibleIds={visibleSet} />
          <CatalogPart2 visibleIds={visibleSet} />
          <CatalogPart3 visibleIds={visibleSet} />
          <CatalogPart4 visibleIds={visibleSet} />
        </div>
      </Suspense>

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
            <span>Usage · {current.id}.tsx</span>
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
            <span>{copied ? "Copied" : "Copy"}</span>
          </Button>
        </div>
        {snippetOpen && (
          <pre className="p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
            <code>{snippet}</code>
          </pre>
        )}
      </div>

      {/* Clean Bottom Prev / Next Links */}
      <div className="pt-6 border-t border-border/50 flex items-center justify-between text-xs">
        {prev ? (
          <RouteLink
            to={`/components/${prev.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <LiveIcon name="arrow-left" size={14} />
            <span>{prev.name}</span>
          </RouteLink>
        ) : (
          <span />
        )}

        {next ? (
          <RouteLink
            to={`/components/${next.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>{next.name}</span>
            <LiveIcon name="arrow-right" size={14} />
          </RouteLink>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
};
