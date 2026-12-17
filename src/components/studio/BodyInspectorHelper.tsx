import React, { useEffect, useState } from "react";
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
    match: /layout|radius|density|scrollbar/i,
    badge: "Studio · Layout",
    tip: "Controls corner radii, control height density, and 4px minimal scrollbars.",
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
        desc: "Filters all 59 components and foundations by name or atomic category.",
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
        desc = "Browse all 59 atomic primitives with interactive variants.";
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
      desc: "Navigation rail for foundations, styles, and all 59 component specs.",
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
      desc: "Indicates an active background loading, syncing, or compiling state.",
    };
  }

  // 2. Tabs
  const tabEl = target.closest<HTMLElement>("[role='tab']");
  if (tabEl) {
    const label = getCleanText(tabEl);
    return {
      badge: "Tab",
      title: label ? `"${label}"` : undefined,
      desc: "Switches the active view panel in place without leaving the page.",
    };
  }
  if (target.closest("[role='tablist']")) {
    return {
      badge: "Tabs Bar",
      desc: "Groups related tab triggers to organize views cleanly.",
    };
  }

  // 3. Progressbar
  const progEl = target.closest<HTMLElement>("[role='progressbar']");
  if (progEl) {
    const val = progEl.getAttribute("aria-valuenow");
    return {
      badge: "Progress",
      title: val ? `${val}%` : "Indeterminate",
      desc: "Visualizes task completion percentage or ongoing background progress.",
    };
  }

  // 4. Form controls & ARIA widgets
  const switchEl = target.closest<HTMLElement>("[role='switch']");
  if (switchEl) {
    const on = switchEl.getAttribute("aria-checked") === "true";
    return {
      badge: "Switch",
      title: on ? "On" : "Off",
      desc: "Instant binary on/off toggle for preferences and feature flags.",
    };
  }

  const checkEl = target.closest<HTMLElement>(
    "[role='checkbox'], input[type='checkbox']"
  );
  if (checkEl) {
    return {
      badge: "Checkbox",
      title: getCleanText(checkEl),
      desc: "Lets users select one or multiple independent options.",
    };
  }

  const radioEl = target.closest<HTMLElement>(
    "[role='radio'], input[type='radio']"
  );
  if (radioEl) {
    return {
      badge: "Radio",
      title: getCleanText(radioEl),
      desc: "Selects a single mutually-exclusive option from a group.",
    };
  }

  const sliderRoleEl = target.closest<HTMLElement>("[role='slider']");
  if (sliderRoleEl) {
    const val = sliderRoleEl.getAttribute("aria-valuenow");
    return {
      badge: "Slider",
      title: val ?? undefined,
      desc: "Drags along a track to select a numeric value within a range.",
    };
  }

  const labelEl = target.closest("label");
  if (labelEl) {
    return {
      badge: "Label",
      title: getCleanText(labelEl),
      desc: "Accessible caption bound to a form input; clicking focuses the control.",
    };
  }

  const inputEl = target.closest("input");
  if (inputEl) {
    if (inputEl.type === "range") {
      return {
        badge: "Slider",
        title: `${inputEl.value}`,
        desc: "Drags along a track to select a numeric value within a range.",
      };
    }
    return {
      badge: `Input · ${inputEl.type || "text"}`,
      title: inputEl.placeholder || undefined,
      desc: "Single-line entry field styled with your control border and radius.",
    };
  }

  const textareaEl = target.closest("textarea");
  if (textareaEl) {
    return {
      badge: "Textarea",
      desc: "Multi-line text field for longer descriptions, comments, or prompts.",
    };
  }

  const selectEl = target.closest("select");
  if (selectEl) {
    return {
      badge: "Native Select",
      desc: "OS-native dropdown picker ideal for fast mobile and desktop selection.",
    };
  }

  // 5. Headings (H1 - H6)
  const headingEl = target.closest<HTMLElement>("h1, h2, h3, h4, h5, h6");
  if (headingEl) {
    const tag = headingEl.tagName.toUpperCase();
    const cs = window.getComputedStyle(headingEl);
    const font = cs.fontFamily.split(",")[0].replace(/['"]/g, "");
    const roleDesc: Record<string, string> = {
      H1: "Primary page title establishing top-level visual hierarchy.",
      H2: "Major section heading separating primary content groups.",
      H3: "Subsection or card group heading.",
      H4: "Compact card or dialog title.",
    };
    return {
      badge: tag,
      title: getCleanText(headingEl, 28),
      meta: `${cs.fontSize} · ${font}`,
      desc: roleDesc[tag] || "Heading text using your active display font tokens.",
    };
  }

  // 6. Kbd / Code / Blockquote
  if (target.closest("kbd")) {
    return {
      badge: "Kbd",
      title: getCleanText(target.closest("kbd")!),
      desc: "Keyboard shortcut indicator using your monospace font.",
    };
  }
  if (target.closest("pre, code")) {
    return {
      badge: "Code",
      desc: "Monospace token, variable, or snippet styled with your mono font.",
    };
  }
  if (target.closest("blockquote")) {
    return {
      badge: "Blockquote",
      desc: "Highlighted quotation or editorial callout block.",
    };
  }

  // 7. Table parts
  if (target.closest("th")) {
    return {
      badge: "Table Header",
      title: getCleanText(target.closest("th")!),
      desc: "Column header label (often sortable) in a structured data table.",
    };
  }
  if (target.closest("tfoot")) {
    return {
      badge: "Table Footer",
      desc: "Summary or totals row anchored at the bottom of a table.",
    };
  }
  if (target.closest("td")) {
    return {
      badge: "Table Cell",
      desc: "Data cell aligned with your table density and border tokens.",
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
    return {
      badge: variant,
      title: getCleanText(btnEl),
      desc: "Interactive trigger styled by your button radius, fill, and border rules.",
    };
  }

  const linkEl = target.closest("a");
  if (linkEl) {
    return {
      badge: "Link",
      title: getCleanText(linkEl),
      desc: "Navigational anchor leading to another view or external URL.",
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
      desc: "Paragraph copy using your body font and muted/foreground ink contrast.",
    };
  }

  // 10. Card / Surface
  const cardEl = target.closest<HTMLElement>(".ds-surface, .rounded-card, .rounded-box");
  if (cardEl) {
    return {
      badge: "Surface / Card",
      title: compName,
      desc: "Container inheriting your active surface fill, card radius, shadow, and border width.",
    };
  }

  if (compName) {
    return {
      badge: "Component",
      title: compName,
      desc: "Live preview powered by your active design system tokens.",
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
                ? "bg-primary/15 text-primary"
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
