import type { CatalogItem } from "@/components/ds/CatalogRegistry";
import type { DesignSystemConfig } from "@/context/DesignSystemContext";

export type SnippetId = CatalogItem["id"];

export type SnippetDomain =
  | "form-controls"
  | "overlays-menus"
  | "layout-feedback"
  | "data-ai";

export type SnippetFormat = "tsx" | "html";

export type SnippetBuilder = (config: DesignSystemConfig) => string;

/**
 * Formats a generated React TSX snippet for the requested output tab.
 * For "html", extracts the returned markup and converts standard JSX attribute names to HTML.
 */
export function formatSnippet(
  tsxCode: string,
  format: SnippetFormat,
  meta?: { name?: string; systemName?: string }
): string {
  if (format === "tsx") {
    return tsxCode;
  }

  const returnMatch = tsxCode.match(/return \(\n([\s\S]*)\n  \);\n\}$/);
  const rawBody = returnMatch ? returnMatch[1] : tsxCode;
  const htmlBody = rawBody
    .replace(/^ {4}/gm, "")
    .replace(/\bclassName=/g, "class=")
    .replace(/\bhtmlFor=/g, "for=")
    .replace(/\breadOnly\b/g, "readonly")
    .replace(/\bdefaultValue=/g, "value=")
    .replace(/\bdefaultChecked\b/g, "checked")
    .replace(/\btabIndex=\{(-?\d+)\}/g, 'tabindex="$1"');

  const headerParts = [meta?.name, meta?.systemName].filter(Boolean);
  const header = headerParts.length > 0 ? `<!-- ${headerParts.join(" · ")} -->\n` : "";
  return `${header}${htmlBody}`;
}

type DomainBuilderMap = Partial<Record<SnippetId, SnippetBuilder>>;

const CHUNK_ERROR_RE =
  /failed to fetch dynamically imported module|importing a module script failed|loading chunk|loading css chunk/i;

export class SnippetLoadError extends Error {
  readonly domain: SnippetDomain;
  readonly isChunkError: boolean;

  constructor(domain: SnippetDomain, message: string, isChunkError: boolean) {
    super(message);
    this.name = "SnippetLoadError";
    this.domain = domain;
    this.isChunkError = isChunkError;
  }
}

/**
 * Compile-time exhaustive manifest mapping every CatalogItem["id"] to its lazy-loaded
 * domain chunk. Adding a new component to ALL_CATALOG_ITEMS without adding it here
 * will fail TypeScript compilation.
 */
export const SNIPPET_MANIFEST: Record<SnippetId, SnippetDomain> = {
  // Form Controls (14)
  button: "form-controls",
  calendar: "form-controls",
  checkbox: "form-controls",
  combobox: "form-controls",
  "date-picker": "form-controls",
  input: "form-controls",
  label: "form-controls",
  "native-select": "form-controls",
  "radio-group": "form-controls",
  select: "form-controls",
  slider: "form-controls",
  switch: "form-controls",
  textarea: "form-controls",
  toggle: "form-controls",

  // Overlays & Menus (13)
  "alert-dialog": "overlays-menus",
  command: "overlays-menus",
  "context-menu": "overlays-menus",
  dialog: "overlays-menus",
  drawer: "overlays-menus",
  "dropdown-menu": "overlays-menus",
  "hover-card": "overlays-menus",
  menubar: "overlays-menus",
  "navigation-menu": "overlays-menus",
  popover: "overlays-menus",
  sheet: "overlays-menus",
  toast: "overlays-menus",
  tooltip: "overlays-menus",

  // Layout & Feedback (21)
  accordion: "layout-feedback",
  alert: "layout-feedback",
  "aspect-ratio": "layout-feedback",
  avatar: "layout-feedback",
  badge: "layout-feedback",
  breadcrumb: "layout-feedback",
  card: "layout-feedback",
  collapsible: "layout-feedback",
  empty: "layout-feedback",
  item: "layout-feedback",
  kbd: "layout-feedback",
  pagination: "layout-feedback",
  progress: "layout-feedback",
  resizable: "layout-feedback",
  "scroll-area": "layout-feedback",
  separator: "layout-feedback",
  sidebar: "layout-feedback",
  skeleton: "layout-feedback",
  spinner: "layout-feedback",
  tabs: "layout-feedback",
  typography: "layout-feedback",

  // Data & AI (8)
  attachment: "data-ai",
  chart: "data-ai",
  "code-block": "data-ai",
  marker: "data-ai",
  message: "data-ai",
  questionnaire: "data-ai",
  table: "data-ai",
  trace: "data-ai",
};

const DOMAIN_LOADERS: Record<SnippetDomain, () => Promise<DomainBuilderMap>> = {
  "form-controls": async () => (await import("./formControls")).formControlSnippets,
  "overlays-menus": async () => (await import("./overlaysMenus")).overlayMenuSnippets,
  "layout-feedback": async () => (await import("./layoutFeedback")).layoutFeedbackSnippets,
  "data-ai": async () => (await import("./dataAi")).dataAiSnippets,
};

const domainCache = new Map<SnippetDomain, DomainBuilderMap>();
const inflightLoads = new Map<SnippetDomain, Promise<DomainBuilderMap>>();

async function importDomainWithRetry(domain: SnippetDomain): Promise<DomainBuilderMap> {
  try {
    return await DOMAIN_LOADERS[domain]();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isChunkError = CHUNK_ERROR_RE.test(msg);

    // Match stale-deployment resilience in src/lib/utils.ts: refresh page cache and retry once.
    if (isChunkError && typeof window !== "undefined") {
      try {
        await fetch(window.location.href, { cache: "reload" }).catch(() => {});
        return await DOMAIN_LOADERS[domain]();
      } catch (retryErr) {
        const retryMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
        throw new SnippetLoadError(domain, retryMsg, true);
      }
    }

    throw new SnippetLoadError(domain, msg, isChunkError);
  }
}

export function getCachedSnippetBuilder(id: SnippetId): SnippetBuilder | null {
  const domain = SNIPPET_MANIFEST[id];
  return domainCache.get(domain)?.[id] ?? null;
}

export async function loadSnippetBuilder(id: SnippetId): Promise<SnippetBuilder> {
  const domain = SNIPPET_MANIFEST[id];
  const cached = domainCache.get(domain);
  if (cached?.[id]) {
    return cached[id]!;
  }

  let promise = inflightLoads.get(domain);
  if (!promise) {
    promise = importDomainWithRetry(domain)
      .then((builders) => {
        domainCache.set(domain, builders);
        inflightLoads.delete(domain);
        return builders;
      })
      .catch((err) => {
        inflightLoads.delete(domain);
        throw err;
      });
    inflightLoads.set(domain, promise);
  }

  const builders = await promise;
  const builder = builders[id];
  if (!builder) {
    throw new SnippetLoadError(domain, `Missing snippet builder for "${id}"`, false);
  }
  return builder;
}

export async function buildComponentSnippetAsync(
  id: SnippetId,
  config: DesignSystemConfig
): Promise<string> {
  const builder = await loadSnippetBuilder(id);
  return builder(config);
}

export function clearSnippetCache(): void {
  domainCache.clear();
  inflightLoads.clear();
}

export type { PortableTokens } from "./tokens";
