import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast, Toaster } from "sonner";
import { DesignSystemProvider, useDesignSystem } from "@/context/DesignSystemContext";
import { RouterProvider, RouteLink, useRouter } from "@/lib/router";
import { captureException } from "@/lib/telemetry";
import { LeftDocsNav } from "@/components/studio/LeftDocsNav";
import { RightSettingsDock } from "@/components/studio/RightSettingsDock";
import { BodyInspectorHelper } from "@/components/studio/BodyInspectorHelper";
import { ALL_CATALOG_ITEMS } from "@/components/ds/CatalogRegistry";
import { LiveIcon } from "@/components/ds/LiveIcon";
import {
  VALID_EXPORT_FORMATS,
  type ExportFormat,
  type ExportScope,
} from "@/lib/exporters";
import { tr, trFormat, type AppLanguage } from "@/lib/i18n";

const ExportModal = lazy(() =>
  import("@/components/studio/ExportModal").then((m) => ({
    default: m.ExportModal,
  }))
);
const IntroView = lazy(() =>
  import("@/components/ds/IntroView").then((m) => ({ default: m.IntroView }))
);
const ComponentsIndexView = lazy(() =>
  import("@/components/ds/ComponentsIndexView").then((m) => ({
    default: m.ComponentsIndexView,
  }))
);
const TestView = lazy(() =>
  import("@/components/ds/TestView").then((m) => ({ default: m.TestView }))
);
const StylesView = lazy(() =>
  import("@/components/ds/StylesView").then((m) => ({ default: m.StylesView }))
);
const ComponentDetailView = lazy(() =>
  import("@/components/ds/ComponentDetailView").then((m) => ({
    default: m.ComponentDetailView,
  }))
);

class ViewErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string; lang: AppLanguage },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode; resetKey: string; lang: AppLanguage }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const msg = error?.message || "";
    const isChunkError =
      /Failed to fetch dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk/i.test(
        msg
      );
    if (isChunkError) {
      try {
        const last = Number(sessionStorage.getItem("des_chunk_reload_at") || "0");
        const now = Date.now();
        if (now - last >= 15000) {
          sessionStorage.setItem("des_chunk_reload_at", String(now));
          const url = new URL(window.location.href);
          url.searchParams.set("_v", String(now));
          window.location.replace(url.toString());
          return;
        }
      } catch {
        // fall through to Sentry if sessionStorage/reload fails
      }
    }
    captureException(error, {
      extra: { componentStack: errorInfo.componentStack },
    });
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      const { lang } = this.props;
      return (
        <div className="py-16 text-center space-y-4">
          <div className="inline-flex px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-300 text-xs font-mono">
            {tr(lang, "Error loading view")}
          </div>
          <h1 className="ds-heading text-2xl text-foreground">
            {tr(lang, "Something went wrong")}
          </h1>
          <p className="text-xs text-muted-foreground max-w-md mx-auto font-mono">
            {this.state.error.message || tr(lang, "Unexpected rendering or chunk error.")}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                fetch(window.location.href, { cache: "reload" })
                  .catch(() => {})
                  .finally(() => window.location.reload());
              }}
              className="h-8 px-3 rounded-button bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
            >
              {tr(lang, "Reload page")}
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem("des_studio_system_v8");
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              className="h-8 px-3 rounded-button border border-border text-xs font-medium text-foreground cursor-pointer"
            >
              {tr(lang, "Reset preset & reload")}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const StudioWorkspace: React.FC = () => {
  const { pathname } = useRouter();
  const {
    config,
    resolvedMode,
    isSharedPreview,
    saveSharedPreview,
    restoreSavedStudio,
  } = useDesignSystem();
  const lang = config.language;
  const mainRef = useRef<HTMLElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [exportModalState, setExportModalState] = useState<{
    open: boolean;
    format: ExportFormat;
    scope: ExportScope;
    includedComponentIds?: string[];
  }>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const exp = params.get("export") as ExportFormat | null;
      const validFormats = new Set<ExportFormat>(VALID_EXPORT_FORMATS);
      const validScopes = new Set<ExportScope>(["full", "tokens", "compact"]);
      const rawScope = params.get("scope") as ExportScope | null;
      const parsedScope: ExportScope = rawScope && validScopes.has(rawScope) ? rawScope : "full";
      const rawComponents = params.get("components");
      let parsedComponents: string[] | undefined;
      if (rawComponents) {
        const validIds = new Set<string>(ALL_CATALOG_ITEMS.map((item) => item.id));
        const filtered = rawComponents
          .split(",")
          .map((id) => id.trim())
          .filter((id) => validIds.has(id));
        if (filtered.length > 0) {
          parsedComponents = filtered;
        }
      }
      if (exp && validFormats.has(exp)) {
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete("export");
          cleanUrl.searchParams.delete("scope");
          cleanUrl.searchParams.delete("components");
          window.history.replaceState({}, "", cleanUrl.toString());
        } catch {
          // ignore
        }
        return {
          open: true,
          format: exp,
          scope: parsedScope,
          includedComponentIds: parsedComponents,
        };
      }
    }
    return { open: false, format: "md", scope: "full" };
  });

  const [scrollFade, setScrollFade] = useState({ top: false, bottom: false });

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const syncFade = () => {
      const top = el.scrollTop > 8;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 8;
      setScrollFade((prev) =>
        prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
      );
    };
    syncFade();
    el.addEventListener("scroll", syncFade, { passive: true });
    const ro = new ResizeObserver(syncFade);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", syncFade);
      ro.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  const isIntro = cleanPath === "/" || cleanPath === "/ui" || cleanPath === "/intro";
  const isStyles = cleanPath === "/styles" || cleanPath.startsWith("/styles/");
  const styleSection = cleanPath.startsWith("/styles/")
    ? cleanPath.slice("/styles/".length)
    : "color";
  const isComponentsIndex =
    cleanPath === "/ui/components" || cleanPath === "/components";
  const isTestView = cleanPath === "/test" || cleanPath === "/ui/test";
  const componentMatch = cleanPath.startsWith("/ui/components/")
    ? cleanPath.slice("/ui/components/".length)
    : cleanPath.startsWith("/components/")
    ? cleanPath.slice("/components/".length)
    : null;
  const isUnknownRoute =
    !isIntro && !isStyles && !isComponentsIndex && !isTestView && !componentMatch;

  useEffect(() => {
    const styleSectionTitleMap: Record<string, string> = {
      color: tr(lang, "Color"),
      typography: tr(lang, "Typography"),
      spacing: tr(lang, "Spacing & Radius"),
      elevation: tr(lang, "Elevation & Borders"),
    };
    if (componentMatch) {
      const comp = ALL_CATALOG_ITEMS.find((c) => c.id === componentMatch);
      document.title = comp
        ? `${tr(lang, comp.name)} — ${tr(lang, "Des Design System")}`
        : tr(lang, "404 · Component Not Found — Des");
    } else if (isStyles) {
      const sectionLabel = styleSectionTitleMap[styleSection] ?? styleSection;
      document.title = `${tr(lang, "Styles")} · ${sectionLabel} — ${tr(lang, "Des Design System")}`;
    } else if (isComponentsIndex) {
      document.title = tr(lang, "Components — Des Design System");
    } else if (isTestView) {
      document.title = tr(lang, "Test Playground — Des Design System");
    } else if (isUnknownRoute) {
      document.title = tr(lang, "404 · Page Not Found — Des");
    } else {
      document.title = tr(lang, "Des — Design System Studio");
    }
  }, [componentMatch, isStyles, styleSection, isComponentsIndex, isTestView, isUnknownRoute, lang]);

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-background text-foreground relative">
      {isSharedPreview && (
        <div
          role="status"
          className="shrink-0 z-40 w-full border-b border-border bg-muted/85 backdrop-blur-sm px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary shrink-0">
              <LiveIcon name="eye" size={12} scaleWithSystem={false} />
            </span>
            <p className="text-foreground truncate">
              Previewing shared system{" "}
              <span className="font-semibold">{config.systemName}</span>
              <span className="hidden sm:inline text-muted-foreground">
                {" "}
                — your saved studio is untouched.
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                saveSharedPreview();
                toast.success(`Saved "${config.systemName}" to your studio`);
              }}
              className="h-7 px-2.5 rounded-button bg-primary text-primary-foreground text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <LiveIcon name="check" size={12} scaleWithSystem={false} />
              <span>Save to my studio</span>
            </button>
            <button
              type="button"
              onClick={() => {
                restoreSavedStudio();
                toast.success("Restored your saved studio");
              }}
              className="h-7 px-2.5 rounded-button border border-border bg-background/80 text-foreground text-xs font-medium inline-flex items-center gap-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <LiveIcon name="rotate-ccw" size={12} scaleWithSystem={false} />
              <span>Restore my studio</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 w-full overflow-hidden flex relative">
        {/* Mobile-only floating sidebar trigger (no top header bar) */}
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          className={`lg:hidden fixed start-3.5 z-30 h-8 w-8 rounded-item bg-sidebar/90 backdrop-blur-sm shadow-control flex items-center justify-center text-foreground cursor-pointer ${
            isSharedPreview ? "top-14" : "top-3.5"
          }`}
          aria-label={tr(lang, "Toggle navigation")}
        >
        <LiveIcon
          name={mobileNavOpen ? "x" : "menu"}
          size={15}
          scaleWithSystem={false}
        />
      </button>

      {/* Desktop Left Sidebar (with embedded Des logo + Theme/Reset) */}
      <div className="hidden lg:block h-full">
        <LeftDocsNav />
      </div>

      {/* Mobile Left Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr(lang, "Navigation")}
          className="fixed inset-0 z-50 bg-black/30 lg:hidden flex"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full shadow-elevated"
          >
            <LeftDocsNav onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Full-Height Center Canvas + Fixed Bottom Inspector */}
      <div className="flex-1 min-w-0 h-full flex flex-col relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-background to-transparent z-20 transition-opacity duration-200 ${
            scrollFade.top ? "opacity-100" : "opacity-0"
          }`}
        />
        <main ref={mainRef} className="flex-1 overflow-y-auto relative min-w-0">
        <div className="max-w-4xl mx-auto px-5 sm:px-12 pt-16 pb-10 lg:py-14">
          <ViewErrorBoundary resetKey={cleanPath} lang={lang}>
            <Suspense
              fallback={
                <div className="py-16 text-xs text-muted-foreground font-mono">
                  {tr(lang, "Loading view...")}
                </div>
              }
            >
              {componentMatch ? (
                <ComponentDetailView slug={componentMatch} />
              ) : isStyles ? (
                <StylesView section={styleSection} />
              ) : isComponentsIndex ? (
                <ComponentsIndexView />
              ) : isTestView ? (
                <TestView />
              ) : isIntro ? (
                <IntroView />
              ) : (
                <div className="py-16 text-center space-y-4">
                  <div className="inline-flex px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-mono">
                    {tr(lang, "404 · Page not found")}
                  </div>
                  <h1 className="ds-heading text-2xl sm:text-3xl text-foreground">
                    {trFormat(lang, "Route “{path}” not found", { path: cleanPath })}
                  </h1>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    {tr(
                      lang,
                      "Check the URL or return to the Des Design System home or component catalog."
                    )}
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <RouteLink
                      to="/"
                      className="h-8 px-3.5 rounded-button bg-primary text-primary-foreground text-xs font-medium inline-flex items-center"
                    >
                      {tr(lang, "Back to Home")}
                    </RouteLink>
                    <RouteLink
                      to="/components"
                      className="h-8 px-3.5 rounded-button border border-border text-xs font-medium text-foreground inline-flex items-center hover:bg-muted"
                    >
                      {tr(lang, "Browse Components")}
                    </RouteLink>
                  </div>
                </div>
              )}
            </Suspense>
          </ViewErrorBoundary>
        </div>
        </main>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-9 left-0 right-0 h-10 bg-gradient-to-t from-background to-transparent z-20 transition-opacity duration-200 ${
            scrollFade.bottom ? "opacity-100" : "opacity-0"
          }`}
        />
        <BodyInspectorHelper mainRef={mainRef} />
      </div>

        {/* Right Collapsible Configurator Rail & Bottom Export Tab */}
        <RightSettingsDock
          onOpenPreviewModal={(format, scope, includedComponentIds) =>
            setExportModalState({ open: true, format, scope, includedComponentIds })
          }
        />
      </div>

      {/* Optional Code Preview Modal (opened from bottom-right Export tab) */}
      {exportModalState.open && (
        <ViewErrorBoundary resetKey={`export-modal-${exportModalState.format}`} lang={lang}>
          <Suspense fallback={null}>
            <ExportModal
              open={exportModalState.open}
              initialFormat={exportModalState.format}
              initialScope={exportModalState.scope}
              includedComponentIds={exportModalState.includedComponentIds}
              onClose={() => setExportModalState((s) => ({ ...s, open: false }))}
            />
          </Suspense>
        </ViewErrorBoundary>
      )}

      <Toaster
        position="bottom-center"
        offset={52}
        theme={resolvedMode}
        toastOptions={{
          style: {
            background: "hsl(var(--popover))",
            color: "hsl(var(--popover-foreground))",
            borderColor: "hsl(var(--border))",
            borderWidth: "var(--border-width)",
            borderStyle: "solid",
            borderRadius: "var(--radius-card)",
            fontFamily: "var(--font-sans)",
            boxShadow: "var(--shadow-elevated)",
          },
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <DesignSystemProvider>
        <StudioWorkspace />
      </DesignSystemProvider>
    </RouterProvider>
  );
}
