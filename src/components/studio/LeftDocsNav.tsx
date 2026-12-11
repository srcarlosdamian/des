import React, { useEffect, useMemo, useState } from "react";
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
      "color-picker",
      "combobox",
      "date-picker",
      "field",
      "input",
      "input-group",
      "input-otp",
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
      "direction",
      "display",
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
      "data-table",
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

export const LeftDocsNav: React.FC<LeftDocsNavProps> = ({
  onNavigate,
  className,
}) => {
  const { pathname } = useRouter();
  const { config, updateConfig, resetConfig } = useDesignSystem();
  const [searchQuery, setSearchQuery] = useState("");
  const [langOpen, setLangOpen] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<"all" | "core" | "composed">("all");
  const [scopeOpen, setScopeOpen] = useState(false);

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
      {/* Embedded Des Brand + Quiet Theme & Reset Utilities */}
        <div className="flex items-center justify-between w-full mb-2">
          <RouteLink
            to="/"
            onClick={onNavigate}
            title="Back to Modular"
            aria-label="Back to Modular"
            className="h-7 px-2 rounded-control text-xs text-muted-foreground hover:text-foreground hover:bg-accent inline-flex items-center gap-1 transition-colors"
          >
            <LiveIcon name="arrow-left" size={13} scaleWithSystem={false} />
            <span>Modular</span>
          </RouteLink>

          <div className="flex items-center gap-0.5 relative">
          {/* Minimalist Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              title={tr(config.language, "Language")}
              aria-label={tr(config.language, "Language")}
              className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LiveIcon name="globe" size={14} scaleWithSystem={false} />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 w-28 rounded-box border border-border bg-popover p-1 shadow-floating text-xs z-50 space-y-0.5">
                {(
                  [
                    { id: "en", label: "English" },
                    { id: "es", label: "Español" },
                  ] as const
                ).map((item) => {
                  const active = config.language === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        updateConfig({
                          language: item.id,
                          presetId: config.presetId,
                        });
                        setLangOpen(false);
                      }}
                      className={cn(
                        "w-full px-2.5 py-1.5 rounded-item flex items-center justify-between text-left cursor-pointer transition-colors",
                        active
                          ? "bg-primary-soft text-foreground font-medium"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <LiveIcon name="check" size={12} scaleWithSystem={false} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              const nextMode =
                config.mode === "system"
                  ? "light"
                  : config.mode === "light"
                  ? "dark"
                  : "system";
              updateConfig({ mode: nextMode, presetId: config.presetId });
            }}
            title={`Theme: ${
              config.mode === "system"
                ? "System (Auto)"
                : config.mode === "light"
                ? "Light"
                : "Dark"
            } — click to switch`}
            aria-label="Toggle theme"
            className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
          >
            {config.mode === "system" ? (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
              </svg>
            ) : (
              <LiveIcon
                name={config.mode === "dark" ? "moon" : "sun"}
                size={14}
                scaleWithSystem={false}
              />
            )}
          </button>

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
            className="w-full h-8 pl-8 pr-7 rounded-control border border-input bg-background/75 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:ring-2 focus:ring-ring transition-colors"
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
            to="/ui"
            onClick={onNavigate}
            className={navItemClass(
              pathname === "/ui" || pathname === "/ui/introduction"
            )}
          >
            <span>{tr(config.language, "Introduction")}</span>
          </RouteLink>

          <RouteLink
            to="/ui/components"
            onClick={onNavigate}
            className={navItemClass(pathname === "/ui/components" || pathname === "/components")}
          >
            <span>{tr(config.language, "Components")}</span>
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
              <div className="relative px-1 pb-1.5">
                <button
                  type="button"
                  onClick={() => setScopeOpen((o) => !o)}
                  className="w-full h-7 px-2.5 rounded-control bg-background/60 border border-border/50 text-[11px] font-medium text-foreground flex items-center justify-between hover:bg-accent/50 transition-colors cursor-pointer"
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
                  <div className="absolute left-1 right-1 top-8 z-50 rounded-control bg-popover border border-border/60 shadow-lg p-1 space-y-0.5">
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
                    const target = `/ui/components/${comp.id}`;
                    const isActive = pathname === target;
                    return (
                      <RouteLink
                        key={comp.id}
                        to={`/ui/components/${comp.id}`}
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
                    const target = `/ui/components/${comp.id}`;
                    const isActive = pathname === target;
                    return (
                      <RouteLink
                        key={comp.id}
                        to={`/ui/components/${comp.id}`}
                        onClick={onNavigate}
                        className={navItemClass(isActive)}
                      >
                        <span className="truncate">{comp.name}</span>
                        {comp.isNew && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-tertiary shrink-0"
                            title="New"
                          />
                        )}
                      </RouteLink>
                    );
                  })}
              </div>
            )}
          </div>
        </nav>
      </div>
    </aside>
  );
};
