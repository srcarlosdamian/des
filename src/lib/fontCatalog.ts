export {
  BUILTIN_FONT_ENTRIES,
  ensureFontLoaded,
  getCssFontFamilyValue,
  getFontStylesheetUrl,
  getFontStylesheetUrls,
  getFontSupportedWeights,
  hasFontEntry,
  hydrateFontEntry,
  registerFontEntries,
  type FontCategory,
  type FontEntry,
  type FontFoundry,
  type RawFontTuple,
  type RawSrc,
  type SupportedHeadingWeight,
} from "./fontLoader";

import type { FontEntry } from "./fontLoader";

let catalogPromise: Promise<FontEntry[]> | null = null;

export function loadFontCatalog(): Promise<FontEntry[]> {
  if (!catalogPromise) {
    catalogPromise = import("./fontCatalogData").then((m) => m.FONT_CATALOG);
  }
  return catalogPromise;
}
