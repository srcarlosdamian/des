import React, { useEffect, useState } from "react";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { cn } from "@/lib/utils";

interface InspectInfo {
  badge: string;
  title?: string;
  desc: string;
  meta?: string;
}

const SIDEBAR_TIPS: { match: RegExp; badge: string; tip: string }[] = [
  {
    match: /preset|skin|theme/i,
    badge: "Studio · Presets",
    tip: "Applies a full starter skin. Tip: tweak any control below to customize.",
  },
  {
    match: /color usage|accent|harmony|role/i,
    badge: "Studio · Colors",
    tip: "Balances accent vs neutral ratio. Tip: Minimal (~10%) keeps UI clean like Linear.",
  },
  {
    match: /primary|secondary|tertiary|neutral|gradient/i,
    badge: "Studio · Palette",
    tip: "Tunes brand/neutral scales & gradients across CTAs, badges, and focus rings.",
  },
  {
    match: /typography|font|weight|tracking|size|case/i,
    badge: "Studio · Typography",
    tip: "Updates display, body, and mono fonts, weights, and casing across all components.",
  },
  {
    match: /surface|tone|brightness|canvas|card/i,
    badge: "Studio · Surfaces",
    tip: "Adjusts canvas vs card contrast. Tip: pair flat matte cards with subtle fill steps.",
  },
  {
    match: /border|contrast|stroke/i,
    badge: "Studio · Borders",
    tip: "Controls hairline vs balanced borders and stroke widths per surface.",
  },
  {
    match: /shadow|elevation/i,
    badge: "Studio · Shadows",
    tip: "Sets elevation depth & shadow strength. Tip: keep 0dp/None for flat interfaces.",
  },
  {
    match: /effect|material|blur|translucency|specular|glow|fill style/i,
    badge: "Studio · Effects",
    tip: "Tunes matte vs frosted glass, blur (8–14px), and solid or gradient button fills.",
  },
  {
    match: /icon|library/i,
    badge: "Studio · Icons",
    tip: "Switches icon family, stroke thickness, and size across every component.",
  },
  {
    match: /radius/i,
    badge: "Studio · Corner Radius",
    tip: "Controls corner roundness independently for inputs, buttons, and cards/modals.",
  },
  {
    match: /layout|density|scrollbar/i,
    badge: "Studio · Layout",
    tip: "Controls spatial density, proportional control scale, and scrollbar thickness.",
  },
  {
    match: /export|copy|download|design\.md|share/i,
    badge: "Studio · Export",
    tip: "Generates DESIGN.md, CSS tokens, or Tailwind config ready for AI coding assistants.",
  },
];

function describeSidebarElement(
  target: HTMLElement,
  side: "left" | "right"
): InspectInfo {
  if (side === "left") {
    const input = target.closest("input");
    if (input) {
      return {
        badge: "Sidebar · Search",
        title: "Filter",
        desc: `Filters all ${ALL_CATALOG_ITEMS.length} components and foundations by name or atomic category.`,
      };
    }
    const link = target.closest<HTMLElement>("a[href]");
    if (link) {
      const label = getCleanText(link, 28);
      const lower = (label || "").toLowerCase();
      let desc = `Opens ${label || "section"} with live interactive variants and usage spec.`;
      if (lower.includes("token") || lower.includes("intro")) {
        desc = "Overview of active color scales, typography scale, and system tokens.";
      } else if (lower.includes("style")) {
        desc = "Tailwind-ready tokens for Color, Typography, Spacing, and Elevation.";
      } else if (lower.includes("test") || lower.includes("playground")) {
        desc = "Real-world UI stress test combining your active tokens in full screens.";
      } else if (lower.includes("component")) {
        desc = `Browse all ${ALL_CATALOG_ITEMS.length} atomic primitives with interactive variants.`;
      }
      return {
        badge: "Sidebar · Nav",
        title: label,
        desc,
      };
    }
    const btn = target.closest<HTMLElement>("button");
    if (btn) {
      const label = getCleanText(btn, 28);
      return {
        badge: "Sidebar · Action",
        title: label,
        desc: "Quick utility for theme mode, language translation, or resetting defaults.",
      };
    }
    return {
      badge: "Sidebar · Docs",
      desc: `Navigation rail for foundations, styles, and all ${ALL_CATALOG_ITEMS.length} component specs.`,
    };
  }

  // Right Settings Dock
  const sliderEl = target.closest<HTMLElement>("[role='slider'], input[type='range']");
  const btnEl = target.closest<HTMLElement>("button, summary");
  const rowEl = target.closest<HTMLElement>(".space-y-1\\.5, .space-y-1, details");
  const rowLabel = rowEl?.querySelector(".text-muted-foreground, summary span")?.textContent?.trim();
  const rawLabel =
    rowLabel ||
    (sliderEl ? sliderEl.getAttribute("aria-label") || undefined : undefined) ||
    (btnEl ? getCleanText(btnEl, 32) : undefined) ||
    getCleanText(target, 32);

  const matched = rawLabel
    ? SIDEBAR_TIPS.find((entry) => entry.match.test(rawLabel))
    : undefined;

  if (matched) {
    return {
      badge: matched.badge,
      title: rawLabel,
      desc: matched.tip,
    };
  }

  if (sliderEl) {
    return {
      badge: "Studio · Slider",
      title: rawLabel,
      desc: "Adjusts this token live across every component and your exported DESIGN.md.",
    };
  }

  if (btnEl) {
    return {
      badge: "Studio · Control",
      title: rawLabel,
      desc: "Configures this design system rule live across the preview and export.",
    };
  }

  return {
    badge: "Studio · Inspector",
    desc: "Configure colors, typography, surfaces, effects, and export DESIGN.md.",
  };
}

function getCleanText(el: Element, max = 32): string | undefined {
  const raw = (el.getAttribute("aria-label") || el.textContent || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!raw) return undefined;
  return raw.length > max ? `${raw.slice(0, max - 1)}…` : raw;
}

function describeElement(target: HTMLElement): InspectInfo | null {
  if (target.closest("[data-inspector-helper='true']")) return null;

  const inspectEl = target.closest<HTMLElement>("[data-inspect]");
  if (inspectEl) {
    const customDesc = inspectEl.getAttribute("data-inspect");
    if (customDesc) {
      return {
        badge: inspectEl.getAttribute("data-inspect-badge") || "Guide",
        title:
          inspectEl.getAttribute("data-inspect-title") ||
          getCleanText(inspectEl, 28),
        desc: customDesc,
      };
    }
  }

  const sidebarPanel = target.closest<HTMLElement>("[data-sidebar-panel]");
  if (sidebarPanel) {
    const side = sidebarPanel.getAttribute("data-sidebar-panel") === "left" ? "left" : "right";
    return describeSidebarElement(target, side);
  }

  const compCard = target.closest<HTMLElement>("[id^='comp-']");
  const compName = compCard?.id
    ? compCard.id.replace(/^comp-/, "").replace(/-/g, " ")
    : undefined;

  // 1. Spinner
  if (
    target.closest(".animate-spin") ||
    target.classList.contains("animate-spin")
  ) {
    return {
      badge: "Spinner",
      title: compName,
      desc: "Shows something is working in the background. Best for short waits under 3 seconds.",
    };
  }

  // 2. Tabs
  const tabEl = target.closest<HTMLElement>("[role='tab']");
  if (tabEl) {
    const label = getCleanText(tabEl);
    return {
      badge: "Tab",
      title: label ? `"${label}"` : undefined,
      desc: "Switches views on the same page without reloading. Keep tab labels short (1–2 words).",
    };
  }
  if (target.closest("[role='tablist']")) {
    return {
      badge: "Tabs Bar",
      desc: "Groups related views at the same level so users can flip between them quickly.",
    };
  }

  // 3. Progressbar
  const progEl = target.closest<HTMLElement>("[role='progressbar']");
  if (progEl) {
    const val = progEl.getAttribute("aria-valuenow");
    return {
      badge: "Progress",
      title: val ? `${val}%` : "Indeterminate",
      desc: "Shows exact completion % for uploads, installs, or multi-step tasks.",
    };
  }

  // 4. Form controls & ARIA widgets
  const switchEl = target.closest<HTMLElement>("[role='switch']");
  if (switchEl) {
    const on = switchEl.getAttribute("aria-checked") === "true";
    return {
      badge: "Switch",
      title: on ? "On" : "Off",
      desc: "Instant on/off toggle that saves immediately. Use Checkbox instead if there's a Submit button.",
    };
  }

  const checkEl = target.closest<HTMLElement>(
    "[role='checkbox'], input[type='checkbox']"
  );
  if (checkEl) {
    return {
      badge: "Checkbox",
      title: getCleanText(checkEl),
      desc: "Lets users pick multiple options or confirm terms before submitting a form.",
    };
  }

  const radioEl = target.closest<HTMLElement>(
    "[role='radio'], input[type='radio']"
  );
  if (radioEl) {
    return {
      badge: "Radio",
      title: getCleanText(radioEl),
      desc: "Lets users pick only one option from a small list (2–5 items). Use Select for longer lists.",
    };
  }

  const sliderRoleEl = target.closest<HTMLElement>("[role='slider']");
  if (sliderRoleEl) {
    const val = sliderRoleEl.getAttribute("aria-valuenow");
    return {
      badge: "Slider",
      title: val ?? undefined,
      desc: "Drag to pick an approximate value (volume, opacity, price). Avoid for exact numbers.",
    };
  }

  const labelEl = target.closest("label");
  if (labelEl) {
    return {
      badge: "Label",
      title: getCleanText(labelEl),
      desc: "Tells users what an input is for. Clicking it focuses the input automatically for accessibility.",
    };
  }

  const inputEl = target.closest("input");
  if (inputEl) {
    if (inputEl.type === "range") {
      return {
        badge: "Slider",
        title: `${inputEl.value}`,
        desc: "Drag to pick an approximate value (volume, opacity, price). Avoid for exact numbers.",
      };
    }
    return {
      badge: `Input · ${inputEl.type || "text"}`,
      title: inputEl.placeholder || undefined,
      desc: "Single-line box for short answers like names, emails, or search queries.",
    };
  }

  const textareaEl = target.closest("textarea");
  if (textareaEl) {
    return {
      badge: "Textarea",
      desc: "Multi-line box for longer text like comments, bios, or AI prompts.",
    };
  }

  const selectEl = target.closest("select");
  if (selectEl) {
    return {
      badge: "Native Select",
      desc: "Uses the device's built-in picker. Fast on mobile; use custom Select if you need search or icons.",
    };
  }

  // 5. Headings (H1 - H6)
  const headingEl = target.closest<HTMLElement>("h1, h2, h3, h4, h5, h6");
  if (headingEl) {
    const tag = headingEl.tagName.toUpperCase();
    const cs = window.getComputedStyle(headingEl);
    const font = cs.fontFamily.split(",")[0].replace(/['"]/g, "");
    const roleDesc: Record<string, string> = {
      H1: "Main page title — use only one H1 per page so users and screen readers know the main topic.",
      H2: "Section heading — breaks the page into clear, scannable chapters.",
      H3: "Subsection or card title — groups related items inside a section.",
      H4: "Small panel heading — used for tight sidebars, cards, or dialog headers.",
    };
    return {
      badge: tag,
      title: getCleanText(headingEl, 28),
      meta: `${cs.fontSize} · ${font}`,
      desc: roleDesc[tag] || "Heading text establishing visual hierarchy.",
    };
  }

  // 6. Kbd / Code / Blockquote
  if (target.closest("kbd")) {
    return {
      badge: "Kbd",
      title: getCleanText(target.closest("kbd")!),
      desc: "Keyboard shortcut badge — shows a key combo (like ⌘K) so power users act faster.",
    };
  }
  if (target.closest("pre, code")) {
    return {
      badge: "Code",
      desc: "Monospace code or token name — makes technical values, CSS vars, and snippets easy to spot.",
    };
  }
  if (target.closest("blockquote")) {
    return {
      badge: "Blockquote",
      desc: "Quote block — highlights a testimonial, note, or key takeaway from surrounding prose.",
    };
  }

  // 7. Table parts
  if (target.closest("th")) {
    return {
      badge: "Table Header",
      title: getCleanText(target.closest("th")!),
      desc: "Column header — labels what each column shows and often lets users sort rows.",
    };
  }
  if (target.closest("tfoot")) {
    return {
      badge: "Table Footer",
      desc: "Table footer — summarizes totals, counts, or pagination at the bottom of a dataset.",
    };
  }
  if (target.closest("td")) {
    return {
      badge: "Table Cell",
      desc: "Table data cell — aligns numbers with tabular figures so columns stay easy to scan.",
    };
  }

  // 8. Buttons & Links
  const btnEl = target.closest("button");
  if (btnEl) {
    const cls = btnEl.className || "";
    const variant = cls.includes("ds-btn-primary")
      ? "Primary Button"
      : cls.includes("ds-btn-secondary")
      ? "Secondary Button"
      : cls.includes("ds-btn-outline")
      ? "Outline Button"
      : cls.includes("ds-btn-destructive")
      ? "Destructive Button"
      : "Button";
    const btnDesc: Record<string, string> = {
      "Primary Button": "Main CTA — limit to 1 per screen/section so users immediately know the next step.",
      "Secondary Button": "Supporting action — pairs with Primary without competing for attention.",
      "Outline Button": "Low-emphasis action — good for Cancel, Back, or secondary toolbar actions.",
      "Destructive Button": "Danger action (delete/remove) — always pair with a confirmation dialog if irreversible.",
      Button: "Action button — triggers an action on the page. Use a Link for navigating to another URL.",
    };
    return {
      badge: variant,
      title: getCleanText(btnEl),
      desc: btnDesc[variant] || btnDesc.Button,
    };
  }

  const linkEl = target.closest("a");
  if (linkEl) {
    return {
      badge: "Link",
      title: getCleanText(linkEl),
      desc: "Link — navigates to another page or URL. Avoid using links for actions like Save or Delete.",
    };
  }

  // 9. Paragraphs / Body copy
  const pEl = target.closest("p");
  if (pEl) {
    const cs = window.getComputedStyle(pEl);
    const font = cs.fontFamily.split(",")[0].replace(/['"]/g, "");
    return {
      badge: "Body Text",
      meta: `${cs.fontSize} · ${font}`,
      desc: "Body paragraph — keep line length around 60–75 characters and high contrast for easy reading.",
    };
  }

  // 10. Card / Surface
  const cardEl = target.closest<HTMLElement>(".ds-surface, .rounded-card, .rounded-box");
  if (cardEl) {
    return {
      badge: "Surface / Card",
      title: compName,
      desc: "Card surface — groups related info into one clean block. Avoid nesting cards too deeply.",
    };
  }

  if (compName) {
    const compId = compCard?.id?.replace(/^comp-/, "");
    const meta = compId ? ALL_CATALOG_ITEMS.find((c) => c.id === compId) : undefined;
    return {
      badge: meta?.atomic || "Component",
      title: meta?.name || compName,
      desc:
        meta?.shortDesc ||
        "Live component preview — updates automatically whenever you change tokens in the right dock.",
    };
  }

  return null;
}

export const BodyInspectorHelper: React.FC<{
  mainRef: React.RefObject<HTMLElement | null>;
}> = ({ mainRef }) => {
  const [enabled, setEnabled] = useState(true);
  const [info, setInfo] = useState<InspectInfo | null>(null);

  useEffect(() => {
    if (!enabled) {
      setInfo(null);
      return;
    }

    let rafId = 0;
    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setInfo(describeElement(target));
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(rafId);
      setInfo(null);
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [mainRef, enabled]);

  return (
    <div
      data-inspector-helper="true"
      className="shrink-0 z-30 w-full border-t border-border/70 bg-background/95 backdrop-blur-md"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-12 h-9 flex items-center justify-between gap-3 text-[11px]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-control font-mono font-medium shrink-0",
              enabled
                ? "bg-primary/15 text-[hsl(var(--primary-ink))]"
                : "bg-muted text-muted-foreground"
            )}
          >
            <LiveIcon name="compass" size={12} scaleWithSystem={false} />
            <span>{enabled ? (info ? info.badge : "Inspector") : "Paused"}</span>
          </span>

          {enabled ? (
            info ? (
              <div className="flex items-center gap-2 min-w-0 truncate">
                {info.title && (
                  <span className="font-medium text-foreground shrink-0 max-w-[180px] truncate">
                    {info.title}
                  </span>
                )}
                {info.meta && (
                  <span className="font-mono text-[10px] text-muted-foreground shrink-0 hidden sm:inline">
                    {info.meta}
                  </span>
                )}
                <span className="text-muted-foreground truncate">{info.desc}</span>
              </div>
            ) : (
              <span className="text-muted-foreground truncate">
                Hover over any element or sidebar control to inspect its role &amp; tips
              </span>
            )
          ) : (
            <span className="text-muted-foreground truncate">
              Inspector paused — click resume to inspect elements on hover
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          aria-label={enabled ? "Pause inspector helper" : "Resume inspector helper"}
          title={enabled ? "Pause inspector" : "Resume inspector"}
          className="h-6 px-2 rounded-control inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted shrink-0 cursor-pointer transition-colors"
        >
          <LiveIcon name={enabled ? "eye" : "play"} size={11} scaleWithSystem={false} />
          <span>{enabled ? "Active" : "Resume"}</span>
        </button>
      </div>
    </div>
  );
};
