import React, { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Bold,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Italic,
  Layers,
  Paperclip,
  Pin,
  Play,
  Plus,
  Sparkles,
  ThumbsUp,
  Underline,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { ComponentDocCard, EditorialPill } from "./DSShared";

export const CatalogPart1: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  // 01 Accordion
  const [openAcc, setOpenAcc] = useState<string | null>("item-1");
  // 03 Alert Dialog
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  // 11 Button Group
  const [btnGroupAlign, setBtnGroupAlign] = useState<"left" | "center" | "right">("left");
  // 12 Calendar
  const [selectedDay, setSelectedDay] = useState<number>(18);
  // 14 Carousel
  const [slideIdx, setSlideIdx] = useState(0);
  // 15 Chart
  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  // 16 Checkbox
  const [checks, setChecks] = useState({ terms: true, sync: false, ai: true });
  // 17 Code Block
  const [copiedCode, setCopiedCode] = useState(false);

  const codeSample = `import { Button } from "@/components/ui/button"

export function VibeAction() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="default">Guardar cambios</Button>
      <Button variant="m3-tonal">Vista previa</Button>
      <Button variant="notem">Modo Lectura</Button>
    </div>
  )
}`;

  return (
    <>
      {/* #01 ACCORDION */}
      {show("accordion") && (
        <ComponentDocCard
          index={1}
          id="accordion"
          name="Accordion"
          group="Disclosure"
          description="Secciones apiladas verticalmente que expanden y contraen información detallada con divisores hairline limpios."
          vibeRule="Usa divisores 1px sutiles (border-border) sin cajas anidadas pesadas ni sombras dobles."
          importSnippet="<Accordion type='single' collapsible />"
        >
          <div className="divide-y divide-border w-full">
            {[
              {
                id: "item-1",
                q: "¿Por qué Des evita el aspecto genérico de IA?",
                a: "Porque sustituye los grises fríos y sombras por defecto con escalas curadas 50–950 estilo Folio4, tipografía expresiva y reglas estrictas exportadas en DESIGN.md.",
              },
              {
                id: "item-2",
                q: "¿Puedo exportar tokens para Cursor, Claude Code y v0?",
                a: "Sí. El botón Exportar genera tanto DESIGN.md (YAML + reglas para agentes) como una guía HTML autocontenida.",
              },
              {
                id: "item-3",
                q: "¿Los tamaños de botones siguen Material o shadcn?",
                a: "Mantienen estrictamente las alturas ergonómicas de shadcn (h-8, h-9, h-10, h-11) adoptando solo las variantes cromáticas de Material 3 y Notem.",
              },
            ].map((it) => {
              const isOpen = openAcc === it.id;
              return (
                <div key={it.id} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenAcc(isOpen ? null : it.id)}
                    className="w-full flex items-center justify-between text-left text-sm font-medium text-foreground hover:opacity-80 cursor-pointer py-1"
                  >
                    <span>{it.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-xs text-muted-foreground pt-1.5 pb-1 leading-relaxed">
                      {it.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #02 ALERT */}
      {show("alert") && (
        <ComponentDocCard
          index={2}
          id="alert"
          name="Alert"
          group="Feedback"
          description="Llamados contextuales inline para estados informativos, éxito, advertencias y errores críticos."
          vibeRule="Prefiere superficies tonales suaves (primary-soft / shell) en lugar de bordes rojos o amarillos saturados de 2px."
          importSnippet="<Alert variant='default | destructive' />"
        >
          <div className="space-y-2.5 w-full text-xs">
            <div className="flex items-start gap-2.5 p-3 rounded-control bg-shell border border-border/70">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-foreground">Tokens sincronizados</div>
                <p className="text-muted-foreground">
                  Las 11 paradas cromáticas (50–950) están activas en todo el documento.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-control bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Acción restringida (Destructive)</div>
                <p className="opacity-85">
                  Revisa la llave API antes de desplegar en producción.
                </p>
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #03 ALERT DIALOG */}
      {show("alert-dialog") && (
        <ComponentDocCard
          index={3}
          id="alert-dialog"
          name="Alert Dialog"
          group="Modals"
          description="Modal de interrupción obligatoria que exige confirmación explícita del usuario antes de una acción irreversible."
          vibeRule="El foco inicial va en 'Cancelar' (outline/stone) y el botón destructivo se alinea a la derecha."
          importSnippet="<AlertDialog><AlertDialogContent /></AlertDialog>"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-medium text-foreground block">
                Confirmación destructiva modal
              </span>
              <span className="text-[11px] text-muted-foreground">
                Bloquea interacción exterior hasta confirmar o cancelar.
              </span>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setAlertDialogOpen(true)}
            >
              Eliminar proyecto…
            </Button>
          </div>

          {alertDialogOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
              role="alertdialog"
              aria-modal="true"
            >
              <div className="w-full max-w-md rounded-card bg-popover text-popover-foreground border border-border p-6 shadow-ds-modal space-y-4">
                <div className="space-y-1.5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-red-500/10 text-red-600 mb-1">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <h4 className="ds-heading text-lg font-semibold">
                    ¿Eliminar permanentemente este workspace?
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Esta acción no se puede deshacer. Se borrarán todas las tareas, notas y tokens asociados al proyecto <strong>Folio4 · Acme</strong>.
                  </p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="stone"
                    size="sm"
                    onClick={() => setAlertDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setAlertDialogOpen(false);
                      toast.success("Confirmado en demo de Alert Dialog");
                    }}
                  >
                    Sí, eliminar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #04 ASPECT RATIO */}
      {show("aspect-ratio") && (
        <ComponentDocCard
          index={4}
          id="aspect-ratio"
          name="Aspect Ratio"
          group="Layout"
          description="Mantiene proporciones geométricas exactas (16:9, 4:3, 1:1) para portadas, videos y previews responsivos sin saltos CLS."
          vibeRule="Envuelve siempre imágenes hero y embeds en contenedores aspect-video o aspect-[4/3] con overflow-hidden."
          importSnippet="<AspectRatio ratio={16 / 9} />"
        >
          <div className="grid grid-cols-3 gap-2.5 items-end">
            <div className="aspect-video rounded-control bg-primary-soft border border-border/60 flex items-center justify-center font-mono text-[11px] font-medium text-foreground">
              16 : 9
            </div>
            <div className="aspect-[4/3] rounded-control bg-secondary-soft border border-border/60 flex items-center justify-center font-mono text-[11px] font-medium text-foreground">
              4 : 3
            </div>
            <div className="aspect-square max-h-20 mx-auto w-20 rounded-control bg-shell border border-border/60 flex items-center justify-center font-mono text-[11px] font-medium text-foreground">
              1 : 1
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #05 ATTACHMENT */}
      {show("attachment") && (
        <ComponentDocCard
          index={5}
          id="attachment"
          name="Attachment"
          group="AI & Chat"
          description="Tarjetas compactas para archivos adjuntos, imágenes y documentos cargados en prompts de IA, chats o formularios."
          vibeRule="Muestra extensión monoespaciada, peso en KB/MB y botón de quitar discreto en hover."
          importSnippet="<Attachment name='DESIGN.md' size='18 KB' />"
        >
          <div className="flex flex-wrap gap-2">
            {[
              { name: "DESIGN.md", meta: "18 KB · Markdown", icon: FileText },
              { name: "hero-mockup.webp", meta: "240 KB · Imagen", icon: ImageIcon },
              { name: "tokens.json", meta: "6.4 KB · W3C Tokens", icon: Paperclip },
            ].map((file) => {
              const Icon = file.icon;
              return (
                <div
                  key={file.name}
                  className="group inline-flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 rounded-control bg-shell border border-border/70 text-xs"
                >
                  <div className="h-7 w-7 rounded bg-background flex items-center justify-center text-foreground shrink-0">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 pr-1">
                    <div className="font-medium text-foreground truncate text-[12px]">
                      {file.name}
                    </div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {file.meta}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast.info(`Adjunto ${file.name} removido (demo)`)}
                    className="h-5 w-5 rounded hover:bg-stone flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    aria-label={`Quitar ${file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #06 AVATAR */}
      {show("avatar") && (
        <ComponentDocCard
          index={6}
          id="avatar"
          name="Avatar"
          group="Data Display"
          description="Representación visual de usuarios, agentes IA o clientes con fallback tipográfico en tonos pastel de la paleta."
          vibeRule="Usa iniciales con fondos tonales (primary-soft, secondary-soft, stone) y anillo ring-2 ring-background en grupos apilados."
          importSnippet="<Avatar><AvatarFallback>CD</AvatarFallback></Avatar>"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-xs">
                CD
              </div>
              <div className="h-9 w-9 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-semibold text-xs">
                AI
              </div>
              <div className="h-8 w-8 rounded-control bg-stone text-foreground flex items-center justify-center font-mono text-[11px]">
                AC
              </div>
            </div>

            <div className="flex -space-x-2">
              {["CD", "MK", "SL", "+4"].map((init, idx) => (
                <div
                  key={init}
                  className={`h-8 w-8 rounded-full ring-2 ring-background flex items-center justify-center text-[11px] font-medium ${
                    idx === 0
                      ? "bg-primary-soft text-foreground"
                      : idx === 1
                      ? "bg-secondary-soft text-foreground"
                      : "bg-stone text-foreground"
                  }`}
                >
                  {init}
                </div>
              ))}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #07 BADGE */}
      {show("badge") && (
        <ComponentDocCard
          index={7}
          id="badge"
          name="Badge"
          group="Data Display"
          description="Etiquetas semánticas compactas, Editorial Pills estilo Folio4 e identificadores Proyecto · Empresa."
          vibeRule="Prefiere pills sin borde pesado (bg-secondary-soft, bg-primary-soft, bg-shell) con texto de alto contraste."
          importSnippet="<Badge variant='default | secondary | outline' />"
        >
          <div className="flex flex-wrap items-center gap-2">
            <EditorialPill variant="primary">Primary Soft</EditorialPill>
            <EditorialPill variant="secondary">Editorial Lime</EditorialPill>
            <EditorialPill variant="shell">SOC 2 · Neutral</EditorialPill>
            <EditorialPill variant="ink">Ink 950</EditorialPill>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control border border-border text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Folio4 · Acme
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-500/12 text-red-700 dark:text-red-300 text-[11px] font-medium">
              Crítico
            </span>
          </div>
        </ComponentDocCard>
      )}

      {/* #08 BREADCRUMB */}
      {show("breadcrumb") && (
        <ComponentDocCard
          index={8}
          id="breadcrumb"
          name="Breadcrumb"
          group="Navigation"
          description="Ruta jerárquica secundaria que ubica al usuario dentro de workspaces, carpetas o documentación profunda."
          vibeRule="Mantén en 12px–13px con texto muted-foreground y solo el nodo actual en text-foreground font-medium."
          importSnippet="<Breadcrumb><BreadcrumbList /></Breadcrumb>"
        >
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <a href="#investigacion" className="hover:text-foreground transition-colors">
              Workspace
            </a>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <a href="#colores" className="hover:text-foreground transition-colors">
              Des System
            </a>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="px-1.5 py-0.5 rounded bg-shell text-foreground font-medium">
              Componentes (66)
            </span>
          </nav>
        </ComponentDocCard>
      )}

      {/* #09 BUBBLE */}
      {show("bubble") && (
        <ComponentDocCard
          index={9}
          id="bubble"
          name="Bubble"
          group="AI & Chat"
          description="Superficie conversacional individual para mensajes de usuario y respuestas de agentes IA con soporte de reacciones."
          vibeRule="El turno del usuario usa bg-shell o bg-primary-soft alineado al final; el agente usa superficie limpia sin fondo chillón."
          importSnippet="<Bubble variant='user | assistant' />"
        >
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-primary text-primary-foreground px-3.5 py-2">
                Genera un dashboard limpio usando nuestra escala Coffee y botones Notem.
              </div>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-shell border border-border/60 text-foreground px-3.5 py-2 space-y-1.5">
                <p>
                  Listo. Leí <code className="font-mono text-[11px]">DESIGN.md</code>: apliqué tarjetas <code className="font-mono text-[11px]">bg-shell</code> sin sombras y tipografía activa.
                </p>
                <div className="flex items-center gap-1.5 pt-0.5 text-[10px] text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => toast.success("Reacción registrada")}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-background hover:bg-stone cursor-pointer"
                  >
                    <ThumbsUp className="h-2.5 w-2.5" /> Útil
                  </button>
                  <span>· 140ms</span>
                </div>
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #10 BUTTON (FULL WIDTH MASTER SHOWCASE: SHADCN + FOLIO + M3 + NOTEM) */}
      {show("button") && (
        <ComponentDocCard
          index={10}
          id="button"
          name="Button (Shadcn + Folio4 + Material 3 + Notem)"
          group="Actions"
          fullWidth
          description="Catálogo maestro de botones: incluye todas las variantes base de shadcn y Folio4, las 5 jerarquías de Material Design 3 (Filled, Tonal, Elevated, Outlined, Text) y los botones táctiles de Notem, manteniendo siempre los tamaños compactos de shadcn."
          vibeRule="NUNCA uses alturas gigantes de Material (48–56px). Mantén h-8 (xs), h-9 (sm), h-10 (default) y h-11 (lg) con un único botón primario por vista."
          importSnippet="<Button variant='default | m3-tonal | notem' size='sm' />"
        >
          <div className="space-y-5">
            {/* Group A: Shadcn + Folio4 */}
            <div className="space-y-2">
              <span className="font-mono text-[11px] text-muted-foreground block">
                1. Variantes Shadcn + Folio4 (se adaptan en vivo al Primario/Secundario/Radio/Sombra del sidebar)
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="default">Primary (Default)</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="stone">Stone (100)</Button>
                <Button variant="shell">Shell (50)</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="filter">Filter</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="link">Link inline</Button>
              </div>
            </div>

            {/* Group B: Material Design 3 Variants (at Shadcn compact sizes!) */}
            <div className="space-y-2 pt-3 border-t border-border/60">
              <span className="font-mono text-[11px] text-muted-foreground block">
                2. Jerarquía Material Design 3 (Filled, Filled Tonal, Elevated, Outlined, Text — con alturas compactas shadcn)
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="m3-filled">
                  <Sparkles className="h-4 w-4" />
                  M3 Filled
                </Button>
                <Button variant="m3-tonal">M3 Filled Tonal</Button>
                <Button variant="m3-elevated">M3 Elevated</Button>
                <Button variant="m3-outlined">M3 Outlined</Button>
                <Button variant="m3-text">M3 Text</Button>
              </div>
            </div>

            {/* Group C: Notem Variants + Ergonomic Shadcn Sizes */}
            <div className="grid md:grid-cols-2 gap-4 pt-3 border-t border-border/60">
              <div className="space-y-2">
                <span className="font-mono text-[11px] text-muted-foreground block">
                  3. Estilo Notem (Tinta enfocada #2E3538 + Soft Accent)
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="notem">
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Notem Primary
                  </Button>
                  <Button variant="notem-soft">
                    <Plus className="h-4 w-4" />
                    Notem Soft Action
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-[11px] text-muted-foreground block">
                  4. Escala de Tamaños Shadcn (2xs → lg + Iconos)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="2xs" variant="stone">2xs (h-7)</Button>
                  <Button size="xs" variant="stone">xs (h-8)</Button>
                  <Button size="sm" variant="default">sm (h-9)</Button>
                  <Button size="default" variant="default">default (h-10)</Button>
                  <Button size="lg" variant="default">lg (h-11)</Button>
                  <Button size="icon-sm" variant="outline" aria-label="Añadir">
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="m3-tonal" aria-label="Descargar">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #11 BUTTON GROUP */}
      {show("button-group") && (
        <ComponentDocCard
          index={11}
          id="button-group"
          name="Button Group"
          group="Actions"
          description="Agrupa acciones relacionadas o botones divididos (split buttons) compartiendo un mismo contenedor y borde."
          vibeRule="Elimina bordes duplicados entre botones contiguos (divide-x border-border) y redondea solo los extremos."
          importSnippet="<ButtonGroup><Button /><Button /></ButtonGroup>"
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-control border border-border overflow-hidden divide-x divide-border bg-background">
              {(["left", "center", "right"] as const).map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => setBtnGroupAlign(al)}
                  className={`h-9 px-3 text-xs font-medium capitalize transition-colors cursor-pointer ${
                    btnGroupAlign === al
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-shell text-foreground"
                  }`}
                >
                  {al}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-control overflow-hidden border border-border divide-x divide-border">
              <button
                type="button"
                onClick={() => toast.success("Deploy iniciado")}
                className="h-9 px-3.5 text-xs font-medium bg-shell hover:bg-stone text-foreground cursor-pointer"
              >
                Publicar v1.4
              </button>
              <button
                type="button"
                onClick={() => toast.info("Opciones de rama")}
                className="h-9 px-2 bg-shell hover:bg-stone text-foreground cursor-pointer"
                aria-label="Más opciones"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #12 CALENDAR */}
      {show("calendar") && (
        <ComponentDocCard
          index={12}
          id="calendar"
          name="Calendar"
          group="Date & Time"
          description=" Cuadrícula mensual interactiva con tipografía tabular para selección de fechas simples o rangos."
          vibeRule="Usa tabular-nums, celdas cuadradas h-8 w-8 y estado seleccionado con bg-primary text-primary-foreground."
          importSnippet="<Calendar mode='single' selected={date} />"
        >
          <div className="w-full max-w-[260px] mx-auto space-y-2 text-xs">
            <div className="flex items-center justify-between px-1">
              <span className="font-semibold text-foreground">Diciembre 2026</span>
              <div className="flex gap-1">
                <button type="button" className="h-6 w-6 rounded hover:bg-shell flex items-center justify-center cursor-pointer">
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button type="button" className="h-6 w-6 rounded hover:bg-shell flex items-center justify-center cursor-pointer">
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 text-center text-[10px] font-mono text-muted-foreground">
              {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] tabular-nums">
              {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => {
                const active = selectedDay === day;
                const inRange = day > 18 && day <= 22;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`h-7 rounded-md transition-colors cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground font-semibold"
                        : inRange
                        ? "bg-primary-soft/70 text-foreground"
                        : "hover:bg-shell text-foreground"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #13 CARD (FOLIO4 + SHADCN COMPARATIVE) */}
      {show("card") && (
        <ComponentDocCard
          index={13}
          id="card"
          name="Card (Folio4 KPI, Note & Shadcn)"
          group="Surfaces"
          fullWidth
          description="Contenedores modulares que agrupan KPIs, notas, proyectos y formularios siguiendo las superficies activas del sistema."
          vibeRule="Mantén padding uniforme (p-4 o p-5) y evita anidar tarjetas con borde dentro de tarjetas con borde."
          importSnippet="<Card><CardHeader /><CardContent /><CardFooter /></Card>"
        >
          <div className="grid sm:grid-cols-3 gap-3">
            {/* Folio KPI Primary */}
            <div className="rounded-card bg-primary-soft p-4 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-foreground/80 block">
                  Tiempo enfocado hoy
                </span>
                <span className="ds-heading text-2xl text-foreground font-mono tabular-nums">
                  04h 25m
                </span>
              </div>
              <div className="p-2 rounded-control bg-background/80 text-foreground">
                <Clock className="h-4 w-4" />
              </div>
            </div>

            {/* Folio Pinned Note */}
            <div className="rounded-card bg-shell p-4 flex flex-col justify-between min-h-[108px] relative">
              <Pin className="h-3.5 w-3.5 text-primary-600 absolute top-3.5 right-3.5" />
              <div>
                <h4 className="text-xs font-semibold text-foreground pr-5">
                  Nota Editorial Folio4
                </h4>
                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                  Superficie limpia sin divisores internos ni sombras pesadas.
                </p>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground pt-2">
                <span>05 dic</span>
                <span>Des · v1</span>
              </div>
            </div>

            {/* Project Progress Card */}
            <div className="rounded-card border border-border bg-card p-4 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-secondary inline-flex items-center justify-center text-[10px] font-mono font-bold text-secondary-foreground">
                    DS
                  </span>
                  <span className="text-xs font-semibold text-foreground">
                    Sistema Des
                  </span>
                </div>
                <Layers className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="h-1.5 rounded-full bg-stone overflow-hidden">
                <div className="h-full w-[84%] rounded-full bg-primary" />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground tabular-nums">
                <span>66/66 UI</span>
                <span>84% sprint</span>
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #14 CAROUSEL */}
      {show("carousel") && (
        <ComponentDocCard
          index={14}
          id="carousel"
          name="Carousel"
          group="Media"
          description="Deslizador secuencial controlado con indicadores de progreso y botones anteriores/siguientes accesibles."
          vibeRule="Muestra siempre controles claros e indicador numérico o puntos activos tipo píldora."
          importSnippet="<Carousel><CarouselContent /><CarouselNext /></Carousel>"
        >
          <div className="space-y-3">
            <div className="p-4 rounded-control bg-shell border border-border/60 flex items-center justify-between gap-3">
              <Button
                size="icon-sm"
                variant="outline"
                onClick={() => setSlideIdx((p) => (p === 0 ? 2 : p - 1))}
                aria-label="Anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-center space-y-0.5 flex-1">
                <span className="font-mono text-[10px] text-muted-foreground">
                  SLIDE 0{slideIdx + 1} / 03
                </span>
                <p className="text-xs font-medium text-foreground">
                  {
                    [
                      "01 · Tokens HSL dinámicos conectados a Tailwind 50–950",
                      "02 · Más de 215 tipografías listas para previsualizar en vivo",
                      "03 · Exportación instantánea a DESIGN.md para agentes IA",
                    ][slideIdx]
                  }
                </p>
              </div>
              <Button
                size="icon-sm"
                variant="outline"
                onClick={() => setSlideIdx((p) => (p === 2 ? 0 : p + 1))}
                aria-label="Siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex justify-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    slideIdx === i ? "w-6 bg-primary" : "w-1.5 bg-stone"
                  }`}
                  aria-label={`Ir al slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #15 CHART */}
      {show("chart") && (
        <ComponentDocCard
          index={15}
          id="chart"
          name="Chart"
          group="Data Viz"
          description="Visualizaciones SVG reactivas a los tokens --primary y --secondary activos con tooltips y ejes limpios."
          vibeRule="Elimina rejillas pesadas: usa máximo 3 líneas horizontales punteadas y colores de la paleta activa."
          importSnippet="<ChartContainer config={chartConfig} />"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Velocidad de entrega con DESIGN.md
              </span>
              <div className="inline-flex rounded-md bg-shell p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setChartType("bar")}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    chartType === "bar" ? "bg-background font-semibold" : "text-muted-foreground"
                  }`}
                >
                  Barras
                </button>
                <button
                  type="button"
                  onClick={() => setChartType("line")}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    chartType === "line" ? "bg-background font-semibold" : "text-muted-foreground"
                  }`}
                >
                  Área
                </button>
              </div>
            </div>

            {chartType === "bar" ? (
              <div className="h-28 flex items-end gap-2 pt-2 px-1">
                {[
                  { m: "Ene", v: 38, s: 24 },
                  { m: "Feb", v: 52, s: 32 },
                  { m: "Mar", v: 64, s: 45 },
                  { m: "Abr", v: 58, s: 40 },
                  { m: "May", v: 82, s: 60 },
                  { m: "Jun", v: 96, s: 74 },
                ].map((d) => (
                  <div key={d.m} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1 flex-1">
                      <div
                        className="w-full rounded-t bg-primary transition-all"
                        style={{ height: `${d.v}%` }}
                        title={`Primary: ${d.v}%`}
                      />
                      <div
                        className="w-full rounded-t bg-secondary transition-all"
                        style={{ height: `${d.s}%` }}
                        title={`Secondary: ${d.s}%`}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground">{d.m}</span>
                  </div>
                ))}
              </div>
            ) : (
              <svg viewBox="0 0 300 90" className="w-full h-28 overflow-visible">
                <defs>
                  <linearGradient id="desArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,72 L55,58 L115,44 L175,49 L235,24 L300,10 L300,88 L0,88 Z"
                  fill="url(#desArea)"
                />
                <path
                  d="M0,72 L55,58 L115,44 L175,49 L235,24 L300,10"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,80 L55,70 L115,62 L175,58 L235,44 L300,32"
                  fill="none"
                  stroke="hsl(var(--secondary))"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </svg>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #16 CHECKBOX */}
      {show("checkbox") && (
        <ComponentDocCard
          index={16}
          id="checkbox"
          name="Checkbox"
          group="Forms"
          description="Control booleano accesible para selección múltiple en formularios, filtros y listas de tareas."
          vibeRule="Alinea siempre con el primer renglón del label y ofrece área clicable completa en toda la fila."
          importSnippet="<Checkbox checked={checked} onCheckedChange={setChecked} />"
        >
          <div className="space-y-2 text-xs">
            {[
              { key: "terms" as const, label: "Incluir tokens HSL 50–950 en exportación" },
              { key: "sync" as const, label: "Forzar modo oscuro por defecto" },
              { key: "ai" as const, label: "Bloquear colores arbitrarios en agentes IA" },
            ].map((item) => {
              const checked = checks[item.key];
              return (
                <label
                  key={item.key}
                  onClick={() =>
                    setChecks((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className="flex items-center gap-2.5 cursor-pointer select-none py-0.5"
                >
                  <span
                    role="checkbox"
                    aria-checked={checked}
                    className={`h-4 w-4 rounded-[4px] border flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-border bg-background"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                  </span>
                  <span className={checked ? "text-foreground font-medium" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </label>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #17 CODE BLOCK (NEW) */}
      {show("code-block") && (
        <ComponentDocCard
          index={17}
          id="code-block"
          name="Code Block"
          group="AI & Code"
          isNew
          description="Bloque de código formateado con cabecera de archivo, fuente monoespaciada activa, numeración y copiado en un clic."
          vibeRule="Usa siempre la fuente --font-mono configurada, cabecera discreta h-9 y botón de copiar accesible."
          importSnippet="<CodeBlock language='tsx' filename='action.tsx' />"
        >
          <div className="rounded-control border border-border overflow-hidden bg-neutral-950 text-neutral-100">
            <div className="h-8 px-3 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span>components/vibe-action.tsx</span>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(codeSample);
                  setCopiedCode(true);
                  toast.success("Snippet copiado");
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                className="inline-flex items-center gap-1 text-neutral-300 hover:text-white cursor-pointer"
              >
                {copiedCode ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedCode ? "Copiado" : "Copiar"}</span>
              </button>
            </div>
            <pre className="p-3 text-[11px] font-mono leading-relaxed overflow-x-auto">
              <code>{codeSample}</code>
            </pre>
          </div>
        </ComponentDocCard>
      )}
    </>
  );
};
