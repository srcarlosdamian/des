import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { RouteLink, useRouter } from "@/lib/router";
import { tr, trFormat, normalizeSearchText, type AppLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LeftDocsNavProps {
  onNavigate?: () => void;
  className?: string;
}

const STYLE_LINKS: { to: string; label: string }[] = [
  { to: "/styles/color", label: "Color" },
  { to: "/styles/typography", label: "Typography" },
  { to: "/styles/spacing", label: "Spacing & Radius" },
  { to: "/styles/elevation", label: "Elevation & Borders" },
];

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
      "code-block",
      "marker",
      "message",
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
  const { config, resolvedMode, updateConfig, resetConfig } = useDesignSystem();
  const [searchQuery, setSearchQuery] = useState("");
  const [modeOpen, setModeOpen] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(() =>
    typeof window === "undefined"
      ? true
      : window.innerWidth >= 1024 || pathname.startsWith("/styles")
  );
  const [componentsOpen, setComponentsOpen] = useState(() =>
    typeof window === "undefined"
      ? true
      : window.innerWidth >= 1024 ||
        pathname.startsWith("/components") ||
        pathname.startsWith("/ui/components")
  );
  const modeRef = useRef<HTMLDivElement>(null);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);
  const lang = config.language;
  const isSpanish = lang === "es";

  useEffect(() => {
    if (!modeOpen && !brandMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (modeOpen && !modeRef.current?.contains(t)) setModeOpen(false);
      if (brandMenuOpen && !brandMenuRef.current?.contains(t)) setBrandMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModeOpen(false);
        setBrandMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modeOpen, brandMenuOpen]);

  const handleSwitchLanguage = (nextLang: AppLanguage) => {
    updateConfig({ language: nextLang, presetId: config.presetId });
    setBrandMenuOpen(false);
    toast.success(
      nextLang === "es"
        ? "Idioma cambiado a español (Beta)"
        : "Language switched to English"
    );
  };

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
    const q = normalizeSearchText(searchQuery);
    if (!q) return [];
    return ALL_CATALOG_ITEMS.filter((item) => {
      const esName = tr("es", item.name);
      const esAtomic = tr("es", item.atomic);
      return (
        normalizeSearchText(item.name).includes(q) ||
        normalizeSearchText(item.id).includes(q) ||
        normalizeSearchText(item.atomic).includes(q) ||
        normalizeSearchText(esName).includes(q) ||
        normalizeSearchText(esAtomic).includes(q)
      );
    });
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
      data-sidebar-panel="left"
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
              title={`${tr(lang, "Theme:")} ${tr(lang, MODE_OPTIONS.find((o) => o.id === config.mode)?.label ?? "Preset")}`}
              aria-label={tr(lang, "Theme mode")}
              aria-expanded={modeOpen}
              className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ModeGlyph mode={resolvedMode} size={14} />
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
                        <span>{tr(lang, item.label)}</span>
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
            onClick={() =>
              updateConfig({
                direction: config.direction === "rtl" ? "ltr" : "rtl",
              })
            }
            aria-pressed={config.direction === "rtl"}
            aria-label="Toggle text direction"
            title={
              config.direction === "rtl"
                ? "Text direction: RTL (click for LTR)"
                : "Text direction: LTR (click for RTL)"
            }
            className={cn(
              "h-7 px-1.5 rounded-item font-mono text-[10px] font-semibold tracking-tight flex items-center justify-center transition-colors cursor-pointer",
              config.direction === "rtl"
                ? "bg-primary-soft text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/70"
            )}
          >
            {config.direction === "rtl" ? "RTL" : "LTR"}
          </button>

          <button
            type="button"
            onClick={() => {
              resetConfig();
              toast.success(tr(lang, "Reset to default preset"));
            }}
            title={tr(lang, "Reset defaults")}
            aria-label={tr(lang, "Reset defaults")}
            className="h-7 w-7 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent/70 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LiveIcon name="rotate-ccw" size={14} scaleWithSystem={false} />
          </button>
        </div>
      </div>

      {/* Tool Title */}
      <div className="px-4 pb-2 shrink-0">
        <RouteLink
          to="/"
          onClick={onNavigate}
          className="ds-heading text-lg font-bold tracking-tight text-foreground hover:opacity-75 transition-opacity inline-block"
        >
          Des
        </RouteLink>
      </div>

      {/* Search Components Input */}
      <div className="px-3.5 pb-2.5 shrink-0">
        <div className="relative flex items-center">
          <LiveIcon
            name="search"
            size={13}
            scaleWithSystem={false}
            className="text-muted-foreground absolute start-2.5 pointer-events-none"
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
            className="w-full h-8 ps-8 pe-7 rounded-control border-solid border-foreground/15 text-xs text-foreground placeholder:text-muted-foreground/75 outline-none focus:ring-2 focus:ring-ring transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={tr(lang, "Clear search")}
              className="absolute end-1.5 h-5 w-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <LiveIcon name="x" size={12} scaleWithSystem={false} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Documentation & Grouped Component Navigation */}
      <div className="flex-1 overflow-y-auto px-3.5 pb-5">
        <nav className="space-y-1" aria-label={tr(lang, "Documentation")}>
          <RouteLink
            to="/"
            onClick={onNavigate}
            className={navItemClass(
              pathname === "/" || pathname === "/ui" || pathname === "/ui/introduction"
            )}
          >
            <span>{tr(lang, "Introduction")}</span>
          </RouteLink>

          <RouteLink
            to="/test"
            onClick={onNavigate}
            className={navItemClass(pathname === "/test" || pathname === "/ui/test")}
          >
            <span>{tr(lang, "Test")}</span>
          </RouteLink>

          {/* Expandable Styles Tab */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setStylesOpen((v) => !v)}
              aria-expanded={stylesOpen}
              className={cn(
                navItemClass(pathname.startsWith("/styles")),
                "w-full cursor-pointer"
              )}
            >
              <span>{tr(lang, "Styles")}</span>
              <LiveIcon
                name="chevron-down"
                size={12}
                scaleWithSystem={false}
                className={cn(
                  "text-muted-foreground transition-transform duration-150 shrink-0",
                  stylesOpen && "rotate-180"
                )}
              />
            </button>
            {stylesOpen && (
              <div className="mt-0.5 ms-2.5 ps-2 border-s border-border/50 space-y-0.5">
                {STYLE_LINKS.map((s) => (
                  <RouteLink
                    key={s.to}
                    to={s.to}
                    onClick={onNavigate}
                    className={navItemClass(
                      pathname === s.to || (s.to === "/styles/color" && pathname === "/styles")
                    )}
                  >
                    <span>{tr(lang, s.label)}</span>
                  </RouteLink>
                ))}
              </div>
            )}
          </div>

          {/* Expandable Components Tab */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setComponentsOpen((v) => !v)}
              aria-expanded={componentsOpen || Boolean(searchQuery.trim())}
              className={cn(
                navItemClass(pathname === "/components" || pathname === "/ui/components"),
                "w-full cursor-pointer"
              )}
            >
              <span>{tr(config.language, "Components")}</span>
              <LiveIcon
                name="chevron-down"
                size={12}
                scaleWithSystem={false}
                className={cn(
                  "text-muted-foreground transition-transform duration-150 shrink-0",
                  (componentsOpen || Boolean(searchQuery.trim())) && "rotate-180"
                )}
              />
            </button>

            {(componentsOpen || Boolean(searchQuery.trim())) && (
              <div className="mt-1 ms-2 ps-2 border-s border-border/50 space-y-1.5">
                {searchQuery.trim() ? (
                  filteredComponents.length > 0 ? (
                    <div className="space-y-0.5">
                      {filteredComponents.map((comp) => {
                        const target = `/components/${comp.id}`;
                        return (
                          <RouteLink
                            key={comp.id}
                            to={target}
                            onClick={onNavigate}
                            className={navItemClass(pathname === target)}
                          >
                            <span className="truncate">{tr(lang, comp.name)}</span>
                            <span className="font-mono text-[10px] text-muted-foreground/70 shrink-0">
                              {tr(lang, comp.atomic)}
                            </span>
                          </RouteLink>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-3 py-3 text-xs text-muted-foreground">
                      {trFormat(lang, 'No components match "{query}".', {
                        query: searchQuery.trim(),
                      })}
                    </div>
                  )
                ) : (
                  <div className="space-y-0.5">
                    {ALL_CATALOG_ITEMS.slice()
                      .sort((a, b) =>
                        tr(lang, a.name).localeCompare(tr(lang, b.name), lang)
                      )
                      .map((comp) => {
                        const target = `/components/${comp.id}`;
                        return (
                          <RouteLink
                            key={comp.id}
                            to={target}
                            onClick={onNavigate}
                            className={navItemClass(pathname === target)}
                          >
                            <span className="truncate">{tr(lang, comp.name)}</span>
                          </RouteLink>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Bottom Des Brand + beta badge + quick menu (Language / Reset) */}
      <div ref={brandMenuRef} className="relative px-4 py-3.5 border-t border-border/50 shrink-0">
        {brandMenuOpen && (
          <div
            style={{ borderWidth: "var(--border-width)" }}
            className="absolute left-3 bottom-full mb-2 w-56 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-1.5 shadow-elevated text-xs z-50 space-y-0.5"
          >
            <div className="px-2.5 py-1.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-foreground">
                <span>Des</span>
                <span className="text-[10px] font-mono font-medium uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground leading-none">
                  beta
                </span>
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {isSpanish ? "ES · Beta" : "EN"}
              </span>
            </div>
            <div className="my-1 h-px bg-border/60" />

            <RouteLink
              to="/"
              onClick={() => {
                setBrandMenuOpen(false);
                onNavigate?.();
              }}
              className="w-full px-2.5 py-1.5 rounded-item flex items-center gap-2 text-foreground hover:bg-accent transition-colors"
            >
              <LiveIcon name="home" size={13} scaleWithSystem={false} className="text-muted-foreground" />
              <span>{tr(lang, "Introduction")}</span>
            </RouteLink>

            {!isSpanish ? (
              <button
                type="button"
                onClick={() => handleSwitchLanguage("es")}
                className="w-full px-2.5 py-1.5 rounded-item flex items-center justify-between text-foreground hover:bg-accent transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <LiveIcon
                    name="globe"
                    size={13}
                    scaleWithSystem={false}
                    className="text-primary"
                  />
                  <span>Cambiar a español</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-muted text-muted-foreground">
                    Beta
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">ES</span>
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                className="w-full px-2.5 py-1.5 rounded-item flex items-center justify-between text-foreground hover:bg-accent transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <LiveIcon
                    name="globe"
                    size={13}
                    scaleWithSystem={false}
                    className="text-primary"
                  />
                  <span>Volver a inglés</span>
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">EN</span>
              </button>
            )}

            <div className="my-1 h-px bg-border/60" />

            <button
              type="button"
              onClick={() => {
                resetConfig();
                setBrandMenuOpen(false);
                toast.success(tr(lang, "Reset to default preset"));
              }}
              className="w-full px-2.5 py-1.5 rounded-item flex items-center gap-2 text-foreground hover:bg-accent transition-colors cursor-pointer"
            >
              <LiveIcon name="rotate-ccw" size={13} scaleWithSystem={false} className="text-muted-foreground" />
              <span>{tr(lang, "Reset defaults")}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          aria-expanded={brandMenuOpen}
          onClick={() => setBrandMenuOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-2 font-display font-bold tracking-tight text-sm text-foreground leading-none hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <span>Des</span>
            <span className="text-[10px] font-mono font-medium uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground leading-none">
              beta
            </span>
          </span>
          <LiveIcon
            name="chevron-down"
            size={12}
            scaleWithSystem={false}
            className={cn(
              "text-muted-foreground transition-transform duration-150",
              brandMenuOpen ? "rotate-0" : "rotate-180"
            )}
          />
        </button>
      </div>
    </aside>
  );
};
