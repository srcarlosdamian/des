import React, { useEffect, useState } from "react";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { cn } from "@/lib/utils";

interface InspectInfo {
  badge: string;
  title?: string;
  desc: string;
  meta?: string;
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
    const container = mainRef.current;
    if (!container || !enabled) {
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

    container.addEventListener("mousemove", onMove, { passive: true });
    container.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", onLeave);
    };
  }, [mainRef, enabled]);

  if (!enabled) {
    return (
      <div
        data-inspector-helper="true"
        className="sticky bottom-3 z-30 flex justify-center px-4 pb-3 pointer-events-none"
      >
        <button
          type="button"
          onClick={() => setEnabled(true)}
          title="Enable UI Element Inspector"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-popover/95 backdrop-blur-md border border-foreground/15 text-[11px] font-medium text-muted-foreground hover:text-foreground shadow-elevated cursor-pointer transition-colors"
        >
          <LiveIcon name="compass" size={13} scaleWithSystem={false} />
          <span>Inspector</span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-inspector-helper="true"
      className="sticky bottom-3 z-30 flex justify-center px-4 pb-3 pointer-events-none"
    >
      <div
        className={cn(
          "pointer-events-auto inline-flex items-center gap-2.5 max-w-2xl px-3 py-1.5 rounded-full bg-popover/95 backdrop-blur-md border border-foreground/15 shadow-elevated text-[11px] transition-all"
        )}
      >
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/15 text-primary font-mono font-medium shrink-0">
          <LiveIcon name="compass" size={12} scaleWithSystem={false} />
          <span>{info ? info.badge : "Inspector"}</span>
        </span>

        {info ? (
          <div className="flex items-center gap-2 min-w-0 truncate">
            {info.title && (
              <span className="font-medium text-foreground shrink-0 max-w-[160px] truncate">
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
            Hover over any element in the canvas to inspect its role &amp; usage
          </span>
        )}

        <button
          type="button"
          onClick={() => setEnabled(false)}
          aria-label="Hide inspector helper"
          title="Minimize inspector"
          className="ml-1 h-5 w-5 rounded-full inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted shrink-0 cursor-pointer transition-colors"
        >
          <LiveIcon name="x" size={12} scaleWithSystem={false} />
        </button>
      </div>
    </div>
  );
};
