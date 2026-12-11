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
import { ModularHub } from "@/components/modular/ModularHub";
import { MOD_TOOLS } from "@/data/mods";

// Standard Modular tools are code-split so the Home and UID stay light.
const HelixTool = React.lazy(() =>
  import("@/mods/helix/HelixTool").then((m) => ({ default: m.HelixTool }))
);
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
  }>({ open: false, format: "md", scope: "full" });

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  useEffect(() => {
    const uidTool = MOD_TOOLS[0];
    if (cleanPath === "/") {
      document.title = "Modular — Vibe Coding & Creative Tools for Visual Designers";
    } else if (cleanPath.startsWith("/ui") && uidTool) {
      document.title = uidTool.seoTitle.en;
    }
  }, [cleanPath]);

  const isComponentsIndex =
    cleanPath === "/ui/components" || cleanPath === "/components";
  const isTestView = cleanPath === "/ui/test";
  const componentMatch = cleanPath.startsWith("/ui/components/")
    ? cleanPath.slice("/ui/components/".length)
    : cleanPath.startsWith("/components/")
    ? cleanPath.slice("/components/".length)
    : null;

  return (
    <div className="h-dvh w-full overflow-hidden flex bg-background text-foreground relative">
      {/* Global Ambient Chromatic Light Mesh (active when Ambient Light / Glass mode is enabled) */}
      <div
        aria-hidden="true"
        className="ds-ambient-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-[18%] h-[420px] w-[420px] rounded-full bg-primary/18 dark:bg-primary/22 blur-[120px]" />
        <div className="absolute top-[38%] -right-24 h-[380px] w-[380px] rounded-full bg-secondary/16 dark:bg-secondary/20 blur-[120px]" />
        <div className="absolute -bottom-32 left-[42%] h-[400px] w-[400px] rounded-full bg-tertiary/16 dark:bg-tertiary/20 blur-[120px]" />
      </div>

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
      <div className="hidden lg:block h-full relative z-10">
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
      <main ref={mainRef} className="flex-1 overflow-y-auto relative z-10">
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
        onOpenPreviewModal={(format, scope) =>
          setExportModalState({ open: true, format, scope })
        }
      />

      {/* Optional Code Preview Modal (opened from bottom-right Export tab) */}
      <ExportModal
        open={exportModalState.open}
        initialFormat={exportModalState.format}
        initialScope={exportModalState.scope}
        onClose={() => setExportModalState((s) => ({ ...s, open: false }))}
      />

      <Toaster position="bottom-right" />
    </div>
  );
};

// Top-level route switch: Modular ("/") never mounts the UID DesignSystemProvider,
// so UID tokens, button finishes, borders, and icons can never leak into the Home.
const AppRoutes: React.FC = () => {
  const { pathname } = useRouter();
  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  useEffect(() => {
    if (cleanPath === "/") {
      document.title = "Modular — Vibe Coding & Creative Tools for Visual Designers";
    }
  }, [cleanPath]);

  if (cleanPath === "/") {
    return <ModularHub />;
  }

  if (cleanPath === "/helix" || cleanPath.startsWith("/helix/")) {
    return (
      <React.Suspense fallback={<div className="h-dvh w-full bg-[#17191C]" />}>
        <HelixTool />
      </React.Suspense>
    );
  }

  return (
    <DesignSystemProvider>
      <StudioWorkspace />
    </DesignSystemProvider>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
