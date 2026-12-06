import React from "react";
import {
  Download,
  FileCode2,
  FileText,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { useDesignSystem } from "@/context/DesignSystemContext";

interface DesTopBarProps {
  onOpenExportModal: (defaultTab?: "md" | "html") => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const DesTopBar: React.FC<DesTopBarProps> = ({
  onOpenExportModal,
  onToggleSidebar,
  isSidebarOpen,
  searchQuery,
  onSearchChange,
}) => {
  const { config, updateConfig, resetConfig } = useDesignSystem();

  return (
    <header className="h-12 pl-3 pr-4 sm:pr-6 border-b border-border/70 bg-background/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 select-none z-40">
      {/* Left: Editable System Title Pill (Asbtro StudioTopBar pattern) */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            isSidebarOpen
              ? "bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white"
              : "bg-shell border-border text-foreground hover:bg-stone"
          }`}
          title="Abrir / cerrar ajustes del sistema de diseño"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Tokens</span>
        </button>

        <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-border/80 bg-shell/60 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors min-w-0">
          <input
            type="text"
            value={config.systemName}
            onChange={(e) => updateConfig({ systemName: e.target.value })}
            aria-label="Nombre del sistema de diseño"
            className="text-[12px] font-semibold text-foreground bg-transparent outline-none truncate max-w-[125px] sm:max-w-[200px]"
            placeholder="Des Design System"
          />
          <span className="text-[10px] font-mono text-muted-foreground bg-stone px-1.5 py-0.5 rounded shrink-0 hidden md:inline">
            66 UI · Vibe Ready
          </span>
        </div>
      </div>

      {/* Center: Quick Filter across all 66 components & foundations */}
      <div className="hidden md:flex items-center flex-1 max-w-xs relative">
        <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filtrar los 66 componentes (ej. Trace, Button, Modal)..."
          className="w-full h-8 pl-8 pr-3 text-xs rounded-lg bg-shell/70 border border-border/80 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Right: Theme Mode, Reset & Dual Export Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() =>
            updateConfig({ mode: config.mode === "dark" ? "light" : "dark" })
          }
          className="h-8 w-8 rounded-lg border border-border/80 bg-shell/60 hover:bg-stone flex items-center justify-center text-foreground transition-colors cursor-pointer"
          title={config.mode === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          {config.mode === "dark" ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={resetConfig}
          className="h-8 w-8 rounded-lg border border-border/80 bg-shell/60 hover:bg-stone flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          title="Restaurar Folio4 original"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenExportModal("html")}
          className="hidden sm:inline-flex h-8 px-2.5 text-xs font-medium rounded-lg border border-border bg-background hover:bg-shell text-foreground items-center gap-1.5 transition-colors cursor-pointer"
          title="Exportar guía visual en HTML standalone"
        >
          <FileCode2 className="h-3.5 w-3.5 text-muted-foreground" />
          <span>HTML</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenExportModal("md")}
          className="h-8 px-3 text-xs font-semibold rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90 inline-flex items-center gap-1.5 transition-opacity cursor-pointer"
          title="Descargar DESIGN.md para Vibe Coding o HTML"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Exportar</span>
          <span className="font-mono text-[10px] opacity-80 inline-flex items-center gap-0.5">
            <FileText className="h-3 w-3 sm:hidden" />
            DESIGN.md
          </span>
        </button>
      </div>
    </header>
  );
};
