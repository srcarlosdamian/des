import React, { useMemo, useState } from "react";
import {
  Box,
  Check,
  Compass,
  Download,
  Layers,
  ListFilter,
  Moon,
  Palette,
  PanelLeftClose,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Type,
} from "lucide-react";
import {
  DESIGN_PRESETS,
  useDesignSystem,
  type IconLibraryChoice,
  type PrimaryInkMode,
  type ShadowStyle,
  type SurfaceStyle,
} from "@/context/DesignSystemContext";
import {
  ALL_COLOR_SCALES,
  SHADE_STEPS,
  type ShadeStep,
} from "@/lib/colorEngine";
import {
  ensureFontLoaded,
  FONT_CATALOG,
  type FontCategory,
  type FontFoundry,
} from "@/lib/fontCatalog";
import { cn } from "@/lib/utils";

export type DockTabId =
  | "presets"
  | "colors"
  | "typography"
  | "geometry"
  | "icons"
  | "index";

interface DockTabItem {
  id: DockTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  drawerTitle: string;
}

const DOCK_TABS: DockTabItem[] = [
  { id: "presets", label: "Presets", icon: Sparkles, drawerTitle: "Presets del Sistema" },
  { id: "colors", label: "Colores", icon: Palette, drawerTitle: "Escalas & Tokens 50–950" },
  { id: "typography", label: "Fuentes", icon: Type, drawerTitle: "Tipografía Multi-Foundry (215+)" },
  { id: "geometry", label: "Bordes", icon: Box, drawerTitle: "Radios, Bordes & Sombras" },
  { id: "icons", label: "Íconos", icon: Compass, drawerTitle: "Íconos & Reglas Vibe Coding" },
  { id: "index", label: "66 UI", icon: Layers, drawerTitle: "Índice de los 66 Componentes" },
];

export interface ComponentNavEntry {
  id: string;
  name: string;
  group: string;
  isNew?: boolean;
}

interface DesLeftDockProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  activeTab: DockTabId;
  onTabSelect: (tab: DockTabId) => void;
  componentEntries: ComponentNavEntry[];
  onOpenExportModal: (tab?: "md" | "html") => void;
}

export const DesLeftDock: React.FC<DesLeftDockProps> = ({
  isOpen,
  onToggleOpen,
  activeTab,
  onTabSelect,
  componentEntries,
  onOpenExportModal,
}) => {
  const { config, scales, updateConfig, applyPreset, resetConfig } = useDesignSystem();

  // Typography explorer filters
  const [fontTarget, setFontTarget] = useState<"display" | "body" | "mono">("display");
  const [fontSearch, setFontSearch] = useState("");
  const [foundryFilter, setFoundryFilter] = useState<"all" | FontFoundry>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | FontCategory>("all");
  const [customFontInput, setCustomFontInput] = useState("");

  // Component quick jump filter
  const [compFilter, setCompFilter] = useState("");

  const handleDockTabClick = (tabId: DockTabId) => {
    if (activeTab === tabId && isOpen) {
      onToggleOpen();
    } else {
      onTabSelect(tabId);
      if (!isOpen) onToggleOpen();
    }
  };

  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    return FONT_CATALOG.filter((f) => {
      if (foundryFilter !== "all" && f.foundry !== foundryFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (fontTarget === "mono" && categoryFilter === "all" && !q) {
        // Show mono first when editing mono, or allow all if searched
        return true;
      }
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.foundryLabel.toLowerCase().includes(q) ||
        (f.vibe && f.vibe.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (fontTarget === "mono") {
        if (a.category === "mono" && b.category !== "mono") return -1;
        if (a.category !== "mono" && b.category === "mono") return 1;
      }
      return 0;
    });
  }, [fontSearch, foundryFilter, categoryFilter, fontTarget]);

  const applyFontToTarget = (fontName: string) => {
    ensureFontLoaded(fontName);
    if (fontTarget === "display") updateConfig({ displayFont: fontName });
    else if (fontTarget === "body") updateConfig({ bodyFont: fontName });
    else updateConfig({ monoFont: fontName });
  };

  const currentTargetFont =
    fontTarget === "display"
      ? config.displayFont
      : fontTarget === "body"
      ? config.bodyFont
      : config.monoFont;

  const filteredComponents = useMemo(() => {
    const q = compFilter.trim().toLowerCase();
    if (!q) return componentEntries;
    return componentEntries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
    );
  }, [compFilter, componentEntries]);

  const activeMeta = DOCK_TABS.find((t) => t.id === activeTab) ?? DOCK_TABS[0];

  return (
    <div className="relative flex h-full shrink-0 select-none z-30 font-sans">
      {/* 1. ASBTRO SLIM LEFT DOCK (68px wide) */}
      <aside className="w-[68px] h-full flex flex-col items-center justify-between py-3.5 bg-neutral-50 dark:bg-neutral-950 shrink-0 z-40 border-r border-neutral-200/80 dark:border-neutral-800/80">
        <div className="flex flex-col items-center gap-2 w-full">
          {/* Des Monogram Mark */}
          <button
            type="button"
            onClick={onToggleOpen}
            className="h-9 w-9 rounded-lg flex items-center justify-center bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90 transition-opacity cursor-pointer font-mono font-bold text-xs tracking-tighter"
            title="Des Studio — Abrir / contraer panel de configuración"
          >
            Des
          </button>

          <div className="w-6 h-px bg-neutral-200/80 dark:bg-neutral-800/80 my-1" />

          {/* Vertical Dock Tabs (exact Asbtro StudioLeftDock anatomy) */}
          <nav className="flex flex-col items-center gap-1 w-full px-1.5" aria-label="Configuración del sistema">
            {DOCK_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && isOpen;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleDockTabClick(tab.id)}
                  className={cn(
                    "w-full py-2 px-1 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer",
                    isActive
                      ? "bg-neutral-200/85 dark:bg-neutral-800 text-foreground font-semibold"
                      : "text-neutral-500 hover:text-foreground hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50"
                  )}
                  title={`${tab.drawerTitle} (Clic para abrir/cerrar)`}
                >
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                  </div>
                  <span className="text-[11px] tracking-tight leading-tight text-center truncate max-w-full">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Dock Shortcuts */}
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenExportModal("md")}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-500 hover:text-foreground hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer"
            title="Exportar HTML o DESIGN.md"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetConfig}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-foreground hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer"
            title="Restablecer valores Folio4"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* 2. COLLAPSIBLE SETTINGS DRAWER (Asbtro Drawer Pattern) */}
      <div
        className={cn(
          "h-full flex flex-col bg-background/95 backdrop-blur-md transition-all duration-200 ease-out overflow-hidden z-30 border-r border-neutral-200/80 dark:border-neutral-800/80",
          isOpen
            ? "w-[330px] sm:w-[350px] opacity-100 shadow-[6px_0_20px_-6px_rgba(0,0,0,0.07)]"
            : "w-0 opacity-0 pointer-events-none border-r-0"
        )}
      >
        {/* Drawer Header */}
        <div className="h-12 px-4 border-b border-border/60 flex items-center justify-between shrink-0 bg-neutral-50/50 dark:bg-neutral-900/40">
          <div className="flex flex-col min-w-0 pr-2">
            <span className="text-[10px] font-mono font-medium text-muted-foreground uppercase tracking-wider leading-tight">
              Des Studio · Live Tokens
            </span>
            <span className="text-[12px] font-semibold text-foreground truncate leading-tight mt-0.5">
              {activeMeta.drawerTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-stone transition-colors cursor-pointer shrink-0"
            title="Contraer panel lateral"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Scrollable Controls */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-5 text-xs">
          {/* ==================== TAB 1: PRESETS ==================== */}
          {activeTab === "presets" && (
            <div className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                Elige una dirección estética curada o personaliza cada token. Todos los 66 componentes y el archivo <code className="font-mono text-[11px] bg-stone px-1 rounded">DESIGN.md</code> se actualizan en tiempo real.
              </p>

              {/* Quick Light/Dark & LTR/RTL Bar */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateConfig({ mode: config.mode === "light" ? "dark" : "light" })}
                  className="h-8 px-3 rounded-lg border border-border bg-shell hover:bg-stone flex items-center justify-center gap-1.5 font-medium cursor-pointer"
                >
                  {config.mode === "light" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>Modo: {config.mode === "light" ? "Claro" : "Oscuro"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateConfig({ direction: config.direction === "ltr" ? "rtl" : "ltr" })}
                  className="h-8 px-3 rounded-lg border border-border bg-shell hover:bg-stone flex items-center justify-center gap-1.5 font-mono font-medium cursor-pointer"
                >
                  <span>Dir: {config.direction.toUpperCase()}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {DESIGN_PRESETS.map((preset) => {
                  const active = config.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className={cn(
                        "w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-2",
                        active
                          ? "border-foreground bg-shell/90 ring-1 ring-foreground/20"
                          : "border-border/80 bg-background hover:bg-shell/60"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-foreground truncate">
                            {preset.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-stone text-muted-foreground shrink-0">
                            {preset.badge}
                          </span>
                        </div>
                        {active && <Check className="h-3.5 w-3.5 text-foreground shrink-0" />}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {preset.previewSwatches.map((hex, i) => (
                          <span
                            key={i}
                            className="h-5 flex-1 rounded-md border border-black/10 dark:border-white/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <p className="text-[11px] text-muted-foreground leading-snug">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 2: COLORS ==================== */}
          {activeTab === "colors" && (
            <div className="space-y-5">
              {/* Primary Color Picker + Step */}
              <div className="space-y-2.5 p-3 rounded-xl bg-shell/60 border border-border/70">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-foreground">Color Primario</label>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Activo: {scales.primaryActiveHex}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.primaryHex}
                    onChange={(e) => updateConfig({ primaryHex: e.target.value, presetId: "custom" })}
                    className="h-9 w-12 rounded-lg border border-border cursor-pointer bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    value={config.primaryHex}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                        updateConfig({ primaryHex: val, presetId: "custom" });
                      }
                    }}
                    className="h-9 flex-1 px-2.5 rounded-lg border border-border bg-background font-mono text-xs uppercase"
                  />
                </div>

                {/* Live Mini 50-950 Strip — click step to choose which step is Primary CTA */}
                <div>
                  <span className="text-[10px] font-mono text-muted-foreground block mb-1">
                    Paso usado en CTA primario ({config.primaryStepUsed}) — Folio usa 300, SaaS usa 600:
                  </span>
                  <div className="grid grid-cols-11 gap-0.5">
                    {scales.primary.map((s) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => updateConfig({ primaryStepUsed: s.step })}
                        title={`Usar primary-${s.step} (${s.hex}) como botón primario`}
                        className={cn(
                          "h-6 rounded-sm transition-transform cursor-pointer relative",
                          config.primaryStepUsed === s.step && "ring-2 ring-foreground scale-110 z-10"
                        )}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Ink Contrast Mode */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-muted-foreground">Texto sobre primario:</span>
                  <div className="inline-flex rounded-lg bg-stone p-0.5 gap-0.5">
                    {(
                      [
                        { id: "auto", label: "Auto" },
                        { id: "dark", label: "Espresso" },
                        { id: "light", label: "Blanco" },
                      ] as { id: PrimaryInkMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateConfig({ primaryInkMode: m.id })}
                        className={cn(
                          "px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer",
                          config.primaryInkMode === m.id
                            ? "bg-background text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Secondary Color Picker + Step */}
              <div className="space-y-2.5 p-3 rounded-xl bg-shell/60 border border-border/70">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-foreground">Color Secundario</label>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Activo: {scales.secondaryActiveHex}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.secondaryHex}
                    onChange={(e) => updateConfig({ secondaryHex: e.target.value, presetId: "custom" })}
                    className="h-9 w-12 rounded-lg border border-border cursor-pointer bg-transparent p-0.5"
                  />
                  <input
                    type="text"
                    value={config.secondaryHex}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                        updateConfig({ secondaryHex: val, presetId: "custom" });
                      }
                    }}
                    className="h-9 flex-1 px-2.5 rounded-lg border border-border bg-background font-mono text-xs uppercase"
                  />
                </div>

                <div>
                  <span className="text-[10px] font-mono text-muted-foreground block mb-1">
                    Paso secundario activo ({config.secondaryStepUsed}):
                  </span>
                  <div className="grid grid-cols-11 gap-0.5">
                    {scales.secondary.map((s) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => updateConfig({ secondaryStepUsed: s.step })}
                        title={`Usar secondary-${s.step} (${s.hex})`}
                        className={cn(
                          "h-6 rounded-sm transition-transform cursor-pointer",
                          config.secondaryStepUsed === s.step && "ring-2 ring-foreground scale-110 z-10"
                        )}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Neutral Scale Selector */}
              <div className="space-y-2">
                <label className="font-semibold text-foreground block">
                  Escala de Grises / Neutros (50–950)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {ALL_COLOR_SCALES.filter(
                    (s) => s.category === "neutral" || s.key === "folio-coffee"
                  ).map((scale) => {
                    const active = config.neutralScaleKey === scale.key;
                    return (
                      <button
                        key={scale.key}
                        type="button"
                        onClick={() => updateConfig({ neutralScaleKey: scale.key, presetId: "custom" })}
                        className={cn(
                          "p-2 rounded-lg border text-left transition-colors cursor-pointer",
                          active
                            ? "border-foreground bg-shell font-semibold"
                            : "border-border/70 bg-background hover:bg-shell/50"
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px]">{scale.name}</span>
                          <span
                            className="w-3 h-3 rounded-full border border-black/10"
                            style={{ backgroundColor: scale.shades["950"] }}
                          />
                        </div>
                        <div className="flex gap-0.5">
                          {(["50", "200", "400", "700", "950"] as ShadeStep[]).map((st) => (
                            <span
                              key={st}
                              className="h-2 flex-1 rounded-xs"
                              style={{ backgroundColor: scale.shades[st] }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Tailwind & Folio Swatches for Primary */}
              <div className="space-y-2">
                <label className="font-semibold text-foreground block">
                  Paletas Rápidas (Folio + Tailwind CSS)
                </label>
                <div className="grid grid-cols-6 gap-1.5">
                  {ALL_COLOR_SCALES.filter((s) => s.category !== "neutral").map((sc) => {
                    const anchorStep: ShadeStep = sc.category === "folio" ? "300" : "500";
                    const hex = sc.shades[anchorStep];
                    return (
                      <button
                        key={sc.key}
                        type="button"
                        onClick={() =>
                          updateConfig({
                            primaryHex: hex,
                            primaryStepUsed: sc.category === "folio" ? "300" : "600",
                            primaryInkMode: sc.category === "folio" ? "dark" : "light",
                            presetId: "custom",
                          })
                        }
                        title={`${sc.name} (${hex})`}
                        className="group flex flex-col items-center gap-1 p-1 rounded-lg hover:bg-shell cursor-pointer"
                      >
                        <span
                          className="w-7 h-7 rounded-md border border-black/10 dark:border-white/10 transition-transform group-hover:scale-105"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="text-[9px] text-muted-foreground truncate max-w-full">
                          {sc.name.replace("Folio ", "")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pure Paper Toggle */}
              <label className="flex items-center justify-between p-2.5 rounded-lg border border-border/70 bg-shell/40 cursor-pointer">
                <div>
                  <span className="font-medium text-foreground block">Lienzo Blanco Puro (#FFFFFF)</span>
                  <span className="text-[10px] text-muted-foreground">
                    En modo claro, separa cards 50 sobre papel #FFF como Folio4
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.canvasPureWhite}
                  onChange={(e) => updateConfig({ canvasPureWhite: e.target.checked })}
                  className="h-4 w-4 accent-neutral-900 cursor-pointer"
                />
              </label>
            </div>
          )}

          {/* ==================== TAB 3: TYPOGRAPHY (215+ FONTS) ==================== */}
          {activeTab === "typography" && (
            <div className="space-y-4">
              {/* Role Selector: Display vs Body vs Mono */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  1. Selecciona qué rol tipográfico editar
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-shell border border-border/70">
                  {(
                    [
                      { id: "display", label: "Titulares", current: config.displayFont },
                      { id: "body", label: "Cuerpo UI", current: config.bodyFont },
                      { id: "mono", label: "Código", current: config.monoFont },
                    ] as const
                  ).map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setFontTarget(role.id)}
                      className={cn(
                        "p-1.5 rounded-lg text-left transition-colors cursor-pointer",
                        fontTarget === role.id
                          ? "bg-background text-foreground shadow-sm border border-border/60"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="text-[10px] font-semibold block">{role.label}</span>
                      <span className="text-[10px] font-mono truncate block opacity-80">
                        {role.current}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Heading Weight & Tracking Controls */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-foreground">
                    Peso Titulares ({config.headingWeight})
                  </label>
                  <select
                    value={config.headingWeight}
                    onChange={(e) =>
                      updateConfig({
                        headingWeight: e.target.value as typeof config.headingWeight,
                      })
                    }
                    className="w-full h-8 px-2 rounded-lg border border-border bg-background text-xs"
                  >
                    <option value="300">300 · Light (Folio4)</option>
                    <option value="400">400 · Regular</option>
                    <option value="500">500 · Medium</option>
                    <option value="600">600 · SemiBold (Shadcn)</option>
                    <option value="700">700 · Bold</option>
                    <option value="800">800 · ExtraBold</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-muted-foreground">
                    Tracking ({config.headingTracking})
                  </label>
                  <select
                    value={config.headingTracking}
                    onChange={(e) =>
                      updateConfig({
                        headingTracking: e.target.value as typeof config.headingTracking,
                      })
                    }
                    className="w-full h-8 px-2 rounded-lg border border-border bg-background text-xs"
                  >
                    <option value="-0.04em">-0.04em · Tight Display</option>
                    <option value="-0.03em">-0.03em · Crisp</option>
                    <option value="-0.02em">-0.02em · Folio Editorial</option>
                    <option value="-0.01em">-0.01em · Suave</option>
                    <option value="0em">0em · Neutro</option>
                  </select>
                </div>
              </div>

              {/* Search & Foundry Filters */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                  <input
                    type="search"
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    placeholder={`Buscar entre ${FONT_CATALOG.length}+ fuentes (Satoshi, Geist, Fraunces...)`}
                    className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-border bg-background text-xs"
                  />
                </div>

                {/* Foundry Filter Pills */}
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: "all", label: `Todas (${FONT_CATALOG.length})` },
                      { id: "fontshare", label: "Fontshare ITF" },
                      { id: "foundry", label: "Vercel/GitHub/Open" },
                      { id: "google", label: "Google Fonts" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFoundryFilter(f.id)}
                      className={cn(
                        "px-2 py-1 rounded-md text-[10px] font-medium cursor-pointer transition-colors",
                        foundryFilter === f.id
                          ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                          : "bg-shell text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: "all", label: "Todos estilos" },
                      { id: "sans", label: "Sans" },
                      { id: "grotesk", label: "Grotesk" },
                      { id: "serif", label: "Serif" },
                      { id: "display", label: "Display" },
                      { id: "mono", label: "Mono" },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategoryFilter(c.id)}
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors",
                        categoryFilter === c.id
                          ? "bg-stone text-foreground font-semibold"
                          : "text-muted-foreground hover:bg-shell"
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font List (215+ curated fonts) */}
              <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1 border-y border-border/60 py-2">
                {filteredFonts.map((font) => {
                  const isSelected =
                    currentTargetFont.toLowerCase() === font.name.toLowerCase();
                  return (
                    <button
                      key={`${font.foundry}-${font.name}`}
                      type="button"
                      onMouseEnter={() => ensureFontLoaded(font.name)}
                      onClick={() => applyFontToTarget(font.name)}
                      className={cn(
                        "w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2",
                        isSelected
                          ? "border-foreground bg-shell font-semibold"
                          : "border-transparent hover:bg-shell/70"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[13px] text-foreground truncate"
                            style={{ fontFamily: `'${font.name}', sans-serif` }}
                          >
                            {font.name}
                          </span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-stone text-muted-foreground shrink-0">
                            {font.foundry === "fontshare"
                              ? "Fontshare"
                              : font.foundry === "foundry"
                              ? font.foundryLabel.split(" ")[0]
                              : font.foundry === "system"
                              ? "OS"
                              : "Google"}
                          </span>
                        </div>
                        {font.vibe && (
                          <span className="text-[10px] text-muted-foreground truncate block">
                            {font.vibe}
                          </span>
                        )}
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-foreground" />}
                    </button>
                  );
                })}
              </div>

              {/* Load ANY Custom Google / Web Font */}
              <div className="p-2.5 rounded-xl bg-shell/60 border border-border/70 space-y-1.5">
                <span className="text-[10px] font-mono text-muted-foreground block">
                  + Cargar cualquier otra fuente de Google Fonts (1,600+ disponibles):
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customFontInput}
                    onChange={(e) => setCustomFontInput(e.target.value)}
                    placeholder="Ej. Bricolage Grotesque, Cinzel..."
                    className="h-8 flex-1 px-2.5 rounded-lg border border-border bg-background text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customFontInput.trim()) {
                        applyFontToTarget(customFontInput.trim());
                        setCustomFontInput("");
                      }
                    }}
                    className="h-8 px-2.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-[11px] font-semibold cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: GEOMETRY (RADII, BORDERS, SHADOWS) ==================== */}
          {activeTab === "geometry" && (
            <div className="space-y-5">
              {/* Control Border Radius */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="font-semibold text-foreground">
                    Radio de Botones & Inputs
                  </label>
                  <span className="font-mono text-muted-foreground">
                    {config.controlRadiusPx === 9999 ? "Pill (9999px)" : `${config.controlRadiusPx}px`}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { px: 0, label: "0px Sharp" },
                    { px: 4, label: "4px Crisp" },
                    { px: 6, label: "6px Compact" },
                    { px: 8, label: "8px Folio" },
                    { px: 10, label: "10px Notem" },
                    { px: 12, label: "12px Soft" },
                    { px: 16, label: "16px Round" },
                    { px: 9999, label: "Pill M3" },
                  ].map((r) => (
                    <button
                      key={r.px}
                      type="button"
                      onClick={() => updateConfig({ controlRadiusPx: r.px, presetId: "custom" })}
                      className={cn(
                        "py-1.5 px-2 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors",
                        config.controlRadiusPx === r.px
                          ? "border-foreground bg-shell font-semibold text-foreground"
                          : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card & Modal Radius */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="font-semibold text-foreground">
                    Radio de Tarjetas & Modales
                  </label>
                  <span className="font-mono text-muted-foreground">{config.cardRadiusPx}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={28}
                  step={2}
                  value={config.cardRadiusPx}
                  onChange={(e) =>
                    updateConfig({ cardRadiusPx: Number(e.target.value), presetId: "custom" })
                  }
                  className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* Surface Architecture */}
              <div className="space-y-2">
                <label className="font-semibold text-foreground block">
                  Arquitectura de Superficies
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "folio-flat", label: "Folio Flat", sub: "Tinte 50 sin sombra" },
                      { id: "bordered", label: "Shadcn Hairline", sub: "Fondo blanco + borde" },
                      { id: "elevated", label: "M3 Elevated", sub: "Superficie elevada" },
                    ] as { id: SurfaceStyle; label: string; sub: string }[]
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateConfig({ surfaceStyle: s.id, presetId: "custom" })}
                      className={cn(
                        "p-2 rounded-lg border text-left cursor-pointer",
                        config.surfaceStyle === s.id
                          ? "border-foreground bg-shell font-semibold"
                          : "border-border/70 bg-background hover:bg-shell/50"
                      )}
                    >
                      <span className="text-[11px] block">{s.label}</span>
                      <span className="text-[9px] text-muted-foreground block leading-tight mt-0.5">
                        {s.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Border Width */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="font-semibold text-foreground">Grosor de Bordes</label>
                  <span className="font-mono text-muted-foreground">{config.borderWidthPx}px</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { w: 0, label: "0px Sin borde" },
                    { w: 1, label: "1px Hairline" },
                    { w: 1.5, label: "1.5px Medio" },
                    { w: 2, label: "2px Brutal" },
                  ].map((b) => (
                    <button
                      key={b.w}
                      type="button"
                      onClick={() => updateConfig({ borderWidthPx: b.w, presetId: "custom" })}
                      className={cn(
                        "py-1.5 px-1.5 rounded-lg border text-[10px] font-mono cursor-pointer",
                        config.borderWidthPx === b.w
                          ? "border-foreground bg-shell font-semibold"
                          : "border-border/70 bg-background text-muted-foreground"
                      )}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shadow System Toggle & Presets */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="font-semibold text-foreground">Sistema de Sombras</label>
                  <span className="font-mono text-muted-foreground uppercase">
                    {config.shadowStyle}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "none", label: "Sin Sombra (Folio4)", desc: "Zero-Shadow Flatness" },
                      { id: "subtle", label: "Sutil (Shadcn)", desc: "Elevación mínima 1px" },
                      { id: "inset", label: "Táctil Inset (Notem)", desc: "Micro bisel interior limpio" },
                      { id: "medium", label: "Media SaaS", desc: "Separación suave 4px–12px" },
                      { id: "elevated", label: "Material Elevated", desc: "Capas flotantes suaves" },
                      { id: "brutal", label: "Sombra Dura 4px", desc: "Desplazada sin blur" },
                    ] as { id: ShadowStyle; label: string; desc: string }[]
                  ).map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => updateConfig({ shadowStyle: sh.id, presetId: "custom" })}
                      className={cn(
                        "p-2.5 rounded-lg border text-left cursor-pointer transition-colors",
                        config.shadowStyle === sh.id
                          ? "border-foreground bg-shell font-semibold"
                          : "border-border/70 bg-background hover:bg-shell/50"
                      )}
                    >
                      <span className="text-[11px] block">{sh.label}</span>
                      <span className="text-[10px] text-muted-foreground block">{sh.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Base Scale */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="font-semibold text-foreground">Escala Base Rem</label>
                  <span className="font-mono text-muted-foreground">{config.baseFontSizePx}px</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { px: 15, label: "15px Denso" },
                    { px: 16, label: "16px Estándar" },
                    { px: 17, label: "17px Editorial" },
                  ].map((sz) => (
                    <button
                      key={sz.px}
                      type="button"
                      onClick={() => updateConfig({ baseFontSizePx: sz.px })}
                      className={cn(
                        "py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer",
                        config.baseFontSizePx === sz.px
                          ? "border-foreground bg-shell font-semibold"
                          : "border-border/70 bg-background text-muted-foreground"
                      )}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: ICONS & VIBE CODING ==================== */}
          {activeTab === "icons" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="font-semibold text-foreground block">
                  Librería Oficial para Vibe Coding
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Define qué librería usará la vista previa de íconos y qué regla estricta se escribirá en tu <code className="font-mono">DESIGN.md</code>.
                </p>

                <div className="space-y-2">
                  {(
                    [
                      {
                        id: "phosphor",
                        name: "Phosphor Icons",
                        pkg: "@phosphor-icons/react",
                        verdict: "Top #1 Identidad & Producto — 6 pesos (Thin→Fill), quita el cliché IA",
                      },
                      {
                        id: "tabler",
                        name: "Tabler Icons",
                        pkg: "@tabler/icons-react",
                        verdict: "Top #1 SaaS & Dashboards — 5,900+ íconos técnicos sin mezclar sets",
                      },
                      {
                        id: "lucide",
                        name: "Lucide Icons",
                        pkg: "lucide-react",
                        verdict: "Top #1 Cero Fricción — Nativa en shadcn/ui, 0% alucinaciones en LLMs",
                      },
                    ] as { id: IconLibraryChoice; name: string; pkg: string; verdict: string }[]
                  ).map((lib) => (
                    <button
                      key={lib.id}
                      type="button"
                      onClick={() => updateConfig({ iconLibrary: lib.id })}
                      className={cn(
                        "w-full p-3 rounded-xl border text-left cursor-pointer space-y-1",
                        config.iconLibrary === lib.id
                          ? "border-foreground bg-shell"
                          : "border-border/70 bg-background hover:bg-shell/50"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">{lib.name}</span>
                        <code className="text-[10px] font-mono text-muted-foreground">{lib.pkg}</code>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-snug">{lib.verdict}</p>
                    </button>
                  ))}
                </div>
              </div>

              {config.iconLibrary === "phosphor" ? (
                <div className="space-y-2">
                  <label className="font-semibold text-foreground block">
                    Peso de Phosphor ({config.phosphorWeight})
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["thin", "light", "regular", "bold", "fill", "duotone"] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => updateConfig({ phosphorWeight: w })}
                        className={cn(
                          "py-1.5 rounded-lg border text-[11px] font-mono capitalize cursor-pointer",
                          config.phosphorWeight === w
                            ? "border-foreground bg-shell font-semibold"
                            : "border-border/70 bg-background text-muted-foreground"
                        )}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="font-semibold text-foreground">Grosor Stroke SVG</label>
                    <span className="font-mono text-muted-foreground">{config.iconStrokeWidth}px</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[1.25, 1.5, 1.75, 2, 2.25].map((sw) => (
                      <button
                        key={sw}
                        type="button"
                        onClick={() => updateConfig({ iconStrokeWidth: sw })}
                        className={cn(
                          "py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer",
                          config.iconStrokeWidth === sw
                            ? "border-foreground bg-shell font-semibold"
                            : "border-border/70 bg-background text-muted-foreground"
                        )}
                      >
                        {sw}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 6: 66 COMPONENTS QUICK JUMP ==================== */}
          {activeTab === "index" && (
            <div className="space-y-3">
              <div className="relative">
                <ListFilter className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                <input
                  type="search"
                  value={compFilter}
                  onChange={(e) => setCompFilter(e.target.value)}
                  placeholder="Saltar a cualquiera de los 66 elementos..."
                  className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-border bg-background text-xs"
                />
              </div>

              <div className="space-y-1 max-h-[calc(100vh-210px)] overflow-y-auto pr-1">
                {filteredComponents.map((item, index) => (
                  <a
                    key={item.id}
                    href={`#comp-${item.id}`}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-shell text-foreground transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-muted-foreground w-5">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs font-medium truncate group-hover:underline">
                        {item.name}
                      </span>
                      {item.isNew && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-secondary text-secondary-foreground font-semibold">
                          New
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground truncate max-w-[90px]">
                      {item.group}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
