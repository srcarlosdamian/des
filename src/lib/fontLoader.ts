export type FontFoundry = "google" | "fontshare" | "foundry" | "system";
export type SupportedHeadingWeight = "300" | "400" | "500" | "600" | "700" | "800";

const ALL_HEADING_WEIGHTS: SupportedHeadingWeight[] = [
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
];
const VALID_HEADING_WEIGHT_SET = new Set<string>(ALL_HEADING_WEIGHTS);

export type FontCategory =
  | "sans"
  | "grotesk"
  | "serif"
  | "display"
  | "humanist"
  | "handwriting"
  | "mono";

export interface FontEntry {
  name: string;
  foundry: FontFoundry;
  category: FontCategory;
  foundryLabel: string;
  featured: boolean;
  previewUrl: string | null;
  fullUrls: string[];
  weights?: SupportedHeadingWeight[];
  systemStack?: string;
}

export type RawSrc = "g" | "s" | "o" | "c" | "n";
export type RawFontTuple = [
  name: string,
  src: RawSrc,
  cat: FontCategory,
  ref: string,
  featured: 0 | 1,
  customLabel?: string
];

export function hydrateFontEntry(row: RawFontTuple): FontEntry {
  const [name, src, category, ref, featFlag, customLabel] = row;
  const featured = featFlag === 1;

  if (src === "n") {
    return {
      name,
      foundry: "system",
      category,
      foundryLabel: "System",
      featured,
      previewUrl: null,
      fullUrls: [],
      systemStack: ref,
    };
  }

  if (src === "c") {
    return {
      name,
      foundry: "foundry",
      category,
      foundryLabel: customLabel ?? "Open Foundry",
      featured,
      previewUrl: ref,
      fullUrls: [ref],
    };
  }

  if (src === "s") {
    const url = `https://api.fontshare.com/v2/css?f[]=${ref}&display=swap`;
    return {
      name,
      foundry: "fontshare",
      category,
      foundryLabel: "Fontshare",
      featured,
      previewUrl: url,
      fullUrls: [url],
    };
  }

  if (src === "o") {
    const [pkgId, weightsCsv] = ref.split(":");
    const weights = (weightsCsv ? weightsCsv.split(",") : ["400"]).filter(Boolean);
    const previewUrl = `https://cdn.jsdelivr.net/npm/@fontsource/${pkgId}/index.css`;
    const fullUrls =
      weights.length > 0
        ? weights.map((w) => `https://cdn.jsdelivr.net/npm/@fontsource/${pkgId}/${w}.css`)
        : [previewUrl];
    return {
      name,
      foundry: "foundry",
      category,
      foundryLabel: "Open Foundry",
      featured,
      previewUrl,
      fullUrls,
      weights: weights.filter((w): w is SupportedHeadingWeight =>
        VALID_HEADING_WEIGHT_SET.has(w)
      ),
    };
  }

  // Google Fonts ("g") with exact verified weight list
  const encoded = encodeURIComponent(name).replace(/%20/g, "+");
  const weightSuffix = ref && ref !== "400" ? `:wght@${ref}` : "";
  const url = `https://fonts.googleapis.com/css2?family=${encoded}${weightSuffix}&display=swap`;
  const parsedWeights = (ref ? ref.split(";") : ["400"]).filter(
    (w): w is SupportedHeadingWeight => VALID_HEADING_WEIGHT_SET.has(w)
  );
  return {
    name,
    foundry: "google",
    category,
    foundryLabel: "Google Fonts",
    featured,
    previewUrl: url,
    fullUrls: [url],
    weights: parsedWeights.length > 0 ? parsedWeights : ["400"],
  };
}

// Built-in preset and native system fonts required at startup without loading the full 2,210-entry catalog.
const BUILTIN_RAW_FONTS: RawFontTuple[] = [
  ["Inter", "g", "sans", "300;400;500;600;700;800", 1],
  ["Plus Jakarta Sans", "s", "sans", "plus-jakarta-sans@1", 1],
  ["DM Sans", "g", "sans", "300;400;500;600;700;800", 1],
  ["Sora", "s", "grotesk", "sora@1", 1],
  ["Archivo", "s", "grotesk", "archivo@1", 1],
  ["Space Grotesk", "s", "grotesk", "space-grotesk@1", 1],
  ["Figtree", "g", "sans", "300;400;500;600;700;800", 1],
  ["IBM Plex Sans", "g", "grotesk", "300;400;500;600;700", 1],
  ["Rubik", "g", "sans", "300;400;500;600;700;800", 1],
  ["Newsreader", "g", "serif", "300;400;500;600;700;800", 1],
  ["Playfair Display", "g", "serif", "400;500;600;700;800", 1],
  ["Source Serif 4", "g", "serif", "300;400;500;600;700;800", 1],
  ["JetBrains Mono", "s", "sans", "jet-brains-mono@1", 1],
  ["Cascadia Code", "g", "sans", "300;400;500;600;700", 1],
  ["IBM Plex Mono", "g", "mono", "300;400;500;600;700", 1],
  ["Space Mono", "g", "mono", "400;700", 1],
  [
    "Apple SF Pro",
    "n",
    "sans",
    "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif",
    0,
  ],
  ["Barlow", "g", "grotesk", "300;400;500;600;700;800", 0],
  ["Barlow Condensed", "g", "grotesk", "300;400;500;600;700;800", 0],
  ["Courier Prime", "g", "mono", "400;700", 0],
  ["DotGothic16", "g", "sans", "400", 0],
  ["Fredoka", "g", "sans", "300;400;500;600;700", 0],
  ["Google Sans", "g", "sans", "400;500;600;700", 0],
  ["Jost", "g", "sans", "300;400;500;600;700;800", 0],
  ["Noto Mono", "o", "mono", "noto-mono:400", 0],
  ["Press Start 2P", "g", "display", "400", 0],
  ["Roboto", "g", "sans", "300;400;500;600;700;800", 0],
  ["Roboto Mono", "g", "mono", "300;400;500;600;700", 0],
  ["Segoe UI", "n", "sans", "'Segoe UI', system-ui, -apple-system, sans-serif", 0],
  ["Share Tech Mono", "g", "mono", "400", 0],
  ["Silkscreen", "g", "display", "400;700", 0],
  [
    "System Mono",
    "n",
    "mono",
    "'SF Mono', SFMono-Regular, ui-monospace, Menlo, Consolas, monospace",
    0,
  ],
  [
    "System Serif",
    "n",
    "serif",
    "'New York', 'Iowan Old Style', 'Apple Garamond', Baskerville, Georgia, serif",
    0,
  ],
  [
    "System UI",
    "n",
    "sans",
    "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif",
    0,
  ],
  ["Tahoma", "n", "sans", "Tahoma, Geneva, 'MS Sans Serif', Verdana, sans-serif", 0],
  ["VT323", "g", "mono", "400", 0],
];

export const BUILTIN_FONT_ENTRIES: FontEntry[] = BUILTIN_RAW_FONTS.map(hydrateFontEntry);

const FONT_LOOKUP = new Map<string, FontEntry>(
  BUILTIN_FONT_ENTRIES.map((f) => [f.name.toLowerCase(), f])
);

const loadedFontUrls = new Set<string>();

export function registerFontEntries(entries: FontEntry[]): void {
  for (const entry of entries) {
    FONT_LOOKUP.set(entry.name.toLowerCase(), entry);
  }
}

export function hasFontEntry(fontName: string): boolean {
  const clean = fontName.trim();
  if (!clean) return true;
  return FONT_LOOKUP.has(clean.toLowerCase());
}

export function getFontStylesheetUrls(
  fontName: string,
  options?: { previewOnly?: boolean }
): string[] {
  const clean = fontName.trim();
  if (!clean) return [];
  const match = FONT_LOOKUP.get(clean.toLowerCase());
  if (match) {
    if (match.foundry === "system") return [];
    if (options?.previewOnly) {
      return match.previewUrl ? [match.previewUrl] : [];
    }
    return match.fullUrls;
  }
  const encoded = encodeURIComponent(clean).replace(/%20/g, "+");
  return [
    `https://fonts.googleapis.com/css2?family=${encoded}:wght@300;400;500;600;700;800&display=swap`,
  ];
}

export function getFontStylesheetUrl(fontName: string): string | null {
  return getFontStylesheetUrls(fontName)[0] ?? null;
}

export function ensureFontLoaded(
  fontName: string,
  options?: { previewOnly?: boolean }
): void {
  if (typeof document === "undefined") return;
  const urls = getFontStylesheetUrls(fontName, options);
  for (const url of urls) {
    if (!url || loadedFontUrls.has(url)) continue;
    loadedFontUrls.add(url);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
  }
}

export function getFontSupportedWeights(fontName: string): SupportedHeadingWeight[] {
  const entry = FONT_LOOKUP.get(fontName.trim().toLowerCase());
  if (entry?.weights && entry.weights.length > 0) {
    return entry.weights;
  }
  return ALL_HEADING_WEIGHTS;
}

export function getCssFontFamilyValue(
  fontName: string,
  fallback: "sans" | "serif" | "mono" = "sans"
): string {
  const clean = fontName.trim();
  const entry = FONT_LOOKUP.get(clean.toLowerCase());
  if (entry?.systemStack) {
    return entry.systemStack;
  }
  const cat = entry?.category ?? fallback;
  if (cat === "mono") {
    return `'${clean}', ui-monospace, SFMono-Regular, Menlo, monospace`;
  }
  if (cat === "serif") {
    return `'${clean}', Georgia, Cambria, 'Times New Roman', serif`;
  }
  return `'${clean}', ui-sans-serif, system-ui, -apple-system, sans-serif`;
}
