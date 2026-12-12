import React, { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { DesignSystemProvider } from "@/context/DesignSystemContext";
import { RouterProvider, useRouter } from "@/lib/router";
import { LeftDocsNav } from "@/components/studio/LeftDocsNav";
import { RightSettingsDock } from "@/components/studio/RightSettingsDock";
import { ExportModal } from "@/components/studio/ExportModal";
import { IntroView } from "@/components/ds/IntroView";
import { ComponentsIndexView } from "@/components/ds/ComponentsIndexView";
import { TestView } from "@/components/ds/TestView";
import { ComponentDetailView } from "@/components/ds/ComponentDetailView";
import { LiveIcon } from "@/components/ds/LiveIcon";
import type { ExportFormat, ExportScope } from "@/lib/exporters";

const StudioWorkspace: React.FC = () => {
  const { pathname } = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [exportModalState, setExportModalState] = useState<{
    open: boolean;
    format: ExportFormat;
    scope: ExportScope;
    includedComponentIds?: string[];
  }>({ open: false, format: "md", scope: "full" });

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  useEffect(() => {
    document.title = "Des — Design System Studio";
  }, [cleanPath]);

  const isComponentsIndex =
    cleanPath === "/ui/components" || cleanPath === "/components";
  const isTestView = cleanPath === "/test" || cleanPath === "/ui/test";
  const componentMatch = cleanPath.startsWith("/ui/components/")
    ? cleanPath.slice("/ui/components/".length)
    : cleanPath.startsWith("/components/")
    ? cleanPath.slice("/components/".length)
    : null;

  return (
    <div className="h-dvh w-full overflow-hidden flex bg-background text-foreground relative">
      {/* Mobile-only floating sidebar trigger (no top header bar) */}
      <button
        type="button"
        onClick={() => setMobileNavOpen((o) => !o)}
        className="lg:hidden fixed top-3.5 left-3.5 z-30 h-8 w-8 rounded-item bg-sidebar/90 backdrop-blur-sm shadow-control flex items-center justify-center text-foreground cursor-pointer"
        aria-label="Toggle navigation"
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
          className="fixed inset-0 z-40 bg-black/30 lg:hidden flex"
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

      {/* Full-Height Center Canvas */}
      <main ref={mainRef} className="flex-1 overflow-y-auto relative">
        <div className="max-w-4xl mx-auto px-6 sm:px-12 py-10 sm:py-14">
          {componentMatch ? (
            <ComponentDetailView slug={componentMatch} />
          ) : isComponentsIndex ? (
            <ComponentsIndexView />
          ) : isTestView ? (
            <TestView />
          ) : (
            <IntroView />
          )}
        </div>
      </main>

      {/* Right Collapsible Configurator Rail & Bottom Export Tab */}
      <RightSettingsDock
        onOpenPreviewModal={(format, scope, includedComponentIds) =>
          setExportModalState({ open: true, format, scope, includedComponentIds })
        }
      />

      {/* Optional Code Preview Modal (opened from bottom-right Export tab) */}
      <ExportModal
        open={exportModalState.open}
        initialFormat={exportModalState.format}
        initialScope={exportModalState.scope}
        includedComponentIds={exportModalState.includedComponentIds}
        onClose={() => setExportModalState((s) => ({ ...s, open: false }))}
      />

      <Toaster position="bottom-right" />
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
