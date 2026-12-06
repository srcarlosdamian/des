import React, { useMemo, useState } from "react";
import { Toaster } from "sonner";
import { DesignSystemProvider, useDesignSystem } from "@/context/DesignSystemContext";
import { DesTopBar } from "@/components/studio/DesTopBar";
import { DesLeftDock, type DockTabId } from "@/components/studio/DesLeftDock";
import { ExportModal } from "@/components/studio/ExportModal";
import { SectionResearchAndFoundations } from "@/components/ds/SectionResearchAndFoundations";
import { ALL_66_COMPONENTS } from "@/components/ds/CatalogRegistry";
import { DSSectionHeader, EditorialPill } from "@/components/ds/DSShared";
import { CatalogPart1 } from "@/components/ds/CatalogPart1";
import { CatalogPart2 } from "@/components/ds/CatalogPart2";
import { CatalogPart3 } from "@/components/ds/CatalogPart3";
import { CatalogPart4 } from "@/components/ds/CatalogPart4";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const StudioWorkspace: React.FC = () => {
  const { config } = useDesignSystem();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeDockTab, setActiveDockTab] = useState<DockTabId>("presets");
  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("Todos");
  const [exportModalState, setExportModalState] = useState<{
    open: boolean;
    tab: "md" | "html";
  }>({ open: false, tab: "md" });

  const allGroups = useMemo(() => {
    const set = new Set<string>(["Todos"]);
    for (const c of ALL_66_COMPONENTS) set.add(c.group);
    return Array.from(set);
  }, []);

  const visibleComponentIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = ALL_66_COMPONENTS.filter((c) => {
      if (groupFilter !== "Todos" && c.group !== groupFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
      );
    });
    return new Set(filtered.map((c) => c.id));
  }, [searchQuery, groupFilter]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-background text-foreground">
      {/* Top Studio Bar (Asbtro StudioTopBar pattern) */}
      <DesTopBar
        isSidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onOpenExportModal={(tab = "md") =>
          setExportModalState({ open: true, tab })
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Studio Body: Left Asbtro Dock + Right Scrollable Documentation Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <DesLeftDock
          isOpen={sidebarOpen}
          onToggleOpen={() => setSidebarOpen((o) => !o)}
          activeTab={activeDockTab}
          onTabSelect={(tab) => setActiveDockTab(tab)}
          componentEntries={ALL_66_COMPONENTS}
          onOpenExportModal={(tab = "md") =>
            setExportModalState({ open: true, tab })
          }
        />

        {/* Scrollable Design System Documentation Canvas */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-20">
            {/* Quick Section Jump Bar */}
            <nav
              aria-label="Secciones del documento"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-border/60 text-xs"
            >
              {[
                { href: "#investigacion", label: "01 · Investigación & Íconos" },
                { href: "#colores", label: "02 · Escalas 50–950" },
                { href: "#tipografia", label: "03 · Tipografía & Displays" },
                { href: "#fondos", label: "04 · Fondos & Retículas M3" },
                { href: "#componentes-66", label: "05 · Los 66 Componentes" },
              ].map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  className="px-3 py-1.5 rounded-control hover:bg-shell text-muted-foreground hover:text-foreground font-medium whitespace-nowrap transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </nav>

            {/* Sections 01 - 04: Research, Icons, Color Scales, Type Scales, Material Grids */}
            {!searchQuery.trim() && (
              <SectionResearchAndFoundations
                onOpenSidebarTab={(t) => {
                  setActiveDockTab(t);
                  setSidebarOpen(true);
                }}
                onOpenExportModal={(tab) =>
                  setExportModalState({ open: true, tab })
                }
              />
            )}

            {/* Section 05: All 66 Components */}
            <section className="space-y-8">
              <DSSectionHeader
                id="componentes-66"
                eyebrow="05 · Inventario Oficial Completo (66 / 66 Elementos)"
                title="Todos los Componentes Documentados e Interactivos"
                description="Los 66 componentes completos de shadcn/ui —incluyendo las nuevas primitivas conversacionales y agénticas (Attachment, Bubble, Code Block, Marker, Message, Message Scroller, Questionnaire, Trace)— estilizados con la estética de Folio4 y tus tokens activos."
                badge={`${visibleComponentIds.size} de 66 visibles`}
              />

              {/* Group Filter Strip + Mobile Search */}
              <div className="space-y-3">
                <div className="md:hidden">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar entre los 66 componentes..."
                    className="w-full h-9 px-3 rounded-control border border-input bg-background text-xs"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {allGroups.map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setGroupFilter(grp)}
                      className={`px-3 py-1.5 rounded-control text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        groupFilter === grp
                          ? "bg-foreground text-background"
                          : "bg-shell text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              {/* 66 Interactive Component Cards */}
              {visibleComponentIds.size === 0 ? (
                <div className="p-12 text-center rounded-card bg-shell space-y-2">
                  <p className="text-sm font-medium">
                    Ningún componente coincide con "{searchQuery}"
                  </p>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setGroupFilter("Todos");
                    }}
                  >
                    Mostrar los 66 componentes
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  <CatalogPart1 visibleIds={visibleComponentIds} />
                  <CatalogPart2 visibleIds={visibleComponentIds} />
                  <CatalogPart3 visibleIds={visibleComponentIds} />
                  <CatalogPart4 visibleIds={visibleComponentIds} />
                </div>
              )}
            </section>

            {/* Folio4 Signature Editorial Tonal Footer */}
            <footer className="rounded-card bg-primary-soft p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <EditorialPill variant="ink">Des · Vibe Coding Ready</EditorialPill>
                <h3 className="ds-heading text-2xl sm:text-3xl text-foreground">
                  ¿Listo para construir tu siguiente proyecto con {config.systemName}?
                </h3>
                <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                  Descarga tu especificación <code className="font-mono">DESIGN.md</code> y colócala en la raíz del repositorio para que cualquier agente de IA respete tus colores, tipografías, sombras y los 66 componentes.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Button
                  onClick={() => setExportModalState({ open: true, tab: "md" })}
                >
                  <Download className="h-4 w-4" />
                  Descargar DESIGN.md
                </Button>
                <Button
                  variant="stone"
                  onClick={() =>
                    setExportModalState({ open: true, tab: "html" })
                  }
                >
                  Descargar HTML
                </Button>
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Dual Export Modal (DESIGN.md + Standalone HTML) */}
      <ExportModal
        open={exportModalState.open}
        initialTab={exportModalState.tab}
        onClose={() => setExportModalState((s) => ({ ...s, open: false }))}
      />

      <Toaster position="bottom-right" richColors />
    </div>
  );
};

export default function App() {
  return (
    <DesignSystemProvider>
      <StudioWorkspace />
    </DesignSystemProvider>
  );
}
