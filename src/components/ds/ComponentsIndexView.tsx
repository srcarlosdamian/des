import React, { useState } from "react";
import { ALL_CATALOG_ITEMS, type AtomicLevel } from "./CatalogRegistry";
import { LiveIcon } from "./LiveIcon";
import { RouteLink } from "@/lib/router";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { tr, trFormat } from "@/lib/i18n";

export const ComponentsIndexView: React.FC = () => {
  const { config } = useDesignSystem();
  const lang = config.language;
  const [atomicFilter, setAtomicFilter] = useState<"All" | AtomicLevel>("All");

  const filteredItems =
    atomicFilter === "All"
      ? ALL_CATALOG_ITEMS
      : ALL_CATALOG_ITEMS.filter((c) => c.atomic === atomicFilter);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
            {tr(lang, "Components")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {tr(lang, "Here you can find all the components available in the system.")}
          </p>
        </div>

        <div className="relative">
          <select
            value={atomicFilter}
            onChange={(e) =>
              setAtomicFilter(e.target.value as "All" | AtomicLevel)
            }
            aria-label={tr(lang, "Filter by atomic level")}
            className="h-8 pl-3 pr-8 rounded-control border border-input bg-background text-xs font-medium text-foreground appearance-none cursor-pointer"
          >
            <option value="All">
              {trFormat(lang, "All ({count})", { count: ALL_CATALOG_ITEMS.length })}
            </option>
            <option value="Atom">{tr(lang, "Atoms")}</option>
            <option value="Molecule">{tr(lang, "Molecules")}</option>
            <option value="Organism">{tr(lang, "Organisms")}</option>
          </select>
          <LiveIcon
            name="chevron-down"
            size={14}
            scaleWithSystem={false}
            className="text-muted-foreground absolute right-2.5 top-2 pointer-events-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-foreground">
          {atomicFilter === "All"
            ? tr(lang, "All Components")
            : tr(lang, `${atomicFilter}s`)}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
          {filteredItems.map((item) => (
            <RouteLink
              key={item.id}
              to={`/components/${item.id}`}
              className="text-sm text-foreground/90 hover:text-foreground hover:underline underline-offset-4 py-0.5 inline-flex items-center gap-2"
            >
              <span>{tr(lang, item.name)}</span>
            </RouteLink>
          ))}
        </div>
      </section>
    </div>
  );
};
