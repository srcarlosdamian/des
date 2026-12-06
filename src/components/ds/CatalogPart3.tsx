import React, { useRef, useState } from "react";
import {
  ArrowDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ComponentDocCard, EditorialPill } from "./DSShared";

export const CatalogPart3: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  // 38 Menubar
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  // 40 Message Scroller
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [chatItems, setChatItems] = useState([
    { from: "user", text: "Necesito una landing minimalista estilo Folio4." },
    { from: "ai", text: "Leyendo DESIGN.md... Aplicando Sora Light 300 + Archivo." },
    { from: "user", text: "Añade también variantes M3 Tonal en las acciones secundarias." },
    { from: "ai", text: "Variante m3-tonal aplicada respetando altura compacta h-9." },
  ]);
  // 42 Navigation Menu
  const [navTab, setNavTab] = useState<null | "foundations" | "components">(null);
  // 43 Pagination
  const [page, setPage] = useState(2);
  // 44 Popover
  const [popOpen, setPopOpen] = useState(false);
  // 45 Progress
  const [progressVal, setProgressVal] = useState(68);
  // 46 Questionnaire
  const [qChoice, setQChoice] = useState<string>("phosphor");
  // 47 Radio Group
  const [radioPlan, setRadioPlan] = useState("studio");
  // 48 Resizable
  const [splitPct, setSplitPct] = useState(55);
  // 50 Select
  const [selectOpen, setSelectOpen] = useState(false);
  const [selectValue, setSelectValue] = useState("America/Mexico_City (CST)");

  return (
    <>
      {/* #35 KBD */}
      {show("kbd") && (
        <ComponentDocCard
          index={35}
          id="kbd"
          name="Kbd"
          group="Data Display"
          description="Teclas físicas y combinaciones de atajos con tipografía monoespaciada y micro-borde inferior táctil."
          vibeRule="Usa px-1.5 py-0.5 text-[11px] font-mono bg-shell border border-border shadow-[0_1px_0_hsl(var(--border))]."
          importSnippet="<Kbd>⌘</Kbd><Kbd>K</Kbd>"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-shell border border-border font-mono text-[11px] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                ⌘
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-shell border border-border font-mono text-[11px] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                K
              </kbd>
              <span className="text-muted-foreground ml-1">Buscar</span>
            </span>

            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-shell border border-border font-mono text-[11px] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                ⇧
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-shell border border-border font-mono text-[11px] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                ⌘
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-shell border border-border font-mono text-[11px] shadow-[0_1px_0_rgba(0,0,0,0.08)]">
                E
              </kbd>
              <span className="text-muted-foreground ml-1">Exportar DESIGN.md</span>
            </span>
          </div>
        </ComponentDocCard>
      )}

      {/* #36 LABEL */}
      {show("label") && (
        <ComponentDocCard
          index={36}
          id="label"
          name="Label"
          group="Forms"
          description="Etiqueta accesible asociada mediante htmlFor a controles nativos o personalizados."
          vibeRule="Usa text-xs o text-sm font-medium text-foreground; nunca uses todo en mayúsculas salvo en metadatos técnicos."
          importSnippet="<Label htmlFor='project-name'>Proyecto</Label>"
        >
          <div className="space-y-1.5 max-w-xs">
            <label htmlFor="lbl-demo" className="text-xs font-medium text-foreground flex items-center justify-between">
              <span>Título del documento</span>
              <span className="font-mono text-[10px] text-muted-foreground">Opcional</span>
            </label>
            <input
              id="lbl-demo"
              placeholder="Sistema de Diseño v1"
              className="w-full h-9 px-3 rounded-control border border-input bg-background text-xs"
            />
          </div>
        </ComponentDocCard>
      )}

      {/* #37 MARKER */}
      {show("marker") && (
        <ComponentDocCard
          index={37}
          id="marker"
          name="Marker"
          group="AI & Chat"
          description="Divisores temporales, cambios de contexto o hitos sutiles entre turnos de una conversación o bitácora."
          vibeRule="Línea hairline horizontal con etiqueta central en 10px–11px font-mono text-muted-foreground."
          importSnippet="<Marker>Hoy · 20:30 — Contexto actualizado</Marker>"
        >
          <div className="space-y-3 py-1">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="font-mono text-[10px] text-muted-foreground px-2 py-0.5 rounded-full bg-shell">
                Hoy · 20:30 · DESIGN.md cargado
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-primary/30" />
              <span className="font-mono text-[10px] text-foreground px-2 py-0.5 rounded-full bg-primary-soft">
                Checkpoint #04 · Build verificado
              </span>
              <div className="h-px flex-1 bg-primary/30" />
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #38 MENUBAR */}
      {show("menubar") && (
        <ComponentDocCard
          index={38}
          id="menubar"
          name="Menubar"
          group="Navigation"
          description="Barra horizontal de menús estilo aplicación de escritorio (Archivo, Edición, Vista, Exportar)."
          vibeRule="Altura compacta h-9 con contenedor p-1 rounded-control border border-border."
          importSnippet="<Menubar><MenubarMenu><MenubarTrigger /></MenubarMenu></Menubar>"
        >
          <div className="relative inline-block">
            <div className="inline-flex items-center gap-1 p-1 rounded-control border border-border bg-shell/60 text-xs">
              {["Archivo", "Edición", "Vista", "Tokens"].map((menu) => (
                <button
                  key={menu}
                  type="button"
                  onClick={() => setActiveMenu(activeMenu === menu ? null : menu)}
                  className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                    activeMenu === menu
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {menu}
                </button>
              ))}
            </div>
            {activeMenu && (
              <div className="mt-1.5 w-48 rounded-lg border border-border bg-popover p-1 shadow-ds-elevated text-xs z-20 relative">
                <button
                  type="button"
                  onClick={() => {
                    toast.info(`${activeMenu} → Nuevo preset`);
                    setActiveMenu(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-shell flex justify-between cursor-pointer"
                >
                  <span>Nueva acción en {activeMenu}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">⌘N</span>
                </button>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #39 MESSAGE */}
      {show("message") && (
        <ComponentDocCard
          index={39}
          id="message"
          name="Message"
          group="AI & Chat"
          description="Fila completa de turno conversacional que orquesta Avatar, nombre del emisor, timestamp, Bubble y acciones."
          vibeRule="Alinea avatar h-7 w-7 arriba a la izquierda en turnos de asistente para escaneo visual inmediato."
          importSnippet="<Message role='assistant'><MessageAvatar /><MessageContent /></Message>"
        >
          <div className="flex items-start gap-2.5 text-xs">
            <div className="h-7 w-7 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">
              AI
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-foreground">Des Architect</span>
                <span className="font-mono text-[10px] text-muted-foreground">20:32</span>
              </div>
              <div className="p-3 rounded-xl rounded-tl-xs bg-shell text-foreground leading-relaxed">
                He generado la tabla y los botones usando tus escalas activas sin inventar códigos hexadecimales fuera del sistema.
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #40 MESSAGE SCROLLER */}
      {show("message-scroller") && (
        <ComponentDocCard
          index={40}
          id="message-scroller"
          name="Message Scroller"
          group="AI & Chat"
          description="Contenedor de conversación con scroll suave, barra delgada de 5px y botón rápido para saltar al último mensaje."
          vibeRule="Mantén auto-anclaje inferior sin brusquedad al recibir streaming de tokens."
          importSnippet="<MessageScroller><Message /></MessageScroller>"
        >
          <div className="relative">
            <div
              ref={scrollerRef}
              className="h-28 overflow-y-auto space-y-2 pr-2 text-xs"
            >
              {chatItems.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg max-w-[85%] ${
                    m.from === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-shell text-foreground"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border/50 mt-1">
              <Button
                size="2xs"
                variant="stone"
                onClick={() => {
                  setChatItems((prev) => [
                    ...prev,
                    { from: "ai", text: "Nuevo turno sincronizado con DESIGN.md." },
                  ]);
                  setTimeout(() => {
                    scrollerRef.current?.scrollTo({
                      top: scrollerRef.current.scrollHeight,
                      behavior: "smooth",
                    });
                  }, 40);
                }}
              >
                + Simular mensaje
              </Button>
              <button
                type="button"
                onClick={() =>
                  scrollerRef.current?.scrollTo({
                    top: scrollerRef.current.scrollHeight,
                    behavior: "smooth",
                  })
                }
                className="h-6 w-6 rounded-full bg-shell hover:bg-stone flex items-center justify-center cursor-pointer"
                title="Ir al final"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #41 NATIVE SELECT */}
      {show("native-select") && (
        <ComponentDocCard
          index={41}
          id="native-select"
          name="Native Select"
          group="Forms"
          description="Elemento HTML <select> nativo estilizado para máximo rendimiento, accesibilidad móvil y formularios sin hidratación pesada."
          vibeRule="Oculta appearance-none y superpón un icono ChevronDown de 14px a la derecha con pointer-events-none."
          importSnippet="<NativeSelect><option value='es'>Español</option></NativeSelect>"
        >
          <div className="relative max-w-xs">
            <select
              defaultValue="folio"
              className="w-full h-10 pl-3.5 pr-9 rounded-control border border-input bg-background text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="folio">Folio4 Editorial Minimalism</option>
              <option value="notem">Notem Mindful Reader</option>
              <option value="shadcn">Shadcn Crisp Zinc</option>
              <option value="m3">Material Design 3 Tonal</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground absolute right-3 top-3 pointer-events-none" />
          </div>
        </ComponentDocCard>
      )}

      {/* #42 NAVIGATION MENU */}
      {show("navigation-menu") && (
        <ComponentDocCard
          index={42}
          id="navigation-menu"
          name="Navigation Menu"
          group="Navigation"
          description="Navegación principal de cabeceras web con paneles desplegables multipropósito al estilo del Header de Folio4."
          vibeRule="Usa enlaces limpios con hover:bg-shell rounded-control y paneles desplegables de 2 columnas."
          importSnippet="<NavigationMenu><NavigationMenuList /></NavigationMenu>"
        >
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setNavTab(navTab === "foundations" ? null : "foundations")
                }
                className="px-3 py-1.5 rounded-control hover:bg-shell font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Fundamentos</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setNavTab(navTab === "components" ? null : "components")
                }
                className="px-3 py-1.5 rounded-control hover:bg-shell font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <span>66 Componentes</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              <a
                href="#fondos"
                className="px-3 py-1.5 rounded-control hover:bg-shell text-muted-foreground hover:text-foreground"
              >
                Fondos M3
              </a>
            </div>
            {navTab && (
              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl border border-border bg-shell/60">
                <div className="p-2 rounded-lg bg-background">
                  <div className="font-semibold">
                    {navTab === "foundations" ? "Escalas 50–950" : "Primitivas UI"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {navTab === "foundations"
                      ? "28 escalas listas en HSL y HEX."
                      : "Botones, modales, tablas y formularios."}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-background">
                  <div className="font-semibold">
                    {navTab === "foundations" ? "215+ Tipografías" : "Bloques IA Nuevos"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {navTab === "foundations"
                      ? "Google Fonts, Fontshare y Geist."
                      : "Trace, Questionnaire, Bubble y Code Block."}
                  </div>
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #43 PAGINATION */}
      {show("pagination") && (
        <ComponentDocCard
          index={43}
          id="pagination"
          name="Pagination"
          group="Navigation"
          description="Navegación numerada para listados extensos y tablas paginadas del lado del servidor."
          vibeRule="Botones cuadrados h-8 w-8 font-mono tabular-nums con estado actual claro."
          importSnippet="<Pagination><PaginationContent /></Pagination>"
        >
          <div className="flex items-center justify-center gap-1">
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Anterior
            </Button>
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`h-8 w-8 rounded-control font-mono text-xs cursor-pointer transition-colors ${
                  page === n
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "hover:bg-shell text-foreground"
                }`}
              >
                {n}
              </button>
            ))}
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPage((p) => Math.min(4, p + 1))}
            >
              Siguiente <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #44 POPOVER */}
      {show("popover") && (
        <ComponentDocCard
          index={44}
          id="popover"
          name="Popover"
          group="Overlays"
          description="Panel flotante no bloqueante anclado a un botón para mini-formularios, filtros o ajustes de dimensiones."
          vibeRule="Ideal para inspectores de 2–3 campos sin interrumpir con un modal de pantalla completa."
          importSnippet="<Popover><PopoverTrigger /><PopoverContent /></Popover>"
        >
          <div className="relative inline-block">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPopOpen((v) => !v)}
            >
              Ajustar dimensiones
            </Button>
            {popOpen && (
              <div className="mt-2 w-64 rounded-card border border-border bg-popover p-3.5 shadow-ds-elevated text-xs space-y-2.5 z-20 relative">
                <div className="font-semibold">Dimensiones de Lienzo</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Ancho</span>
                    <input
                      defaultValue="1440px"
                      className="w-full h-7 px-2 rounded border border-input bg-background font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Max Container</span>
                    <input
                      defaultValue="1152px"
                      className="w-full h-7 px-2 rounded border border-input bg-background font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #45 PROGRESS */}
      {show("progress") && (
        <ComponentDocCard
          index={45}
          id="progress"
          name="Progress"
          group="Feedback"
          description="Barra de avance lineal determinista para cargas de archivos, presupuestos o completitud de onboarding."
          vibeRule="Altura esbelta (h-2 rounded-full bg-stone) con relleno suave transition-all duration-300."
          importSnippet="<Progress value={68} />"
        >
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between font-mono text-[11px]">
              <span>Sincronizando tokens</span>
              <span>{progressVal}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-stone overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressVal}%` }}
              />
            </div>
            <div className="flex gap-1.5">
              {[25, 68, 100].map((v) => (
                <Button
                  key={v}
                  size="2xs"
                  variant="shell"
                  onClick={() => setProgressVal(v)}
                >
                  {v}%
                </Button>
              ))}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #46 QUESTIONNAIRE */}
      {show("questionnaire") && (
        <ComponentDocCard
          index={46}
          id="questionnaire"
          name="Questionnaire"
          group="AI & Chat"
          description="Flujo estructurado de clarificación (opción única/múltiple) que los agentes de Vibe Coding presentan antes de ejecutar un plan."
          vibeRule="Destaca la opción '(Recomendado)' arriba con indicador claro y permite confirmar en un clic."
          importSnippet="<Questionnaire question='...' options={[...]} />"
        >
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">
                ¿Qué set de íconos prefieres en este proyecto?
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">1 / 1</span>
            </div>
            <div className="space-y-1.5">
              {[
                { id: "phosphor", label: "(Recomendado) Phosphor Icons — 6 pesos editoriales" },
                { id: "tabler", label: "Tabler Icons — 5,900+ íconos técnicos SaaS" },
                { id: "lucide", label: "Lucide React — Estándar nativo de shadcn" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQChoice(opt.id)}
                  className={`w-full text-left px-3 py-2 rounded-control border transition-colors cursor-pointer flex items-center justify-between ${
                    qChoice === opt.id
                      ? "border-primary bg-primary-soft/60 font-medium"
                      : "border-border/70 hover:bg-shell"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`h-3.5 w-3.5 rounded-full border flex items-center justify-center ${
                      qChoice === opt.id ? "border-foreground" : "border-muted-foreground"
                    }`}
                  >
                    {qChoice === opt.id && (
                      <span className="h-2 w-2 rounded-full bg-foreground" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #47 RADIO GROUP */}
      {show("radio-group") && (
        <ComponentDocCard
          index={47}
          id="radio-group"
          name="Radio Group"
          group="Forms"
          description="Selección mutuamente excluyente cuando el usuario debe comparar todas las opciones visibles de un vistazo."
          vibeRule="Úsalo para 2–5 opciones; si son más de 6 opciones pasa a Select o Combobox."
          importSnippet="<RadioGroup defaultValue='studio'><RadioGroupItem /></RadioGroup>"
        >
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {[
              { id: "starter", title: "Personal", desc: "Exportación DESIGN.md ilimitada" },
              { id: "studio", title: "Estudio Creativo", desc: "Múltiples marcas y presets" },
            ].map((plan) => {
              const active = radioPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setRadioPlan(plan.id)}
                  className={`p-3 rounded-control border text-left cursor-pointer ${
                    active ? "border-foreground bg-shell" : "border-border hover:bg-shell/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{plan.title}</span>
                    <span className="h-3.5 w-3.5 rounded-full border border-foreground flex items-center justify-center">
                      {active && <span className="h-2 w-2 rounded-full bg-foreground" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{plan.desc}</p>
                </button>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #48 RESIZABLE */}
      {show("resizable") && (
        <ComponentDocCard
          index={48}
          id="resizable"
          name="Resizable"
          group="Layout"
          description="Paneles divididos con divisor interactivo para IDEs, vistas previas de diseño o clientes de correo."
          vibeRule="Muestra un pequeño handle GripVertical centrado en la barra divisoria de 1px."
          importSnippet="<ResizablePanelGroup direction='horizontal' />"
        >
          <div className="space-y-2">
            <div className="h-24 rounded-control border border-border overflow-hidden flex text-xs">
              <div
                style={{ width: `${splitPct}%` }}
                className="bg-shell/60 flex items-center justify-center font-mono text-[11px]"
              >
                Canvas ({splitPct}%)
              </div>
              <div className="w-3 bg-border/60 flex items-center justify-center cursor-col-resize">
                <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="flex-1 bg-background flex items-center justify-center font-mono text-[11px]">
                Inspector ({100 - splitPct}%)
              </div>
            </div>
            <input
              type="range"
              min={25}
              max={75}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Redimensionar paneles"
              className="w-full h-1 accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>
        </ComponentDocCard>
      )}

      {/* #49 SCROLL AREA */}
      {show("scroll-area") && (
        <ComponentDocCard
          index={49}
          id="scroll-area"
          name="Scroll Area"
          group="Layout"
          description="Área desplazable con el scrollbar minimalista de 5px de Folio4 y soporte horizontal sin barra visible (.no-scrollbar)."
          vibeRule="Usa barras finas de 5px redondeadas con track transparente para no ensuciar listas ni sidebars."
          importSnippet="<ScrollArea className='h-32' />"
        >
          <div className="h-24 overflow-y-auto rounded-control border border-border/70 bg-shell/40 p-3 space-y-1.5 text-xs">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex justify-between font-mono text-[11px]">
                <span>Token Step #{i + 1}</span>
                <span className="text-muted-foreground">5px thin scrollbar</span>
              </div>
            ))}
          </div>
        </ComponentDocCard>
      )}

      {/* #50 SELECT */}
      {show("select") && (
        <ComponentDocCard
          index={50}
          id="select"
          name="Select"
          group="Forms"
          description="Menú desplegable rico estilizado con tokens del sistema, checkmarks e ítems agrupados."
          vibeRule="Altura h-10 idéntica a Input y Button para formularios visualmente alineados."
          importSnippet="<Select><SelectTrigger /><SelectContent /></Select>"
        >
          <div className="relative max-w-xs text-xs">
            <button
              type="button"
              onClick={() => setSelectOpen((v) => !v)}
              className="w-full h-10 px-3.5 rounded-control border border-input bg-background flex items-center justify-between font-medium cursor-pointer"
            >
              <span>{selectValue}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {selectOpen && (
              <div className="mt-1.5 rounded-control border border-border bg-popover p-1 shadow-ds-elevated space-y-0.5 z-20 relative">
                {[
                  "America/Mexico_City (CST)",
                  "America/New_York (EST)",
                  "Europe/Madrid (CET)",
                  "Asia/Tokyo (JST)",
                ].map((tz) => (
                  <button
                    key={tz}
                    type="button"
                    onClick={() => {
                      setSelectValue(tz);
                      setSelectOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded hover:bg-shell cursor-pointer"
                  >
                    {tz}
                  </button>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}
    </>
  );
};
