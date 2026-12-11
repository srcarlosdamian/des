import React, { useState } from "react";
import { ALL_CATALOG_ITEMS, type AtomicLevel } from "./CatalogRegistry";
import { LiveIcon } from "./LiveIcon";
import { RouteLink } from "@/lib/router";

export const ComponentsIndexView: React.FC = () => {
  const [atomicFilter, setAtomicFilter] = useState<"All" | AtomicLevel>("All");

  const newItems = ALL_CATALOG_ITEMS.filter((c) => c.isNew);
  const filteredItems =
    atomicFilter === "All"
      ? ALL_CATALOG_ITEMS
      : ALL_CATALOG_ITEMS.filter((c) => c.atomic === atomicFilter);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="ds-heading text-3xl sm:text-4xl text-foreground">
            Components
          </h1>
          <p className="text-sm text-muted-foreground">
            Here you can find all the components available in the system.
          </p>
        </div>

        <div className="relative">
          <select
            value={atomicFilter}
            onChange={(e) =>
              setAtomicFilter(e.target.value as "All" | AtomicLevel)
            }
            aria-label="Filter by atomic level"
            className="h-8 pl-3 pr-8 rounded-control border border-input bg-background text-xs font-medium text-foreground appearance-none cursor-pointer"
          >
            <option value="All">All ({ALL_CATALOG_ITEMS.length})</option>
            <option value="Atom">Atoms</option>
            <option value="Molecule">Molecules</option>
            <option value="Organism">Organisms</option>
          </select>
          <LiveIcon
            name="chevron-down"
            size={14}
            scaleWithSystem={false}
            className="text-muted-foreground absolute right-2.5 top-2 pointer-events-none"
          />
        </div>
      </div>

      {atomicFilter === "All" && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-foreground">
            New Components
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
            {newItems.map((item) => (
              <RouteLink
                key={item.id}
                to={`/components/${item.id}`}
                className="text-sm text-foreground hover:underline underline-offset-4 py-0.5 inline-flex items-center gap-2"
              >
                <span>{item.name}</span>
              </RouteLink>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-foreground">
          {atomicFilter === "All" ? "All Components" : `${atomicFilter}s`}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-4">
          {filteredItems.map((item) => (
            <RouteLink
              key={item.id}
              to={`/components/${item.id}`}
              className="text-sm text-foreground/90 hover:text-foreground hover:underline underline-offset-4 py-0.5 inline-flex items-center gap-2"
            >
              <span>{item.name}</span>
              {item.isNew && (
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary shrink-0" />
              )}
            </RouteLink>
          ))}
        </div>
      </section>
    </div>
  );
};
