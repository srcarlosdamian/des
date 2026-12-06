import React, { useState } from "react";
import {
  Bell as LucideBell,
  Calendar as LucideCalendar,
  Check,
  CheckCircle2 as LucideCheckCircle,
  Compass as LucideCompass,
  Copy,
  Download,
  Folder as LucideFolder,
  Heart as LucideHeart,
  Home as LucideHome,
  Search as LucideSearch,
  Settings as LucideSettings,
  SlidersHorizontal,
  Sparkles as LucideSparkles,
  Terminal as LucideTerminal,
  User as LucideUser,
} from "lucide-react";
import {
  Bell as PhBell,
  CalendarBlank as PhCalendar,
  CheckCircle as PhCheckCircle,
  Compass as PhCompass,
  Folder as PhFolder,
  Heart as PhHeart,
  House as PhHouse,
  MagnifyingGlass as PhSearch,
  GearSix as PhSettings,
  Sparkle as PhSparkles,
  TerminalWindow as PhTerminal,
  User as PhUser,
} from "@phosphor-icons/react";
import {
  IconBell as TbBell,
  IconCalendar as TbCalendar,
  IconCircleCheck as TbCheckCircle,
  IconCompass as TbCompass,
  IconFolder as TbFolder,
  IconHeart as TbHeart,
  IconHome as TbHome,
  IconSearch as TbSearch,
  IconSettings as TbSettings,
  IconSparkles as TbSparkles,
  IconTerminal2 as TbTerminal,
  IconUser as TbUser,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import {
  ALL_COLOR_SCALES,
  getContrastRatio,
  SHADE_STEPS,
  type ShadeEntry,
} from "@/lib/colorEngine";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DSSectionHeader,
  EditorialPill,
  SurfaceCard,
  TokenChip,
} from "./DSShared";

function ScaleRow({
  name,
  tokenPrefix,
  subtitle,
  entries,
  highlightStep,
}: {
  name: string;
  tokenPrefix: string;
  subtitle: string;
  entries: ShadeEntry[];
  highlightStep?: string;
}) {
  const [copiedStep, setCopiedStep] = useState<string | null>(null);

  const handleCopy = async (hex: string, step: string) => {
    await copyToClipboard(hex);
    setCopiedStep(step);
    toast.success(`Copiado ${tokenPrefix}-${step}: ${hex}`);
    setTimeout(() => setCopiedStep(null), 1300);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <div className="flex items-center gap-2.5">
          <h3 className="ds-heading text-lg text-foreground capitalize">
            {name}
          </h3>
          <code className="font-mono text-xs text-muted-foreground">
            {tokenPrefix}-50 … {tokenPrefix}-950
          </code>
        </div>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2">
        {entries.map((item) => {
          const isCopied = copiedStep === item.step;
          const isHighlighted = highlightStep === item.step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => handleCopy(item.hex, item.step)}
              className={`group text-left rounded-control overflow-hidden bg-shell/70 hover:bg-stone transition-all cursor-pointer border ${
                isHighlighted
                  ? "border-foreground ring-2 ring-foreground/20"
                  : "border-border/50"
              }`}
              title={`Copiar ${tokenPrefix}-${item.step} (${item.hex})`}
            >
              <div
                className="h-14 p-2 flex items-end justify-between"
                style={{ backgroundColor: item.hex }}
              >
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    item.isLight ? "text-neutral-900" : "text-white"
                  }`}
                >
                  {item.step}
                </span>
                <span
                  className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                    item.isLight ? "text-neutral-900" : "text-white"
                  }`}
                >
                  {isCopied ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </span>
              </div>
              <div className="p-2 space-y-0.5">
                <div className="font-mono text-[10px] font-medium text-foreground truncate">
                  {isCopied ? "Copiado" : item.hex}
                </div>
                <div className="font-mono text-[9px] text-muted-foreground truncate">
                  {tokenPrefix}-{item.step}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const SectionResearchAndFoundations: React.FC<{
  onOpenSidebarTab: (tab: "colors" | "typography" | "geometry" | "icons") => void;
  onOpenExportModal: (tab: "md" | "html") => void;
}> = ({ onOpenSidebarTab, onOpenExportModal }) => {
  const { config, scales, updateConfig } = useDesignSystem();
  const [showAllTailwindScales, setShowAllTailwindScales] = useState(false);

  const primaryContrast = getContrastRatio(
    scales.primaryActiveHex,
    scales.primaryForegroundHex
  );

  return (
    <div className="space-y-20">
      {/* ==================== HERO SECTION (FOLIO4 EDITORIAL STYLE) ==================== */}
      <section className="space-y-6 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <EditorialPill variant="secondary">Des v1.0 · Vibe Coding DS</EditorialPill>
          <EditorialPill variant="primary">Folio4 + Shadcn 66 + Material 3</EditorialPill>
          <EditorialPill variant="shell">Dock Asbtro · 215+ Fuentes</EditorialPill>
        </div>

        <div className="max-w-4xl space-y-4">
          <h1 className="ds-heading text-4xl sm:text-5xl lg:text-[54px] text-foreground leading-[1.06]">
            {config.systemName}: el sistema de diseño creado para{" "}
            <span className="underline decoration-primary decoration-2 underline-offset-4">
              Vibe Codear
            </span>{" "}
            sin parecer genérico.
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl">
            Combina la calma editorial y las escalas <code className="font-mono text-sm">50–950</code> de{" "}
            <strong className="text-foreground font-medium">Folio4</strong>, los{" "}
            <strong className="text-foreground font-medium">66 componentes oficiales de shadcn/ui</strong>,
            las jerarquías de botones y fondos de{" "}
            <strong className="text-foreground font-medium">Material Design 3</strong> (con alturas compactas de shadcn y variante táctil{" "}
            <strong className="text-foreground font-medium">Notem</strong>), y el panel lateral vivo de{" "}
            <strong className="text-foreground font-medium">Asbtro</strong>. Configura todo a la izquierda y descárgalo en{" "}
            <code className="font-mono text-sm">DESIGN.md</code> o <code className="font-mono text-sm">HTML</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button onClick={() => onOpenExportModal("md")} size="lg">
            <Download className="h-4 w-4" />
            Descargar DESIGN.md (Vibe Coding)
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => onOpenExportModal("html")}
          >
            Exportar Guía HTML
          </Button>
          <Button
            variant="stone"
            size="lg"
            onClick={() => onOpenSidebarTab("colors")}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Personalizar Tokens en Vivo
          </Button>
        </div>

        {/* 4-Column Folio4 Signature Pill Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {[
            {
              pill: "66 / 66 Shadcn",
              text: "Absolutamente todos los componentes, incluidos los nuevos bloques conversacionales e IA (Trace, Bubble, Questionnaire, Code Block).",
            },
            {
              pill: "215+ Tipografías",
              text: "Google Fonts, Fontshare (ITF: Satoshi, Clash, Cabinet, Zodiak) y foundries tech (Geist, Mona, Cal Sans, Pretendard).",
            },
            {
              pill: "Anti AI-Slop",
              text: "Superficies Folio sin sombras sucias, contraste calculado automáticamente e iconografía Phosphor/Tabler.",
            },
            {
              pill: "Exportación Dual",
              text: "Genera el estándar DESIGN.md listo para Cursor, Claude Code, Antigravity, v0 o Lovable, más HTML autocontenido.",
            },
          ].map((col) => (
            <SurfaceCard key={col.pill} className="p-4 space-y-2">
              <EditorialPill variant="secondary">{col.pill}</EditorialPill>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {col.text}
              </p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      {/* ==================== 01. VIBE CODING & ICON RESEARCH ==================== */}
      <section className="space-y-8">
        <DSSectionHeader
          id="investigacion"
          eyebrow="01 · Investigación para Vibe Coding"
          title="¿Cuál es la mejor arquitectura y librería de íconos para Vibe Codear?"
          description="Los modelos de IA conocen Tailwind CSS y las APIs de shadcn/ui mejor que cualquier otro framework, pero sus valores por defecto producen el temido 'AI Slop' (Inter + bordes grises genéricos + Lucide sin personalizar). Esta matriz resume la investigación aplicada en Des."
          badge="Investigación Aplicada"
        />

        <div className="grid lg:grid-cols-2 gap-4">
          {/* System Architecture Matrix */}
          <SurfaceCard className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="ds-heading text-lg font-medium text-foreground">
                1. Sistemas Base Evaluados para IA
              </h3>
              <EditorialPill variant="primary">Ganador: Híbrido Shadcn + Folio</EditorialPill>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  name: "Shadcn/ui + Tailwind 50–950 + DESIGN.md (Base de Des)",
                  score: "9.9 / 10",
                  pros: "Los LLMs conocen cada prop al 100% sin alucinar imports; el código vive en tu repo y acepta tokens CSS en tiempo real.",
                },
                {
                  name: "Folio4 Token Layer (Superficies & Tinta)",
                  score: "9.7 / 10",
                  pros: "Reemplaza el negro puro #000 por tinta expresiva (950), separa superficies por tono (papel #FFF vs 50) y elimina sombras ruidosas.",
                },
                {
                  name: "Material Design 3 (Jerarquía de Botones & Fondos)",
                  score: "8.8 / 10",
                  pros: "Excelente semántica de énfasis (Filled, Tonal, Elevated, Outlined, Text), pero sus alturas nativas (48–56px) son excesivas en web SaaS.",
                },
                {
                  name: "Librerías cerradas (MUI / Ant / Chakra)",
                  score: "6.4 / 10",
                  pros: "Los agentes IA suelen mezclar versiones v4/v5/v6 y cuesta sobreescribir estilos profundos sin luchar contra CSS-in-JS.",
                },
              ].map((row) => (
                <div
                  key={row.name}
                  className="p-3 rounded-xl bg-background border border-border/60 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{row.name}</span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-secondary-soft text-foreground shrink-0">
                      {row.score}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{row.pros}</p>
                </div>
              ))}
            </div>
          </SurfaceCard>

          {/* Iconography Comparison Matrix */}
          <SurfaceCard className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="ds-heading text-lg font-medium text-foreground">
                2. Mejores Íconos "Que Funcionen Casi Para Todo"
              </h3>
              <button
                type="button"
                onClick={() => onOpenSidebarTab("icons")}
                className="text-[11px] font-mono underline text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Cambiar activa ({config.iconLibrary})
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  id: "phosphor" as const,
                  name: "Phosphor Icons (@phosphor-icons/react)",
                  tag: "Ganador Identidad & Universalidad",
                  desc: "9,000+ variantes en 6 pesos (Thin, Light, Regular, Bold, Fill, Duotone). Permite usar Regular en estado inactivo y Fill en estado activo, adaptándose desde editorial fino hasta brutalismo.",
                },
                {
                  id: "tabler" as const,
                  name: "Tabler Icons (@tabler/icons-react)",
                  tag: "Ganador SaaS & Cobertura (5,900+)",
                  desc: "La mayor cobertura técnica open-source en grid de 24px. Tiene íconos para bases de datos, IA, finanzas, DevOps y mapas sin tener que mezclar librerías jamás.",
                },
                {
                  id: "lucide" as const,
                  name: "Lucide React (lucide-react)",
                  tag: "Ganador Cero Fricción LLM",
                  desc: "~1,550 íconos. Ningún LLM falla sus nombres porque viene integrado en shadcn, pero requiere ajustar strokeWidth (1.5px–1.75px) para no lucir como plantilla IA por defecto.",
                },
              ].map((ic) => {
                const active = config.iconLibrary === ic.id;
                return (
                  <div
                    key={ic.id}
                    onClick={() => updateConfig({ iconLibrary: ic.id })}
                    className={`p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                      active
                        ? "bg-primary-soft/50 border-foreground"
                        : "bg-background border-border/60 hover:bg-shell/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{ic.name}</span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-stone text-foreground shrink-0">
                        {ic.tag}
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{ic.desc}</p>
                  </div>
                );
              })}
            </div>
          </SurfaceCard>
        </div>

        {/* Live Side-by-Side Icon Comparison Bench */}
        <SurfaceCard className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="ds-heading text-base font-medium text-foreground">
                Comparador Visual en Tiempo Real: Phosphor vs Tabler vs Lucide
              </h3>
              <p className="text-xs text-muted-foreground">
                Los mismos 12 conceptos universales renderizados en vivo con los paquetes reales instalados. Cambia peso/grosor desde el tab Íconos del sidebar.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(["thin", "light", "regular", "bold", "fill", "duotone"] as const).map(
                (w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() =>
                      updateConfig({ iconLibrary: "phosphor", phosphorWeight: w })
                    }
                    className={`px-2 py-1 rounded text-[10px] font-mono capitalize cursor-pointer ${
                      config.phosphorWeight === w && config.iconLibrary === "phosphor"
                        ? "bg-foreground text-background font-semibold"
                        : "bg-background text-muted-foreground hover:text-foreground border border-border/50"
                    }`}
                  >
                    {w}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            {/* Phosphor Live */}
            <div className="p-4 rounded-xl bg-background border border-border/70 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Phosphor ({config.phosphorWeight})</span>
                <TokenChip value="@phosphor-icons/react" />
              </div>
              <div className="grid grid-cols-6 gap-2.5 text-foreground">
                {[
                  PhHouse,
                  PhSearch,
                  PhBell,
                  PhUser,
                  PhSettings,
                  PhFolder,
                  PhCalendar,
                  PhSparkles,
                  PhHeart,
                  PhCompass,
                  PhTerminal,
                  PhCheckCircle,
                ].map((Icon, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-shell/70 flex items-center justify-center"
                  >
                    <Icon size={18} weight={config.phosphorWeight} />
                  </div>
                ))}
              </div>
            </div>

            {/* Tabler Live */}
            <div className="p-4 rounded-xl bg-background border border-border/70 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Tabler ({config.iconStrokeWidth}px)</span>
                <TokenChip value="@tabler/icons-react" />
              </div>
              <div className="grid grid-cols-6 gap-2.5 text-foreground">
                {[
                  TbHome,
                  TbSearch,
                  TbBell,
                  TbUser,
                  TbSettings,
                  TbFolder,
                  TbCalendar,
                  TbSparkles,
                  TbHeart,
                  TbCompass,
                  TbTerminal,
                  TbCheckCircle,
                ].map((Icon, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-shell/70 flex items-center justify-center"
                  >
                    <Icon size={18} stroke={config.iconStrokeWidth} />
                  </div>
                ))}
              </div>
            </div>

            {/* Lucide Live */}
            <div className="p-4 rounded-xl bg-background border border-border/70 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Lucide ({config.iconStrokeWidth}px)</span>
                <TokenChip value="lucide-react" />
              </div>
              <div className="grid grid-cols-6 gap-2.5 text-foreground">
                {[
                  LucideHome,
                  LucideSearch,
                  LucideBell,
                  LucideUser,
                  LucideSettings,
                  LucideFolder,
                  LucideCalendar,
                  LucideSparkles,
                  LucideHeart,
                  LucideCompass,
                  LucideTerminal,
                  LucideCheckCircle,
                ].map((Icon, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-shell/70 flex items-center justify-center"
                  >
                    <Icon size={18} strokeWidth={config.iconStrokeWidth} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SurfaceCard>
      </section>

      {/* ==================== 02. COLOR SCALES (50 - 950) ==================== */}
      <section className="space-y-8">
        <DSSectionHeader
          id="colores"
          eyebrow="02 · Tokens de Color Tailwind & Folio (50 – 950)"
          title="Escalas Cromáticas Completas del 50 al 950"
          description={`Cada color configurado en el dock izquierdo genera automáticamente los 11 pasos (50–950) en HSL y HEX. Contraste actual del botón primario: ${primaryContrast}:1 (${
            primaryContrast >= 4.5 ? "WCAG AA Óptimo" : "Contraste Editorial Suave"
          }). Haz clic en cualquier celda para copiar su HEX.`}
          badge="11 pasos por escala"
        />

        <div className="space-y-8">
          <ScaleRow
            name="Primary"
            tokenPrefix="primary"
            subtitle={`Color primario activo en paso ${config.primaryStepUsed} (${scales.primaryActiveHex}) — CTAs, anillos de foco e indicadores activos`}
            entries={scales.primary}
            highlightStep={config.primaryStepUsed}
          />
          <ScaleRow
            name="Secondary"
            tokenPrefix="secondary"
            subtitle={`Color secundario activo en paso ${config.secondaryStepUsed} (${scales.secondaryActiveHex}) — Editorial pills, chips seleccionados y acciones alternas`}
            entries={scales.secondary}
            highlightStep={config.secondaryStepUsed}
          />
          <ScaleRow
            name={`Neutral (${config.neutralScaleKey})`}
            tokenPrefix="coffee"
            subtitle="Superficies shell (50), stone (100), bordes hairline (200), texto secundario (600) y tinta principal (950)"
            entries={scales.neutral}
            highlightStep="950"
          />
          <ScaleRow
            name="Accent"
            tokenPrefix="accent"
            subtitle="Acento complementario para gráficas, avatares y resaltados terciarios"
            entries={scales.accent}
          />
        </div>

        {/* Expandable Full Catalog of Folio4 + 22 Official Tailwind Scales */}
        <SurfaceCard className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="ds-heading text-base font-medium text-foreground">
                Biblioteca Completa de Escalas Folio4 + Tailwind CSS (28 Escalas · 50–950)
              </h3>
              <p className="text-xs text-muted-foreground">
                Todas las escalas de Folio4 (Coffee, Rose, Lime, Lavender, Sage, Peach) más las 22 escalas oficiales de Tailwind. Haz clic en un tono para copiar su HEX o aplícala como Primario.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllTailwindScales((v) => !v)}
            >
              {showAllTailwindScales
                ? "Contraer catálogo completo"
                : "Desplegar las 28 escalas (50–950)"}
            </Button>
          </div>

          {showAllTailwindScales && (
            <div className="space-y-5 pt-3 border-t border-border/60">
              {ALL_COLOR_SCALES.map((scale) => (
                <div key={scale.key} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {scale.name}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {scale.description}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig({
                            primaryHex:
                              scale.shades[scale.category === "folio" ? "300" : "600"],
                            primaryStepUsed: scale.category === "folio" ? "300" : "600",
                            primaryInkMode: scale.category === "folio" ? "dark" : "light",
                            presetId: "custom",
                          })
                        }
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-background border border-border hover:bg-stone cursor-pointer"
                      >
                        Usar en Primary
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig({
                            secondaryHex: scale.shades["300"],
                            secondaryStepUsed: "300",
                            presetId: "custom",
                          })
                        }
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-background border border-border hover:bg-stone cursor-pointer"
                      >
                        Usar en Secondary
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-11 gap-1">
                    {SHADE_STEPS.map((st) => {
                      const hex = scale.shades[st];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            await copyToClipboard(hex);
                            toast.success(`Copiado ${scale.key}-${st}: ${hex}`);
                          }}
                          className="group rounded overflow-hidden border border-black/5 dark:border-white/10 text-left cursor-pointer"
                          title={`${scale.key}-${st}: ${hex}`}
                        >
                          <div className="h-8 w-full" style={{ backgroundColor: hex }} />
                          <div className="px-1 py-0.5 bg-background text-[9px] font-mono truncate">
                            {st} · {hex}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </section>

      {/* ==================== 03. COMPLETE TYPE SCALES (DISPLAYS + H1-H6 + BODY + MONO) ==================== */}
      <section className="space-y-8">
        <DSSectionHeader
          id="tipografia"
          eyebrow="03 · Escala Tipográfica Completa (Displays, H1–H6, UI & Monospace)"
          title={`Tipografía Activa: ${config.displayFont} + ${config.bodyFont} + ${config.monoFont}`}
          description="Incluye los niveles monumentales Display (2XL a SM), toda la jerarquía semántica H1–H6, cuerpos de lectura, micro-etiquetas y números tabulares. Explora más de 215 tipografías en el dock lateral."
          badge={`Peso ${config.headingWeight} · Tracking ${config.headingTracking}`}
        />

        <SurfaceCard className="p-6 sm:p-8 divide-y divide-border/60">
          {[
            {
              role: "Display 2XL",
              cls: "text-5xl sm:text-7xl leading-[1.02]",
              spec: "72px / 4.5rem · lh 1.02",
              isDisplay: true,
              sample: " Claridad Editorial",
            },
            {
              role: "Display XL",
              cls: "text-4xl sm:text-6xl leading-[1.05]",
              spec: "60px / 3.75rem · lh 1.05",
              isDisplay: true,
              sample: "Diseño para Vibe Coding",
            },
            {
              role: "Display LG",
              cls: "text-3xl sm:text-5xl leading-[1.08]",
              spec: "48px / 3rem · lh 1.08",
              isDisplay: true,
              sample: "Arquitectura de Producto",
            },
            {
              role: "Display MD / H1",
              cls: "text-2xl sm:text-4xl leading-[1.12]",
              spec: "36px / 2.25rem · lh 1.12",
              isDisplay: true,
              sample: "H1 · Encabezado Principal de Página",
            },
            {
              role: "H2 · Section",
              cls: "text-xl sm:text-3xl leading-[1.18]",
              spec: "30px / 1.875rem · lh 1.18",
              isDisplay: true,
              sample: "H2 · Título de Sección y Módulos Clave",
            },
            {
              role: "H3 · Card Title",
              cls: "text-lg sm:text-2xl leading-[1.25]",
              spec: "24px / 1.5rem · lh 1.25",
              isDisplay: true,
              sample: "H3 · Subtítulo de Bloque o Modal",
            },
            {
              role: "H4 · Group Heading",
              cls: "text-base sm:text-xl leading-[1.3]",
              spec: "20px / 1.25rem · lh 1.30",
              isDisplay: true,
              sample: "H4 · Encabezado de Tarjeta o Panel",
            },
            {
              role: "H5 · Subheading",
              cls: "text-base sm:text-lg leading-[1.35]",
              spec: "18px / 1.125rem · lh 1.35",
              isDisplay: true,
              sample: "H5 · Subsección Interna y Widgets",
            },
            {
              role: "H6 · Label Heading",
              cls: "text-sm sm:text-base font-semibold leading-[1.4]",
              spec: "16px / 1rem · lh 1.40",
              isDisplay: true,
              sample: "H6 · Encabezado Compacto de Propiedades",
            },
            {
              role: "Body LG (Lead)",
              cls: "text-lg text-muted-foreground leading-[1.6]",
              spec: "18px / 1.125rem · Body Font",
              isDisplay: false,
              sample:
                "Párrafo introductorio pensado para lecturas prolongadas sin fatiga visual, usando tinta secundaria suave en lugar de negro puro.",
            },
            {
              role: "Body Base (MD)",
              cls: "text-base text-foreground leading-[1.6]",
              spec: "16px / 1rem · Body Font",
              isDisplay: false,
              sample:
                "Cuerpo estándar para contenido, artículos, formularios e interacciones principales de la interfaz.",
            },
            {
              role: "Body SM (UI Default)",
              cls: "text-sm text-muted-foreground leading-[1.5]",
              spec: "14px / 0.875rem · Controls & Tables",
              isDisplay: false,
              sample:
                "Tamaño canónico de shadcn/ui para botones, tablas densas, menús contextuales, descripciones de campo y modales.",
            },
            {
              role: "Caption / XS",
              cls: "text-xs text-muted-foreground leading-[1.4]",
              spec: "12px / 0.75rem · Badges & Timestamps",
              isDisplay: false,
              sample: "Metadatos secundarios · Actualizado hace 3 min · SOC2 Type II",
            },
            {
              role: "Mono / Tabular",
              cls: "font-mono text-base tabular-nums text-foreground",
              spec: `16px · ${config.monoFont} · tabular-nums`,
              isDisplay: false,
              sample: "01:42:18 · BRD-04 · $18,996.40 · npx shadcn@latest add button",
            },
          ].map((row) => (
            <div
              key={row.role}
              className="py-4 first:pt-0 last:pb-0 grid md:grid-cols-12 gap-2 md:gap-6 items-baseline"
            >
              <div className="md:col-span-3 space-y-0.5">
                <span className="text-xs font-semibold text-foreground block">
                  {row.role}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground block">
                  {row.spec}
                </span>
              </div>
              <div
                className={`md:col-span-9 ${
                  row.isDisplay ? "ds-heading text-foreground" : ""
                } ${row.cls}`}
              >
                {row.sample}
              </div>
            </div>
          ))}
        </SurfaceCard>
      </section>

      {/* ==================== 04. BACKGROUNDS & MATERIAL GRIDS SECTION ==================== */}
      <section className="space-y-8">
        <DSSectionHeader
          id="fondos"
          eyebrow="04 · Sección Exclusiva de Fondos & Retículas (Inspiración Material Design 3)"
          title="Fondos de Lienzo, Dot Grids y Retículas Técnicas"
          description="Tal como en los showcases interactivos de Material Design 3 y editores tipo canvas, estas retículas están aisladas exclusivamente para fondos de hero, playgrounds o lienzos de nodos, manteniendo el resto del sistema limpio como Folio4."
          badge="6 Superficies Copiables"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Material Dot Grid + Radial Mask */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div className="relative h-48 rounded-[calc(var(--radius-card)-4px)] bg-background border border-border/60 flex flex-col items-center justify-center p-4 overflow-hidden">
              <div className="absolute inset-0 bg-m3-dot-grid mask-radial-fade pointer-events-none" />
              <div className="relative z-10 text-center space-y-2.5">
                <span className="text-xs font-semibold block">
                  1. Material Dot Grid + Radial Fade
                </span>
                <div className="flex gap-2 justify-center">
                  <Button size="xs" variant="m3-filled">
                    M3 Filled
                  </Button>
                  <Button size="xs" variant="m3-tonal">
                    Tonal
                  </Button>
                </div>
                <TokenChip value="bg-m3-dot-grid mask-radial-fade" />
              </div>
            </div>
          </SurfaceCard>

          {/* 2. Crisp 24px Line Grid */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div className="relative h-48 rounded-[calc(var(--radius-card)-4px)] bg-background border border-border/60 flex flex-col items-center justify-center p-4 overflow-hidden">
              <div className="absolute inset-0 bg-m3-line-grid mask-radial-fade pointer-events-none" />
              <div className="relative z-10 text-center space-y-2.5">
                <span className="text-xs font-semibold block">
                  2. Architectural Line Grid (24px)
                </span>
                <p className="text-[11px] text-muted-foreground max-w-[200px]">
                  Ideal para secciones de métricas técnicas y diagramas.
                </p>
                <TokenChip value="bg-m3-line-grid mask-radial-fade" />
              </div>
            </div>
          </SurfaceCard>

          {/* 3. Multi-Scale Technical Blueprint */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div className="relative h-48 rounded-[calc(var(--radius-card)-4px)] bg-background border border-border/60 flex flex-col items-center justify-center p-4 overflow-hidden">
              <div className="absolute inset-0 bg-m3-blueprint pointer-events-none" />
              <div className="relative z-10 text-center space-y-2.5 bg-background/85 backdrop-blur-xs px-3 py-2 rounded-lg border border-border/60">
                <span className="text-xs font-semibold block">
                  3. Sub-Grid Blueprint (96px / 24px)
                </span>
                <TokenChip value="bg-m3-blueprint" />
              </div>
            </div>
          </SurfaceCard>

          {/* 4. Diagonal Hatch Pattern */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div className="relative h-48 rounded-[calc(var(--radius-card)-4px)] bg-background border border-border/60 flex flex-col items-center justify-center p-4 overflow-hidden">
              <div className="absolute inset-0 bg-m3-diagonal pointer-events-none" />
              <div className="relative z-10 text-center space-y-2.5 bg-background/90 px-3 py-2 rounded-lg border border-border/60">
                <span className="text-xs font-semibold block">
                  4. Diagonal Empty/Slot Hatch
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Para placeholders de layout y zonas droppable.
                </p>
                <TokenChip value="bg-m3-diagonal" />
              </div>
            </div>
          </SurfaceCard>

          {/* 5. Folio4 Pure Paper + Shell 50 Contrast */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div className="relative h-48 rounded-[calc(var(--radius-card)-4px)] bg-background border border-border/60 flex flex-col items-center justify-center p-4 gap-2">
              <div className="w-full p-3 rounded-xl bg-shell text-center space-y-1">
                <span className="text-xs font-semibold block">
                  5. Folio4 Paper (#FFF) + Shell (50)
                </span>
                <p className="text-[11px] text-muted-foreground">
                  Separación tonal pura sin sombras ni ruido.
                </p>
              </div>
              <TokenChip value="bg-background > bg-shell" />
            </div>
          </SurfaceCard>

          {/* 6. Soft Tonal Spotlight */}
          <SurfaceCard className="p-1.5 overflow-hidden">
            <div
              className="relative h-48 rounded-[calc(var(--radius-card)-4px)] border border-border/60 flex flex-col items-center justify-center p-4 text-center space-y-2.5 overflow-hidden"
              style={{
                background: `radial-gradient(circle at 50% 0%, hsl(var(--primary-soft)) 0%, hsl(var(--background)) 72%)`,
              }}
            >
              <span className="text-xs font-semibold block">
                6. Tonal Hero Halo (Primary 100 → Paper)
              </span>
              <p className="text-[11px] text-muted-foreground max-w-[210px]">
                Luz superior sutil generada desde el token primario activo.
              </p>
              <TokenChip value="bg-radial from-primary-soft to-background" />
            </div>
          </SurfaceCard>
        </div>
      </section>
    </div>
  );
};
