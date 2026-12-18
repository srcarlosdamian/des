const CACHE_KEY = "des_es_translate_cache_v2";
const DELIM = "\n⟦D9⟧\n";

const TECHNICAL_TERMS = [
  "Design System",
  "Hover Card",
  "Alert Dialog",
  "Aspect Ratio",
  "Code Block",
  "Context Menu",
  "Date Picker",
  "Dropdown Menu",
  "Native Select",
  "Navigation Menu",
  "Radio Group",
  "Scroll Area",
  "Accordion",
  "Alert",
  "Attachment",
  "Avatar",
  "Badge",
  "Breadcrumb",
  "Button",
  "Calendar",
  "Card",
  "Chart",
  "Checkbox",
  "Collapsible",
  "Combobox",
  "Command",
  "Dialog",
  "Drawer",
  "Empty",
  "Input",
  "Item",
  "Kbd",
  "Label",
  "Marker",
  "Menubar",
  "Message",
  "Pagination",
  "Popover",
  "Progress",
  "Questionnaire",
  "Resizable",
  "Select",
  "Separator",
  "Sheet",
  "Sidebar",
  "Skeleton",
  "Slider",
  "Spinner",
  "Switch",
  "Table",
  "Tabs",
  "Textarea",
  "Toast",
  "Toggle",
  "Tooltip",
  "Trace",
  "Typography",
  "Primary",
  "Secondary",
  "Tertiary",
  "Neutral",
  "Destructive",
  "Tokens",
  "Token",
  "Presets",
  "Preset",
  "Tailwind",
  "shadcn",
  "Figma",
  "DESIGN.md",
  "React",
  "HTML",
  "CSS",
  "JSON",
  "TypeScript",
  "Lucide",
  "WCAG",
  "OLED",
  "Tonal",
  "Outline",
  "Ghost",
  "Solid",
  "Matte",
  "Glass",
  "Liquid",
  "Glossy",
  "Hairline",
  "Dark Mode",
  "Light Mode",
];

const EXACT_TECHNICAL_RE = new RegExp(
  `^(?:${TECHNICAL_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}|\\.uid|AAA|AA|L[0-6])$`,
  "i"
);

const INLINE_TECHNICAL_RE = new RegExp(
  `\\b(${TECHNICAL_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`,
  "g"
);

function maskTechnicalTerms(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const masked = text.replace(INLINE_TECHNICAL_RE, (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `⟦T${idx}⟧`;
  });
  return { masked, tokens };
}

function unmaskTechnicalTerms(text: string, tokens: string[]): string {
  if (tokens.length === 0) return text;
  return text.replace(/⟦\s*T\s*(\d+)\s*⟧/g, (full, idxStr) => {
    const idx = Number(idxStr);
    return tokens[idx] ?? full;
  });
}

const originalTextMap = new WeakMap<Text, string>();
let translationCache: Record<string, string> = {};
let cacheLoaded = false;
let activeObserver: MutationObserver | null = null;
let observerTimer: number | null = null;
let translatingNow = false;

function loadCache() {
  if (cacheLoaded || typeof window === "undefined") return;
  cacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        translationCache = parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
}

function saveCache() {
  if (typeof window === "undefined") return;
  try {
    const entries = Object.entries(translationCache);
    if (entries.length > 1500) {
      translationCache = Object.fromEntries(entries.slice(-1200));
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(translationCache));
  } catch {
    // ignore storage errors
  }
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (
    el.closest(
      'code, pre, kbd, script, style, textarea, input, select, svg, [translate="no"], .notranslate, .font-mono'
    )
  ) {
    return true;
  }
  return false;
}

function isTranslatableText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 2) return false;
  // Skip pure numbers, units, hex colors, shortcuts, punctuation
  if (
    /^[\s\d.,:%#/\-·•—→←↑↓⌘⇧⌥⌃✓✗$€£¥+*()[\]{}|<>~`"']+$/.test(trimmed) ||
    /^(px|rem|em|deg|ms|KB|MB|px\b|\d+px|\d+rem|#([0-9a-fA-F]{3,8}))$/i.test(trimmed) ||
    EXACT_TECHNICAL_RE.test(trimmed)
  ) {
    return false;
  }
  return /[a-zA-Z]{2,}/.test(trimmed);
}

function collectTextNodes(): Text[] {
  if (typeof document === "undefined") return [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const val = textNode.nodeValue ?? "";
    if (!shouldSkipElement(textNode.parentElement) && isTranslatableText(val)) {
      nodes.push(textNode);
    }
    node = walker.nextNode();
  }
  return nodes;
}

async function fetchSpanishBatch(texts: string[]): Promise<string[]> {
  const maskedEntries = texts.map((t) => maskTechnicalTerms(t));
  const maskedTexts = maskedEntries.map((m) => m.masked);
  const joined = maskedTexts.join(DELIM);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(
    joined
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const translatedFull = Array.isArray(data?.[0])
    ? data[0].map((seg: unknown[]) => (typeof seg?.[0] === "string" ? seg[0] : "")).join("")
    : "";
  const parts = translatedFull.split(/\n?\s*⟦\s*D9\s*⟧\s*\n?/);
  if (parts.length !== maskedTexts.length) {
    // Fallback: translate individually if delimiter count drifted
    const out: string[] = [];
    for (let i = 0; i < maskedTexts.length; i++) {
      const single = maskedTexts[i];
      const tokens = maskedEntries[i].tokens;
      try {
        const r = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(
            single
          )}`
        );
        const d = await r.json();
        const t = Array.isArray(d?.[0])
          ? d[0].map((s: unknown[]) => (typeof s?.[0] === "string" ? s[0] : "")).join("")
          : single;
        out.push(unmaskTechnicalTerms(t || single, tokens));
      } catch {
        out.push(texts[i]);
      }
    }
    return out;
  }
  return parts.map((p: string, idx: number) =>
    unmaskTechnicalTerms(p, maskedEntries[idx].tokens)
  );
}

export async function translatePageToSpanish(): Promise<number> {
  loadCache();
  if (translatingNow) return 0;
  translatingNow = true;
  try {
    const nodes = collectTextNodes();
    const missingSet = new Set<string>();

    for (const node of nodes) {
      const current = node.nodeValue ?? "";
      const original = originalTextMap.get(node) ?? current;
      if (!originalTextMap.has(node)) {
        originalTextMap.set(node, current);
      }
      const key = original.trim();
      if (translationCache[key]) {
        const leading = original.match(/^\s*/)?.[0] ?? "";
        const trailing = original.match(/\s*$/)?.[0] ?? "";
        node.nodeValue = `${leading}${translationCache[key]}${trailing}`;
      } else {
        missingSet.add(key);
      }
    }

    const missing = Array.from(missingSet);
    const BATCH_SIZE = 20;
    for (let i = 0; i < missing.length; i += BATCH_SIZE) {
      const chunk = missing.slice(i, i + BATCH_SIZE);
      try {
        const translated = await fetchSpanishBatch(chunk);
        chunk.forEach((orig, idx) => {
          const t = translated[idx]?.trim();
          if (t) translationCache[orig] = t;
        });
      } catch {
        // Ignore network error for this batch
      }
    }

    if (missing.length > 0) {
      saveCache();
      for (const node of nodes) {
        const original = originalTextMap.get(node);
        if (!original) continue;
        const key = original.trim();
        if (translationCache[key]) {
          const leading = original.match(/^\s*/)?.[0] ?? "";
          const trailing = original.match(/\s*$/)?.[0] ?? "";
          node.nodeValue = `${leading}${translationCache[key]}${trailing}`;
        }
      }
    }
    return nodes.length;
  } finally {
    translatingNow = false;
  }
}

export function restoreOriginalEnglish() {
  stopAutoTranslateObserver();
  if (typeof document === "undefined") return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const orig = originalTextMap.get(textNode);
    if (orig !== undefined) {
      textNode.nodeValue = orig;
    }
    node = walker.nextNode();
  }
}

export function startAutoTranslateObserver() {
  if (typeof document === "undefined") return;
  stopAutoTranslateObserver();
  activeObserver = new MutationObserver(() => {
    if (translatingNow) return;
    if (observerTimer) window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(() => {
      void translatePageToSpanish();
    }, 320);
  });
  activeObserver.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

export function stopAutoTranslateObserver() {
  if (observerTimer) {
    window.clearTimeout(observerTimer);
    observerTimer = null;
  }
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }
}
