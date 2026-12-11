import React, { useMemo } from "react";
import { ALL_CATALOG_ITEMS } from "./CatalogRegistry";
import { CatalogPart1 } from "./CatalogPart1";
import { CatalogPart2 } from "./CatalogPart2";
import { CatalogPart3 } from "./CatalogPart3";
import { CatalogPart4 } from "./CatalogPart4";
import { DisplayOrganismDemo } from "./DisplayOrganismDemo";
import { Badge } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { RouteLink } from "@/lib/router";

export const ComponentDetailView: React.FC<{ slug: string }> = ({ slug }) => {
  const { config } = useDesignSystem();
  const index = ALL_CATALOG_ITEMS.findIndex((c) => c.id === slug);
  const current = index >= 0 ? ALL_CATALOG_ITEMS[index] : ALL_CATALOG_ITEMS[0];
  const prev = index > 0 ? ALL_CATALOG_ITEMS[index - 1] : null;
  const next =
    index >= 0 && index < ALL_CATALOG_ITEMS.length - 1
      ? ALL_CATALOG_ITEMS[index + 1]
      : null;

  const visibleSet = useMemo(() => new Set([current.id]), [current.id]);

  return (
    <div className="space-y-8">
      {/* Header matching shadcn component page: Title + short 1-line desc + prev/next URL arrows */}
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
      <div>
        <CatalogPart1 visibleIds={visibleSet} />
        <CatalogPart2 visibleIds={visibleSet} />
        <DisplayOrganismDemo visibleIds={visibleSet} />
        <CatalogPart3 visibleIds={visibleSet} />
        <CatalogPart4 visibleIds={visibleSet} />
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
