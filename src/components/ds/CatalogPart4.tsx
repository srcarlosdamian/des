import React, { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CheckCircle2,
  Clock,
  Cpu,
  Italic,
  LayoutGrid,
  Loader2,
  PanelRight,
  Settings,
  Sparkles,
  Terminal,
  Underline,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ComponentDocCard, EditorialPill } from "./DSShared";

export const CatalogPart4: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  // 52 Sheet
  const [sheetOpen, setSheetOpen] = useState(false);
  // 55 Slider
  const [sliderVal, setSliderVal] = useState(72);
  // 57 Switch
  const [switchStates, setSwitchStates] = useState({ zeroShadow: true, autoDark: false });
  // 59 Tabs
  const [tabVal, setTabVal] = useState<"preview" | "tokens" | "usage">("preview");
  // 62 Toggle
  const [boldOn, setBoldOn] = useState(true);
  // 63 Toggle Group
  const [alignVal, setAlignVal] = useState<"left" | "center" | "right">("left");
  // 64 Tooltip
  const [tipVisible, setTipVisible] = useState(false);
  // 65 Trace
  const [traceExpanded, setTraceExpanded] = useState(true);

  return (
    <>
      {/* #51 SEPARATOR */}
      {show("separator") && (
        <ComponentDocCard
          index={51}
          id="separator"
          name="Separator"
          group="Layout"
          description="Línea divisoria semántica horizontal o vertical de 1px para estructurar contenido sin cajas innecesarias."
          vibeRule="En Folio4 las líneas hairline (border-border) reemplazan los bordes pesados alrededor de cada ítem."
          importSnippet="<Separator orientation='horizontal | vertical' />"
        >
          <div className="space-y-3 text-xs">
            <div>
              <div className="font-semibold text-foreground">Des System Primitives</div>
              <div className="text-muted-foreground">Arquitectura limpia para agentes IA.</div>
            </div>
            <div className="h-px w-full bg-border" />
            <div className="flex items-center gap-3 h-4 text-[11px] font-mono text-muted-foreground">
              <span>Tokens</span>
              <span className="h-full w-px bg-border" />
              <span>66 UI</span>
              <span className="h-full w-px bg-border" />
              <span>DESIGN.md</span>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #52 SHEET */}
      {show("sheet") && (
        <ComponentDocCard
          index={52}
          id="sheet"
          name="Sheet"
          group="Modals"
          description="Panel lateral superpuesto (off-canvas) anclado al borde derecho o izquierdo para detalles extensos, filtros o carritos."
          vibeRule="Úsalo cuando el formulario supere 5 campos o requiera consultar información mientras se mantiene el contexto."
          importSnippet="<Sheet><SheetContent side='right' /></Sheet>"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Panel deslizable lateral derecho
            </span>
            <Button size="sm" variant="outline" onClick={() => setSheetOpen(true)}>
              <PanelRight className="h-4 w-4" /> Abrir Sheet
            </Button>
          </div>

          {sheetOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end"
              onClick={() => setSheetOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm h-full bg-popover border-l border-border p-6 flex flex-col justify-between shadow-ds-modal"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <h4 className="ds-heading text-lg font-medium">
                      Inspector de Propiedades
                    </h4>
                    <button
                      type="button"
                      onClick={() => setSheetOpen(false)}
                      className="h-7 w-7 rounded hover:bg-shell flex items-center justify-center cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    El componente Sheet complementa a Dialog cuando necesitas altura vertical completa para historiales, logs o edición detallada.
                  </p>
                </div>
                <Button onClick={() => setSheetOpen(false)}>Guardar y cerrar</Button>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #53 SIDEBAR */}
      {show("sidebar") && (
        <ComponentDocCard
          index={53}
          id="sidebar"
          name="Sidebar (Folio Borderless & Asbtro Dock)"
          group="Navigation"
          description="Navegación lateral persistente o colapsable. Des implementa en vivo a tu izquierda el patrón de doble nivel de Asbtro."
          vibeRule="En apps tipo workspace usa bg-shell sin línea derecha dura; en herramientas tipo estudio usa el Slim Dock de 68px."
          importSnippet="<SidebarProvider><AppSidebar /></SidebarProvider>"
        >
          <div className="rounded-control bg-shell p-3 space-y-1 text-xs max-w-xs">
            <span className="font-mono text-[10px] text-muted-foreground block px-2 pb-1">
              Workspace Nav
            </span>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-primary-soft text-foreground font-medium">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Resumen general</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Rastreador activo</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground">
              <Settings className="h-3.5 w-3.5" />
              <span>Tokens & Exportación</span>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #54 SKELETON */}
      {show("skeleton") && (
        <ComponentDocCard
          index={54}
          id="skeleton"
          name="Skeleton"
          group="Feedback"
          description="Siluetas pulsantes que reservan el espacio exacto del contenido mientras se resuelven consultas asíncronas."
          vibeRule="Usa siempre Skeletons con la geometría real de la tarjeta en lugar de un spinner suelto que cause saltos de layout."
          importSnippet="<Skeleton className='h-4 w-[220px]' />"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-stone animate-pulse shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-3/5 rounded bg-stone animate-pulse" />
              <div className="h-3 w-2/5 rounded bg-shell animate-pulse" />
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #55 SLIDER */}
      {show("slider") && (
        <ComponentDocCard
          index={55}
          id="slider"
          name="Slider"
          group="Forms"
          description="Control continuo deslizable para ajustar opacidad, volumen, velocidad de lectura (Notem) o radios geométricos."
          vibeRule="Acompaña siempre el Slider con su valor numérico exacto en font-mono tabular-nums arriba a la derecha."
          importSnippet="<Slider defaultValue={[72]} max={100} step={1} />"
        >
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="font-medium">Intensidad cromática</span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {sliderVal}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>
        </ComponentDocCard>
      )}

      {/* #56 SPINNER */}
      {show("spinner") && (
        <ComponentDocCard
          index={56}
          id="spinner"
          name="Spinner"
          group="Feedback"
          description="Indicadores vectoriales de actividad en curso para botones en estado de guardado o respuestas en streaming."
          vibeRule="Dentro de un botón usa h-4 w-4 animate-spin manteniendo el ancho del botón estable."
          importSnippet="<Spinner size='sm | default | lg' />"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
            <Button size="sm" disabled>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Compilando tokens…
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #57 SWITCH */}
      {show("switch") && (
        <ComponentDocCard
          index={57}
          id="switch"
          name="Switch"
          group="Forms"
          description="Interruptor instantáneo encendido/apagado para preferencias que surten efecto inmediato sin botón Guardar."
          vibeRule="Usa Switch para ajustes inmediatos y Checkbox cuando formen parte de un formulario con submit."
          importSnippet="<Switch checked={enabled} onCheckedChange={setEnabled} />"
        >
          <div className="space-y-2.5 text-xs">
            {[
              { key: "zeroShadow" as const, label: "Zero-Shadow Flatness (Folio)" },
              { key: "autoDark" as const, label: "Sincronizar tema con el sistema" },
            ].map((sw) => {
              const on = switchStates[sw.key];
              return (
                <div key={sw.key} className="flex items-center justify-between">
                  <span className="font-medium">{sw.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() =>
                      setSwitchStates((p) => ({ ...p, [sw.key]: !p[sw.key] }))
                    }
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                      on ? "bg-primary" : "bg-stone"
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-background shadow-xs transition-transform ${
                        on ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #58 TABLE */}
      {show("table") && (
        <ComponentDocCard
          index={58}
          id="table"
          name="Table"
          group="Data Display"
          description="Primitiva limpia de tabla semántica HTML para especificaciones, tokens, comparativas y registros simples."
          vibeRule="Sin bordes verticales entre celdas: solo líneas horizontales finas divide-y divide-border/60."
          importSnippet="<Table><TableHeader /><TableBody /></Table>"
        >
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-2 font-medium">Token</th>
                <th className="pb-2 font-medium">Uso principal</th>
                <th className="pb-2 font-medium text-right">Radio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              <tr>
                <td className="py-2 font-mono text-[11px]">--radius</td>
                <td className="py-2">Botones, Inputs, Selects</td>
                <td className="py-2 text-right font-mono">var(--radius)</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-[11px]">--radius-card</td>
                <td className="py-2">Cards, Modales, Popovers</td>
                <td className="py-2 text-right font-mono">var(--radius-card)</td>
              </tr>
            </tbody>
          </table>
        </ComponentDocCard>
      )}

      {/* #59 TABS */}
      {show("tabs") && (
        <ComponentDocCard
          index={59}
          id="tabs"
          name="Tabs"
          group="Navigation"
          description="Cambio de vista segmentado sobre una misma superficie (estilo Folio4: contenedor bg-shell + pestaña activa bg-background)."
          vibeRule="El indicador activo usa bg-background sin sombras exageradas para claridad inmediata."
          importSnippet="<Tabs defaultValue='preview'><TabsList /><TabsContent /></Tabs>"
        >
          <div className="space-y-3 text-xs">
            <div className="inline-flex p-1 rounded-control bg-shell gap-1">
              {(
                [
                  { id: "preview", label: "Vista Previa" },
                  { id: "tokens", label: "Tokens CSS" },
                  { id: "usage", label: "Guía IA" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTabVal(t.id)}
                  className={`px-3 py-1 rounded-[calc(var(--radius)-2px)] font-medium transition-colors cursor-pointer ${
                    tabVal === t.id
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-control bg-shell/50 text-muted-foreground">
              {tabVal === "preview" && "Mostrando renderizado interactivo con tus tokens."}
              {tabVal === "tokens" && "Variables HSL activas: --primary, --secondary, --shell."}
              {tabVal === "usage" && "Exportable directamente dentro de DESIGN.md."}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #60 TEXTAREA */}
      {show("textarea") && (
        <ComponentDocCard
          index={60}
          id="textarea"
          name="Textarea"
          group="Forms"
          description="Área de texto multilínea auto-adaptable para prompts de Vibe Coding, notas editoriales o descripciones."
          vibeRule="Define min-h-[80px], padding px-3.5 py-2.5 y permite redimensionar verticalmente."
          importSnippet="<Textarea placeholder='Describe el flujo...' />"
        >
          <textarea
            defaultValue="Construye una pantalla de proyectos con tarjetas bg-shell sin sombras y botones primarios compactos."
            className="w-full min-h-[76px] px-3.5 py-2.5 rounded-control border border-input bg-background text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </ComponentDocCard>
      )}

      {/* #61 TOAST */}
      {show("toast") && (
        <ComponentDocCard
          index={61}
          id="toast"
          name="Toast (Sonner)"
          group="Feedback"
          description="Notificaciones efímeras apiladas en esquina para confirmar copiado de tokens, guardados o errores no bloqueantes."
          vibeRule="Haz clic en cualquiera de los botones para disparar los Toasts reales del sistema."
          importSnippet="toast.success('Cambios guardados')"
        >
          <div className="flex flex-wrap gap-2">
            <Button
              size="xs"
              onClick={() => toast.success("DESIGN.md listo para tu agente IA")}
            >
              Toast Éxito
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={() =>
                toast("Preset actualizado", {
                  description: "Se recalcularon las 11 paradas 50–950.",
                })
              }
            >
              Toast con Descripción
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => toast.error("Contraste insuficiente detectado")}
            >
              Toast Error
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #62 TOGGLE */}
      {show("toggle") && (
        <ComponentDocCard
          index={62}
          id="toggle"
          name="Toggle"
          group="Actions"
          description="Botón bi-estado presionado/no-presionado para barras de formato, filtros rápidos o fijado de elementos."
          vibeRule="Cuando está activo (aria-pressed='true') usa bg-stone o bg-primary-soft text-foreground."
          importSnippet="<Toggle aria-label='Negrita'><Bold /></Toggle>"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={boldOn}
              onClick={() => setBoldOn((b) => !b)}
              className={`h-9 px-3 rounded-control border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                boldOn
                  ? "bg-primary-soft border-primary/40 text-foreground"
                  : "bg-background border-border text-muted-foreground hover:bg-shell"
              }`}
            >
              <Bold className="h-3.5 w-3.5" />
              <span>Negrita ({boldOn ? "Activa" : "Off"})</span>
            </button>
          </div>
        </ComponentDocCard>
      )}

      {/* #63 TOGGLE GROUP */}
      {show("toggle-group") && (
        <ComponentDocCard
          index={63}
          id="toggle-group"
          name="Toggle Group"
          group="Actions"
          description="Conjunto coordinado de botones Toggle para alineación de texto, modo de vista o selección de densidad."
          vibeRule="Agrupa íconos de 14px–16px dentro de un contenedor uniforme h-9."
          importSnippet="<ToggleGroup type='single' value={align} />"
        >
          <div className="inline-flex p-1 rounded-control border border-border bg-shell/50 gap-1">
            {[
              { id: "left" as const, icon: AlignLeft, label: "Izquierda" },
              { id: "center" as const, icon: AlignCenter, label: "Centro" },
              { id: "right" as const, icon: AlignRight, label: "Derecha" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  onClick={() => setAlignVal(item.id)}
                  className={`h-7 w-8 rounded flex items-center justify-center cursor-pointer transition-colors ${
                    alignVal === item.id
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #64 TOOLTIP */}
      {show("tooltip") && (
        <ComponentDocCard
          index={64}
          id="tooltip"
          name="Tooltip"
          group="Overlays"
          description="Micro-etiqueta emergente en tinta 950 que revela el propósito o atajo de botones de solo ícono (UsageTooltip de Folio4)."
          vibeRule="Obligatorio en todo botón icon-only. Fondo bg-foreground text-background text-[11px] px-2.5 py-1."
          importSnippet="<Tooltip><TooltipTrigger /><TooltipContent /></Tooltip>"
        >
          <div className="relative inline-flex items-center justify-center py-2">
            <button
              type="button"
              onMouseEnter={() => setTipVisible(true)}
              onMouseLeave={() => setTipVisible(false)}
              onFocus={() => setTipVisible(true)}
              onBlur={() => setTipVisible(false)}
              className="h-9 px-3.5 rounded-control bg-shell hover:bg-stone text-xs font-medium cursor-pointer"
            >
              Pasa el cursor para ver Tooltip
            </button>
            {tipVisible && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground text-background px-2.5 py-1 text-[11px] font-medium shadow-md">
                Dónde se usa: Header & Dock · ⌘T
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #65 TRACE (NEW) */}
      {show("trace") && (
        <ComponentDocCard
          index={65}
          id="trace"
          name="Trace"
          group="AI & Agents"
          isNew
          description="Árbol cronológico de razonamiento, llamadas a herramientas (MCP / CLI) y latencia de ejecución para interfaces agénticas."
          vibeRule="Muestra duración en milisegundos con font-mono tabular-nums e indicadores de estado claros por paso."
          importSnippet="<Trace steps={agentSteps} durationMs={820} />"
        >
          <div className="rounded-control border border-border bg-shell/50 p-3 space-y-2 text-xs">
            <button
              type="button"
              onClick={() => setTraceExpanded((e) => !e)}
              className="w-full flex items-center justify-between font-medium cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-primary-600" />
                <span>Ejecución del Agente · 3 pasos completados</span>
              </span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                820ms
              </span>
            </button>

            {traceExpanded && (
              <div className="pl-4 border-l border-border space-y-1.5 pt-1 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    read_file("DESIGN.md")
                  </span>
                  <span className="text-muted-foreground">45ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    apply_tokens("primary-50..950")
                  </span>
                  <span className="text-muted-foreground">210ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <Terminal className="h-3 w-3 text-primary-600" />
                    vite build --mode production
                  </span>
                  <span className="text-muted-foreground">565ms</span>
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #66 TYPOGRAPHY */}
      {show("typography") && (
        <ComponentDocCard
          index={66}
          id="typography"
          name="Typography"
          group="Foundations"
          description="Estilos editoriales ricos para artículos, changelogs, citas, código inline y listas (Prose)."
          vibeRule="Limita el ancho de lectura a max-w-prose (65ch) con interlineado relajado leading-relaxed."
          importSnippet="<article className='prose-des'>...</article>"
        >
          <article className="space-y-2.5 text-xs leading-relaxed">
            <h4 className="ds-heading text-base font-medium text-foreground">
              El Manifiesto Anti-Slop en Interfaces IA
            </h4>
            <p className="text-muted-foreground">
              Un buen sistema para Vibe Coding combina la velocidad de{" "}
              <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-shell text-foreground">
                shadcn/ui
              </code>{" "}
              con una dirección de arte intencional documentada en raíz.
            </p>
            <blockquote className="pl-3 border-l-2 border-primary italic text-foreground">
              “La consistencia visual no ocurre por accidente en un prompt: nace de tokens claros.”
            </blockquote>
          </article>
        </ComponentDocCard>
      )}
    </>
  );
};
