import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { RouteLink, useRouter } from "@/lib/router";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LeftDocsNavProps {
  onNavigate?: () => void;
  className?: string;
}

interface NavGroupDef {
  id: string;
  label: string;
  items: string[];
}

const COMPONENT_GROUPS: NavGroupDef[] = [
  {
    id: "inputs",
    label: "Inputs & Forms",
    items: [
      "button",
      "checkbox",
      "combobox",
      "date-picker",
      "input",
      "label",
      "native-select",
      "radio-group",
      "select",
      "slider",
      "switch",
      "textarea",
      "toggle",
      "toggle-group",
    ],
  },
  {
    id: "navigation",
    label: "Navigation & Layout",
    items: [
      "breadcrumb",
      "menubar",
      "navigation-menu",
      "pagination",
      "resizable",
      "scroll-area",
      "separator",
      "sidebar",
      "tabs",
    ],
  },
  {
    id: "overlays",
    label: "Overlays & Menus",
    items: [
      "alert-dialog",
      "command",
      "context-menu",
      "dialog",
      "drawer",
      "dropdown-menu",
      "hover-card",
      "popover",
      "sheet",
      "tooltip",
    ],
  },
  {
    id: "data",
    label: "Data & Surfaces",
    items: [
      "accordion",
      "aspect-ratio",
      "avatar",
      "badge",
      "calendar",
      "card",
      "chart",
      "collapsible",
      "empty",
      "item",
      "kbd",
      "table",
      "typography",
    ],
  },
  {
    id: "feedback",
    label: "Feedback & Status",
    items: ["alert", "progress", "skeleton", "spinner", "toast"],
  },
  {
    id: "ai",
    label: "AI & Chat",
    items: [
      "attachment",
      "bubble",
      "code-block",
      "marker",
      "message",
      "message-scroller",
      "questionnaire",
      "trace",
    ],
  },
];

const MODE_OPTIONS = [
  { id: "preset", label: "Preset" },
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "system", label: "System" },
] as const;

/** System mode uses a computer glyph (not in the LiveIcon registry). */
const ModeGlyph: React.FC<{ mode: string; size: number }> = ({ mode, size }) =>
  mode === "system" ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </svg>
  ) : (
    <LiveIcon name={mode === "dark" ? "moon" : mode === "light" ? "sun" : "layers"} size={size} scaleWithSystem={false} />
  );

export const LeftDocsNav: React.FC<LeftDocsNavProps> = ({
  onNavigate,
  className,
}) => {
  const { pathname } = useRouter();
  const { config, updateConfig, resetConfig } = useDesignSystem();
  const [searchQuery, setSearchQuery] = useState("");
  const [modeOpen, setModeOpen] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<"all" | "core" | "composed">("all");
  const [scopeOpen, setScopeOpen] = useState(false);
  const modeRef = useRef<HTMLDivElement>(null);
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!modeOpen && !scopeOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (modeOpen && !modeRef.current?.contains(t)) setModeOpen(false);
      if (scopeOpen && !scopeRef.current?.contains(t)) setScopeOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModeOpen(false);
        setScopeOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modeOpen, scopeOpen]);

  const catalogById = useMemo(
    () => new Map(ALL_CATALOG_ITEMS.map((item) => [item.id, item])),
    []
  );

  const activeGroupId = useMemo(() => {
    if (!pathname.startsWith("/components/")) return null;
    const slug = pathname.slice("/components/".length);
    return (
      COMPONENT_GROUPS.find((g) => g.items.includes(slug))?.id ?? null
    );
  }, [pathname]);

  const [openGroupId, setOpenGroupId] = useState<string | null>(
    () => activeGroupId ?? "inputs"
  );

  useEffect(() => {
    if (activeGroupId) {
      setOpenGroupId(activeGroupId);
    }
  }, [activeGroupId]);

  const toggleGroup = (id: string) => {
    setOpenGroupId((prev) => (prev === id ? null : id));
  };

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_CATALOG_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.atomic.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const navItemClass = (isActive: boolean) =>
    cn(
      "w-full text-left px-3 py-1.5 rounded-control text-[13px] transition-all duration-150 flex items-center justify-between cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
      isActive
        ? "bg-primary-100 text-neutral-950 dark:bg-primary/15 dark:text-primary-200 font-medium"
        : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
    );

  return (
    <aside
      className={cn(
        "w-[228px] shrink-0 h-full flex flex-col bg-sidebar select-none",
        className
      )}
    >
      {/* Quiet Theme & Reset Utilities */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-end w-full shrink-0">
          <div className="flex items-center gap-0.5 relative">
          {/* Viewing Mode Dropdown: Preset (default) · Dark · Light · System */}
          <div ref={modeRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setModeOpen((o) => !o);
              }}
              title={`Theme: ${MODE_OPTIONS.find((o) => o.id === config.mode)?.label ?? "Preset"}`}
              aria-label="Theme mode"
              aria-expanded={modeOpen}
              className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ModeGlyph mode={config.mode} size={14} />
            </button>
            {modeOpen && (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="absolute right-0 top-full mt-1 w-40 rounded-card border-solid border-foreground/15 bg-popover p-1 shadow-elevated text-xs z-50 space-y-0.5"
              >
                {MODE_OPTIONS.map((item) => {
                  const active = config.mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        updateConfig({ mode: item.id, presetId: config.presetId });
                        setModeOpen(false);
                      }}
                      className={cn(
                        "w-full px-2.5 py-1.5 rounded-item flex items-center justify-between text-left cursor-pointer transition-colors",
                        active
                          ? "bg-primary-soft text-foreground font-medium"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <ModeGlyph mode={item.id} size={12} />
                        <span>{item.label}</span>
                      </span>
                      {active && <LiveIcon name="check" size={12} scaleWithSystem={false} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              resetConfig();
              toast.success("Reset to default preset");
            }}
            title="Reset defaults"
            aria-label="Reset defaults"
            className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LiveIcon name="rotate-ccw" size={14} scaleWithSystem={false} />
          </button>
        </div>
      </div>

      {/* Tool Title */}
      <div className="px-4 pb-2 shrink-0">
        <span className="ds-heading text-lg font-bold tracking-tight text-foreground">
          Des
        </span>
      </div>

      {/* Search Components Input */}
      <div className="px-3.5 pb-2.5 shrink-0">
        <div className="relative flex items-center">
          <LiveIcon
            name="search"
            size={13}
            scaleWithSystem={false}
            className="text-muted-foreground absolute left-2.5 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr(config.language, "Search components...")}
            aria-label={tr(config.language, "Search components...")}
            style={{
              borderWidth: "var(--control-border-width)",
              backgroundColor: "var(--input-bg)",
            }}
            className="w-full h-8 pl-8 pr-7 rounded-control border-solid border-foreground/15 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:ring-2 focus:ring-ring transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-1.5 h-5 w-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <LiveIcon name="x" size={12} scaleWithSystem={false} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Documentation & Grouped Component Navigation */}
      <div className="flex-1 overflow-y-auto px-3.5 pb-5">
        <nav className="space-y-0.5" aria-label="Documentation">
          <RouteLink
            to="/"
            onClick={onNavigate}
            className={navItemClass(
              pathname === "/" || pathname === "/ui" || pathname === "/ui/introduction"
            )}
          >
            <span>{tr(config.language, "Introduction")}</span>
          </RouteLink>

          <RouteLink
            to="/components"
            onClick={onNavigate}
            className={navItemClass(pathname === "/components" || pathname === "/ui/components")}
          >
            <span>{tr(config.language, "Components")}</span>
          </RouteLink>

          <RouteLink
            to="/test"
            onClick={onNavigate}
            className={navItemClass(pathname === "/test" || pathname === "/ui/test")}
          >
            <span>Test</span>
          </RouteLink>

          {config.borderMode === "none" ? (
            <div className="py-2" />
          ) : (
            <div className="py-3 px-2">
              <div className="h-px w-full bg-border/60" />
            </div>
          )}

          <div className="space-y-1">
            {!searchQuery.trim() && (
              <div ref={scopeRef} className="relative px-1 pb-1.5">
                <button
                  type="button"
                  onClick={() => setScopeOpen((o) => !o)}
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="w-full h-7 px-2.5 rounded-control border-solid border-foreground/15 text-[11px] font-medium text-foreground flex items-center justify-between hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <span className="truncate">
                    {scopeFilter === "all"
                      ? "All components"
                      : scopeFilter === "core"
                      ? "Core · Primitives"
                      : "Composed · Patterns"}
                  </span>
                  <LiveIcon
                    name="chevron-down"
                    size={12}
                    scaleWithSystem={false}
                    className={cn(
                      "text-muted-foreground transition-transform duration-150 shrink-0",
                      scopeOpen && "rotate-180"
                    )}
                  />
                </button>
                {scopeOpen && (
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="absolute left-1 right-1 top-8 z-50 rounded-card bg-popover border-solid border-foreground/15 shadow-elevated p-1 space-y-0.5"
                  >
                    {(
                      [
                        { id: "all", label: "All components" },
                        { id: "core", label: "Core · Primitives" },
                        { id: "composed", label: "Composed · Patterns" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setScopeFilter(opt.id);
                          setScopeOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-2 py-1 rounded-control text-[11px] transition-colors cursor-pointer flex items-center justify-between",
                          scopeFilter === opt.id
                            ? "bg-primary/15 text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                        )}
                      >
                        <span>{opt.label}</span>
                        {scopeFilter === opt.id && (
                          <LiveIcon name="check" size={11} scaleWithSystem={false} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {searchQuery.trim() ? (
              filteredComponents.length > 0 ? (
                <div className="space-y-0.5">
                  {filteredComponents.map((comp) => {
                    const target = `/components/${comp.id}`;
                    const isActive = pathname === target;
                    return (
                      <RouteLink
                        key={comp.id}
                        to={`/components/${comp.id}`}
                        onClick={onNavigate}
                        className={navItemClass(isActive)}
                      >
                        <span className="truncate">{comp.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground/70 shrink-0">
                          {comp.atomic}
                        </span>
                      </RouteLink>
                    );
                  })}
                </div>
              ) : (
                <div className="px-3 py-4 text-xs text-muted-foreground">
                  No components match "{searchQuery.trim()}".
                </div>
              )
            ) : (
              <div className="space-y-0.5">
                {ALL_CATALOG_ITEMS.filter((comp) => {
                  if (scopeFilter === "all") return true;
                  return scopeFilter === "core"
                    ? comp.atomic === "Atom"
                    : comp.atomic !== "Atom";
                })
                  .slice()
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((comp) => {
                    const target = `/components/${comp.id}`;
                    const isActive = pathname === target;
                    return (
                      <RouteLink
                        key={comp.id}
                        to={`/components/${comp.id}`}
                        onClick={onNavigate}
                        className={navItemClass(isActive)}
                      >
                        <span className="truncate">{comp.name}</span>
                      </RouteLink>
                    );
                  })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Bottom Des Brand + beta badge + creator links */}
      <div className="px-4 py-3.5 border-t border-border/50 shrink-0 space-y-1.5">
        <RouteLink
          to="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-1.5 font-display font-bold tracking-tight text-sm text-foreground leading-none hover:opacity-80 transition-opacity"
        >
          <span>Des</span>
          <span className="text-[10px] font-mono font-medium uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground leading-none">
            beta
          </span>
        </RouteLink>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono text-muted-foreground">
          <a href="https://carlosdamian.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
            carlosdamian.com
          </a>
          <span>·</span>
          <a href="https://ilu.graphics" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
            ilu.graphics
          </a>
          <span>·</span>
          <a href="https://folio4.app" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
            folio4.app
          </a>
        </div>
      </div>
    </aside>
  );
};
