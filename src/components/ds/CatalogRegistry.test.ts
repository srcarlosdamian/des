import { describe, expect, it } from "vitest";
import {
  ALL_66_COMPONENTS,
  ALL_CATALOG_COMPONENTS,
  ALL_CATALOG_ITEMS,
  type AtomicLevel,
} from "@/components/ds/CatalogRegistry";

const VALID_ATOMIC_LEVELS: ReadonlySet<AtomicLevel> = new Set([
  "Atom",
  "Molecule",
  "Organism",
]);

describe("CatalogRegistry", () => {
  it("contains unique, non-empty component IDs and valid metadata for every catalog item", () => {
    expect(ALL_CATALOG_ITEMS.length).toBeGreaterThan(0);

    const seenIds = new Set<string>();
    for (const item of ALL_CATALOG_ITEMS) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(item.id).toMatch(/^[a-z0-9-]+$/);
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(item.name.trim().length).toBeGreaterThan(0);
      expect(VALID_ATOMIC_LEVELS.has(item.atomic)).toBe(true);
      expect(item.shortDesc.trim().length).toBeGreaterThan(0);
      expect(item.whenToUse.length).toBeGreaterThan(0);
      for (const usage of item.whenToUse) {
        expect(usage.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps ALL_CATALOG_COMPONENTS in sync with ALL_CATALOG_ITEMS", () => {
    expect(ALL_CATALOG_COMPONENTS.length).toBe(ALL_CATALOG_ITEMS.length);
    expect(ALL_CATALOG_COMPONENTS.map((c) => c.id)).toEqual(
      ALL_CATALOG_ITEMS.map((c) => c.id)
    );
    expect(ALL_CATALOG_COMPONENTS.map((c) => c.group)).toEqual(
      ALL_CATALOG_ITEMS.map((c) => c.atomic)
    );
    // Deprecated alias stays identical to ALL_CATALOG_COMPONENTS
    expect(ALL_66_COMPONENTS).toBe(ALL_CATALOG_COMPONENTS);
  });
});
