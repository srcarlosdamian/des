const CACHE_KEY = "des_es_translate_cache_v1";
const DELIM = "\n⟦D9⟧\n";

interface TextNodeRecord {
  sourceEn: string;
  appliedEs: string | null;
}

const textNodeStateMap = new WeakMap<Text, TextNodeRecord>();
let translationCache: Record<string, string> = {};
let cacheLoaded = false;
let activeObserver: MutationObserver | null = null;
let observerTimer: number | null = null;
let translatingNow = false;
let translationEpoch = 0;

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

export function getCachedSpanishTranslation(text: string): string | undefined {
  loadCache();
  return translationCache[text.trim()];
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
      'code, pre, kbd, script, style, textarea, input, select, svg, [translate="no"], [data-no-translate], .notranslate, .font-mono'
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
    /^(px|rem|em|deg|ms|KB|MB|px\b|\d+px|\d+rem|#([0-9a-fA-F]{3,8}))$/i.test(trimmed)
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
  const joined = texts.join(DELIM);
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
  if (parts.length !== texts.length) {
    // Fallback: translate individually if delimiter count drifted
    const out: string[] = [];
    for (const single of texts) {
      const r = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(
          single
        )}`
      );
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const t = Array.isArray(d?.[0])
        ? d[0].map((s: unknown[]) => (typeof s?.[0] === "string" ? s[0] : "")).join("")
        : single;
      out.push(t || single);
    }
    return out;
  }
  return parts;
}

export async function translatePageToSpanish(): Promise<number> {
  loadCache();
  if (translatingNow) return 0;
  translatingNow = true;
  const epoch = translationEpoch;
  try {
    const nodes = collectTextNodes();
    const missingSet = new Set<string>();

    for (const node of nodes) {
      const current = node.nodeValue ?? "";
      const existing = textNodeStateMap.get(node);
      let record: TextNodeRecord;
      if (existing && existing.appliedEs !== null && current === existing.appliedEs) {
        record = existing;
      } else {
        record = { sourceEn: current, appliedEs: null };
        textNodeStateMap.set(node, record);
      }

      const key = record.sourceEn.trim();
      if (!translationCache[key]) {
        missingSet.add(key);
      }
    }

    const missing = Array.from(missingSet);
    const BATCH_SIZE = 20;
    let cacheDirty = false;
    try {
      for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        if (epoch !== translationEpoch) return 0;
        const chunk = missing.slice(i, i + BATCH_SIZE);
        const translated = await fetchSpanishBatch(chunk);
        chunk.forEach((orig, idx) => {
          const t = translated[idx]?.trim();
          if (t) {
            translationCache[orig] = t;
            cacheDirty = true;
          }
        });
      }
    } finally {
      if (cacheDirty) {
        saveCache();
      }
    }

    if (epoch !== translationEpoch) return 0;

    for (const node of nodes) {
      const record = textNodeStateMap.get(node);
      if (!record) continue;
      const current = node.nodeValue ?? "";
      // Guard against concurrent React updates while async fetches were in flight
      if (record.appliedEs !== null && current !== record.appliedEs) {
        record.sourceEn = current;
        record.appliedEs = null;
        continue;
      }
      if (record.appliedEs === null && current !== record.sourceEn) {
        record.sourceEn = current;
        continue;
      }
      const key = record.sourceEn.trim();
      const translatedText = translationCache[key];
      if (translatedText) {
        const leading = record.sourceEn.match(/^\s*/)?.[0] ?? "";
        const trailing = record.sourceEn.match(/\s*$/)?.[0] ?? "";
        const nextValue = `${leading}${translatedText}${trailing}`;
        if (node.nodeValue !== nextValue) {
          node.nodeValue = nextValue;
        }
        record.appliedEs = nextValue;
      }
    }

    // Drain synchronous mutation records caused by our own node.nodeValue writes
    activeObserver?.takeRecords();
    return nodes.length;
  } finally {
    translatingNow = false;
  }
}

export function restoreOriginalEnglish() {
  translationEpoch += 1;
  stopAutoTranslateObserver();
  if (typeof document === "undefined") return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const record = textNodeStateMap.get(textNode);
    if (record) {
      if (record.appliedEs !== null && textNode.nodeValue === record.appliedEs) {
        textNode.nodeValue = record.sourceEn;
      }
      textNodeStateMap.delete(textNode);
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
      void translatePageToSpanish().catch(() => {
        // Background observer pass failed; keep UI stable without unhandled rejections
      });
    }, 320);
  });
  activeObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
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
