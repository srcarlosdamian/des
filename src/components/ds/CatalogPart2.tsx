import React, { useState } from "react";
import {
  ArrowUpDown,
  Calendar as CalendarIcon,
  Check,
  ChevronsUpDown,
  Command as CommandIcon,
  Copy,
  Eye,
  FolderOpen,
  Inbox,
  Link2,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { ComponentDocCard, EditorialPill } from "./DSShared";

const FRAMEWORKS = [
  "Next.js App Router",
  "Vite + React 18",
  "Astro Islands",
  "Remix / React Router",
  "TanStack Start",
];

export const CatalogPart2: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);
  const { config, updateConfig } = useDesignSystem();

  // 18 Collapsible
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
  // 19 Combobox
  const [comboOpen, setComboOpen] = useState(false);
  const [comboSearch, setComboSearch] = useState("");
  const [comboVal, setComboVal] = useState(FRAMEWORKS[1]);
  // 20 Command
  const [cmdQuery, setCmdQuery] = useState("");
  // 21 Context Menu
  const [ctxPos, setCtxPos] = useState<{ x: number; y: number } | null>(null);
  // 22 Data Table
  const [sortAsc, setSortAsc] = useState(true);
  const [tableFilter, setTableFilter] = useState("");
  // 23 Date Picker
  const [pickedDate, setPickedDate] = useState("2026-12-05");
  // 24 Dialog (Modals complete doc)
  const [dialogVariant, setDialogVariant] = useState<null | "form" | "editorial">(null);
  // 26 Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  // 27 Dropdown Menu
  const [ddOpen, setDdOpen] = useState(false);
  // 30 Hover Card
  const [hoverOpen, setHoverOpen] = useState(false);
  // 33 Input OTP
  const [otp, setOtp] = useState(["4", "8", "2", "9", "", ""]);

  const tableRows = [
    { id: "BRD-01", client: "Acme Corp", status: "Activo", amount: 4200 },
    { id: "BRD-02", client: "Folio Studio", status: "Revisión", amount: 8950 },
    { id: "BRD-03", client: "Notem Labs", status: "Activo", amount: 2600 },
    { id: "BRD-04", client: "Asbtro Cloud", status: "Completado", amount: 12400 },
  ]
    .filter((r) => r.client.toLowerCase().includes(tableFilter.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount));

  return (
    <>
      {/* #18 COLLAPSIBLE */}
      {show("collapsible") && (
        <ComponentDocCard
          index={18}
          id="collapsible"
          name="Collapsible"
          group="Disclosure"
          description="Primitiva interactiva para mostrar u ocultar metadatos adicionales o variables secundarias sin cambiar de vista."
          vibeRule="Muestra siempre los 1–2 elementos clave visibles y esconde el resto bajo un botón compacto."
          importSnippet="<Collapsible open={open} onOpenChange={setOpen} />"
        >
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between px-3 py-2 rounded-control bg-shell">
              <span className="font-medium">@srcarlosdamian/des tiene 3 tokens ocultos</span>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => setCollapsibleOpen((v) => !v)}
                aria-label="Expandir"
              >
                <ChevronsUpDown className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="px-3 py-1.5 rounded-control border border-border font-mono text-[11px]">
              --primary: hsl(var(--primary))
            </div>
            {collapsibleOpen && (
              <div className="space-y-1.5">
                <div className="px-3 py-1.5 rounded-control border border-border font-mono text-[11px]">
                  --secondary: hsl(var(--secondary))
                </div>
                <div className="px-3 py-1.5 rounded-control border border-border font-mono text-[11px]">
                  --radius: var(--radius)
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #19 COMBOBOX */}
      {show("combobox") && (
        <ComponentDocCard
          index={19}
          id="combobox"
          name="Combobox"
          group="Forms"
          description="Selector desplegable con búsqueda instantánea autocompletable para listas de más de 8 opciones."
          vibeRule="Úsalo en lugar de <Select> cuando el usuario necesite filtrar entre decenas de ítems (proyectos, fuentes, países)."
          importSnippet="<Popover><Command /></Popover>"
        >
          <div className="relative max-w-xs">
            <button
              type="button"
              onClick={() => setComboOpen((o) => !o)}
              className="w-full h-10 px-3.5 rounded-control border border-input bg-background flex items-center justify-between text-xs font-medium cursor-pointer"
            >
              <span>{comboVal}</span>
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {comboOpen && (
              <div className="mt-1.5 rounded-control border border-border bg-popover text-popover-foreground shadow-ds-elevated p-1.5 space-y-1 z-20 relative">
                <input
                  type="text"
                  value={comboSearch}
                  onChange={(e) => setComboSearch(e.target.value)}
                  placeholder="Filtrar stack..."
                  className="w-full h-8 px-2.5 text-xs rounded bg-shell border-0 outline-none"
                />
                {FRAMEWORKS.filter((f) =>
                  f.toLowerCase().includes(comboSearch.toLowerCase())
                ).map((fw) => (
                  <button
                    key={fw}
                    type="button"
                    onClick={() => {
                      setComboVal(fw);
                      setComboOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded text-xs flex items-center justify-between hover:bg-shell cursor-pointer"
                  >
                    <span>{fw}</span>
                    {comboVal === fw && <Check className="h-3.5 w-3.5 text-primary-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #20 COMMAND */}
      {show("command") && (
        <ComponentDocCard
          index={20}
          id="command"
          name="Command"
          group="Overlays"
          description="Paleta de comandos rápida (⌘K) para ejecutar acciones globales, saltar entre rutas o buscar tokens con teclado."
          vibeRule="Incluye siempre atajos Kbd alineados a la derecha y categorías en texto monoespaciado de 10px."
          importSnippet="<Command><CommandInput /><CommandList /></Command>"
        >
          <div className="rounded-card border border-border bg-popover overflow-hidden text-xs">
            <div className="flex items-center gap-2 px-3 h-9 border-b border-border/70">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Escribe un comando o busca..."
                className="w-full bg-transparent outline-none text-xs"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-shell text-muted-foreground">
                ⌘K
              </kbd>
            </div>
            <div className="p-1.5 space-y-0.5">
              {[
                { label: "Exportar DESIGN.md para IA", shortcut: "⌘E", icon: Sparkles },
                { label: "Alternar modo Claro / Oscuro", shortcut: "⌘D", icon: Settings },
                { label: "Buscar en 215+ tipografías", shortcut: "⌘F", icon: CommandIcon },
              ]
                .filter((i) => i.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => toast.info(`Comando ejecutado: ${item.label}`)}
                      className="w-full px-2.5 py-1.5 rounded-md hover:bg-shell flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{item.label}</span>
                      </span>
                      <kbd className="font-mono text-[10px] text-muted-foreground">
                        {item.shortcut}
                      </kbd>
                    </button>
                  );
                })}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #21 CONTEXT MENU */}
      {show("context-menu") && (
        <ComponentDocCard
          index={21}
          id="context-menu"
          name="Context Menu"
          group="Overlays"
          description="Menú emergente activado con clic derecho (o pulsación larga) sobre lienzos, tarjetas o filas."
          vibeRule="Haz clic derecho en el área punteada inferior para probar el menú contextual en vivo."
          importSnippet="<ContextMenu><ContextMenuTrigger /></ContextMenu>"
        >
          <div
            onContextMenu={(e) => {
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              setCtxPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }}
            onClick={() => setCtxPos(null)}
            className="relative h-24 rounded-control border border-dashed border-border bg-shell/50 flex items-center justify-center text-xs text-muted-foreground select-none cursor-context-menu"
          >
            Haz clic derecho aquí (o clic normal para cerrar)
            {ctxPos && (
              <div
                style={{ left: Math.min(ctxPos.x, 160), top: Math.min(ctxPos.y, 20) }}
                className="absolute z-30 w-44 rounded-lg border border-border bg-popover p-1 shadow-ds-elevated text-xs text-foreground"
              >
                <button
                  type="button"
                  onClick={() => toast.success("Token copiado")}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-shell flex items-center justify-between cursor-pointer"
                >
                  <span>Copiar clases CSS</span>
                  <span className="font-mono text-[10px] text-muted-foreground">⌘C</span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.info("Elemento duplicado")}
                  className="w-full px-2.5 py-1.5 rounded hover:bg-shell flex items-center justify-between cursor-pointer"
                >
                  <span>Duplicar nodo</span>
                  <span className="font-mono text-[10px] text-muted-foreground">⌘D</span>
                </button>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #22 DATA TABLE */}
      {show("data-table") && (
        <ComponentDocCard
          index={22}
          id="data-table"
          name="Data Table"
          group="Data Display"
          fullWidth
          description="Tabla enriquecida con filtrado instantáneo, ordenamiento por columnas, badges de estado y montos tabulares."
          vibeRule="Alinea siempre montos y métricas a la derecha con font-mono tabular-nums y usa altura compacta py-2.5."
          importSnippet="<DataTable columns={columns} data={data} />"
        >
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="search"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                placeholder="Filtrar cliente..."
                className="h-8 px-3 rounded-control border border-input bg-background text-xs w-52"
              />
              <Button
                size="xs"
                variant="filter"
                onClick={() => setSortAsc((s) => !s)}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                Ordenar monto ({sortAsc ? "Asc" : "Desc"})
              </Button>
            </div>
            <div className="rounded-control border border-border overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-shell/70 text-[11px] text-muted-foreground">
                    <th className="py-2 px-3 font-medium">Código</th>
                    <th className="py-2 px-3 font-medium">Cliente</th>
                    <th className="py-2 px-3 font-medium">Estado</th>
                    <th className="py-2 px-3 font-medium text-right">Presupuesto</th>
                    <th className="py-2 px-3 w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {tableRows.map((row) => (
                    <tr key={row.id} className="hover:bg-shell/40 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">
                        {row.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {row.client}
                      </td>
                      <td className="py-2.5 px-3">
                        <EditorialPill
                          variant={row.status === "Activo" ? "secondary" : "shell"}
                        >
                          {row.status}
                        </EditorialPill>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium">
                        ${row.amount.toLocaleString("en-US")}.00
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground inline" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #23 DATE PICKER */}
      {show("date-picker") && (
        <ComponentDocCard
          index={23}
          id="date-picker"
          name="Date Picker"
          group="Date & Time"
          description="Control combinando un botón disparador formateado y selección rápida de fecha."
          vibeRule="Usa icono Calendar discreto a la izquierda y formato legible (ej. 05 dic 2026)."
          importSnippet="<DatePicker date={date} onSelect={setDate} />"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 h-10 px-3.5 rounded-control border border-input bg-background text-xs">
              <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="date"
                value={pickedDate}
                onChange={(e) => setPickedDate(e.target.value)}
                className="bg-transparent outline-none font-mono text-xs text-foreground cursor-pointer"
              />
            </div>
            <EditorialPill variant="primary">Entrega: {pickedDate}</EditorialPill>
          </div>
        </ComponentDocCard>
      )}

      {/* #24 DIALOG (MODALS COMPLETE DOCUMENTATION) */}
      {show("dialog") && (
        <ComponentDocCard
          index={24}
          id="dialog"
          name="Dialog (Modales Documentados)"
          group="Modals"
          description="Sistema estándar de ventanas modales para creación de entidades, edición rápida y vistas de detalle sin perder el contexto."
          vibeRule="Fondo bg-popover (#FFF en claro), radio --radius-card, padding p-6, backdrop bg-black/45 backdrop-blur-[2px] y cierre con ESC o botón X."
          importSnippet="<Dialog><DialogContent className='sm:max-w-md' /></Dialog>"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="sm" onClick={() => setDialogVariant("form")}>
              Abrir Modal de Formulario
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialogVariant("editorial")}
            >
              Abrir Modal Estilo Folio4 (Chips)
            </Button>
          </div>

          {dialogVariant && (
            <div
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
              onClick={() => setDialogVariant(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-card bg-popover text-popover-foreground border border-border p-6 shadow-ds-modal space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="ds-heading text-lg font-medium">
                      {dialogVariant === "form"
                        ? "Editar Perfil del Sistema"
                        : "Nueva Tarea · Patrón Folio4"}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {dialogVariant === "form"
                        ? "Modal estándar de shadcn con campos alineados y footer de acciones."
                        : "Modal minimalista sin bordes internos pesados y chips rápidos."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDialogVariant(null)}
                    className="h-7 w-7 rounded-md hover:bg-shell flex items-center justify-center text-muted-foreground cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {dialogVariant === "form" ? (
                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-medium">Nombre del proyecto</label>
                      <input
                        defaultValue={config.systemName}
                        className="w-full h-9 px-3 rounded-control border border-input bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-medium">Repositorio GitHub</label>
                      <input
                        defaultValue="https://github.com/srcarlosdamian/des"
                        className="w-full h-9 px-3 rounded-control border border-input bg-background font-mono text-[11px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <input
                      placeholder="¿Qué vamos a diseñar hoy?"
                      className="w-full text-base font-medium bg-transparent border-0 outline-none placeholder:text-muted-foreground"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <EditorialPill variant="primary">Alta Prioridad</EditorialPill>
                      <EditorialPill variant="secondary">Hoy · 18:00</EditorialPill>
                      <EditorialPill variant="shell">Folio4 · Des</EditorialPill>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialogVariant(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDialogVariant(null);
                      toast.success("Guardado desde el modal");
                    }}
                  >
                    Guardar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #25 DIRECTION */}
      {show("direction") && (
        <ComponentDocCard
          index={25}
          id="direction"
          name="Direction"
          group="Foundations"
          description="Proveedor global de direccionalidad de escritura (LTR izquierda-a-derecha y RTL derecha-a-izquierda) para internacionalización."
          vibeRule="Usa propiedades lógicas de Tailwind (ps-3, pe-3, text-start) para soportar RTL automáticamente."
          importSnippet="<DirectionProvider dir='ltr | rtl' />"
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <div
              dir={config.direction}
              className="flex-1 p-2.5 rounded-control bg-shell flex items-center gap-2"
            >
              <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-mono text-[10px]">
                1
              </span>
              <span>Dirección activa: <strong>{config.direction.toUpperCase()}</strong></span>
            </div>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                updateConfig({
                  direction: config.direction === "ltr" ? "rtl" : "ltr",
                })
              }
            >
              Alternar LTR / RTL
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #26 DRAWER */}
      {show("drawer") && (
        <ComponentDocCard
          index={26}
          id="drawer"
          name="Drawer"
          group="Modals"
          description="Hoja inferior deslizable con indicador táctil superior ('grabber bar'), ideal para acciones rápidas en móvil."
          vibeRule="En pantallas móviles reemplaza Dialogs complejos por un Drawer anclado abajo con padding cómodo."
          importSnippet="<Drawer><DrawerContent /></Drawer>"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Bandeja inferior deslizable con handle
            </span>
            <Button size="sm" variant="secondary" onClick={() => setDrawerOpen(true)}>
              Abrir Bottom Drawer
            </Button>
          </div>

          {drawerOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
              onClick={() => setDrawerOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-t-2xl bg-popover border-t border-x border-border p-6 space-y-4 shadow-ds-modal"
              >
                <div className="w-10 h-1.5 rounded-full bg-stone mx-auto" />
                <div className="text-center space-y-1">
                  <h4 className="ds-heading text-lg font-medium">
                    Ajuste Rápido de Meta Diaria
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Componente Drawer optimizado para interacción con pulgar en móvil.
                  </p>
                </div>
                <div className="flex justify-center gap-2">
                  <Button variant="stone" size="sm" onClick={() => setDrawerOpen(false)}>
                    Cerrar
                  </Button>
                  <Button size="sm" onClick={() => setDrawerOpen(false)}>
                    Aplicar meta
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #27 DROPDOWN MENU */}
      {show("dropdown-menu") && (
        <ComponentDocCard
          index={27}
          id="dropdown-menu"
          name="Dropdown Menu"
          group="Overlays"
          description="Menú flotante de acciones contextuales, subgrupos y atajos disparado por un botón."
          vibeRule="Usa padding interno compacto p-1.5, ítems rounded-md y separadores hairline sutiles."
          importSnippet="<DropdownMenu><DropdownMenuContent /></DropdownMenu>"
        >
          <div className="relative inline-block">
            <Button
              size="sm"
              variant="filter"
              onClick={() => setDdOpen((o) => !o)}
            >
              <span>Acciones del archivo</span>
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
            {ddOpen && (
              <div className="mt-1.5 w-48 rounded-xl border border-border bg-popover p-1.5 shadow-ds-elevated text-xs space-y-0.5 z-20 relative">
                <button
                  type="button"
                  onClick={() => {
                    setDdOpen(false);
                    toast.success("Enlace copiado");
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-shell flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Duplicar preset</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDdOpen(false);
                    toast.info("Vista previa abierta");
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-shell flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Auditar contraste</span>
                </button>
                <div className="my-1 border-t border-border/60" />
                <button
                  type="button"
                  onClick={() => setDdOpen(false)}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-red-500/10 text-red-600 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Archivar</span>
                </button>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #28 EMPTY */}
      {show("empty") && (
        <ComponentDocCard
          index={28}
          id="empty"
          name="Empty"
          group="Feedback"
          description="Estado vacío constructivo cuando una lista, búsqueda o bandeja aún no contiene registros."
          vibeRule="Nunca muestres solo 'Sin datos': ofrece un ícono en contenedor stone de 36px, explicación breve y CTA primario."
          importSnippet="<Empty title='Sin tareas' action={<Button />} />"
        >
          <div className="py-3 text-center space-y-2.5">
            <div className="h-9 w-9 rounded-control bg-shell mx-auto flex items-center justify-center text-muted-foreground">
              <Inbox className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-semibold text-foreground">
                No hay componentes archivados
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Crea tu primer bloque reutilizable o importa desde DESIGN.md.
              </p>
            </div>
            <Button size="xs" onClick={() => toast.success("Flujo de creación iniciado")}>
              <Plus className="h-3.5 w-3.5" /> Crear elemento
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #29 FIELD */}
      {show("field") && (
        <ComponentDocCard
          index={29}
          id="field"
          name="Field"
          group="Forms"
          description="Composición semántica que vincula Label, Input/Control, texto de ayuda (FieldDescription) y validación de error."
          vibeRule="Mantén espacio vertical consistente (space-y-1.5) y mensajes de error en 11px debajo del input."
          importSnippet="<Field><FieldLabel /><Input /><FieldDescription /></Field>"
        >
          <div className="space-y-1.5 text-xs max-w-sm">
            <label htmlFor="demo-field" className="font-medium text-foreground block">
              Slug del sistema <span className="text-red-500">*</span>
            </label>
            <input
              id="demo-field"
              defaultValue="des-vibe-system"
              className="w-full h-10 px-3.5 rounded-control border border-input bg-background font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-[11px] text-muted-foreground">
              Se usará como identificador en el encabezado YAML de <code className="font-mono">DESIGN.md</code>.
            </p>
          </div>
        </ComponentDocCard>
      )}

      {/* #30 HOVER CARD */}
      {show("hover-card") && (
        <ComponentDocCard
          index={30}
          id="hover-card"
          name="Hover Card"
          group="Overlays"
          description="Tarjeta de previsualización rica al pasar el cursor sobre menciones de usuarios, repositorios o enlaces."
          vibeRule="Pasa el cursor sobre el handle inferior para ver la previsualización contextual."
          importSnippet="<HoverCard><HoverCardTrigger /></HoverCard>"
        >
          <div
            className="relative inline-block"
            onMouseEnter={() => setHoverOpen(true)}
            onMouseLeave={() => setHoverOpen(false)}
          >
            <button
              type="button"
              onClick={() => setHoverOpen((v) => !v)}
              className="text-xs font-semibold underline underline-offset-4 cursor-pointer"
            >
              @srcarlosdamian/des
            </button>
            {hoverOpen && (
              <div className="mt-2 w-64 rounded-card border border-border bg-popover p-3.5 shadow-ds-elevated text-xs space-y-1.5 z-20 relative">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-mono font-bold text-[10px]">
                    Des
                  </div>
                  <div>
                    <div className="font-semibold">Des Design System</div>
                    <div className="text-[10px] text-muted-foreground">Actualizado dic 2026</div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  66 componentes listos para Vibe Coding con soporte nativo de DESIGN.md.
                </p>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #31 INPUT */}
      {show("input") && (
        <ComponentDocCard
          index={31}
          id="input"
          name="Input"
          group="Forms"
          description="Campo de entrada de texto de una línea con altura h-10, radio sincronizado y anillo de foco limpio."
          vibeRule="Misma altura exacta (h-10 / 40px) que el botón default para alineación horizontal perfecta."
          importSnippet="<Input type='email' placeholder='tu@dominio.com' />"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              placeholder="carlos@estudio.design"
              className="flex-1 h-10 px-3.5 rounded-control border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button>Suscribir</Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #32 INPUT GROUP */}
      {show("input-group") && (
        <ComponentDocCard
          index={32}
          id="input-group"
          name="Input Group"
          group="Forms"
          description="Inputs compuestos con prefijos fijos (https://, $), íconos integrados y botones de envío adheridos."
          vibeRule="Une visualmente el addon y el input dentro de un solo borde focus-within:ring-2."
          importSnippet="<InputGroup><InputGroupAddon /><Input /></InputGroup>"
        >
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center h-10 rounded-control border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring">
              <span className="px-3 h-full flex items-center bg-shell border-r border-border font-mono text-[11px] text-muted-foreground">
                https://
              </span>
              <input
                defaultValue="github.com/srcarlosdamian/des"
                className="flex-1 px-3 bg-transparent outline-none text-xs"
              />
              <button
                type="button"
                onClick={() => toast.success("URL verificada")}
                className="px-2.5 h-full hover:bg-shell text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Copiar enlace"
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #33 INPUT OTP */}
      {show("input-otp") && (
        <ComponentDocCard
          index={33}
          id="input-otp"
          name="Input OTP"
          group="Forms"
          description=" Celdas individuales monoespaciadas para códigos de verificación de un solo uso (2FA / Magic Code)."
          vibeRule="Usa font-mono tabular-nums en celdas h-10 w-9 con separador visual a la mitad (3 - 3)."
          importSnippet="<InputOTP maxLength={6}><InputOTPGroup /></InputOTP>"
        >
          <div className="flex items-center justify-center gap-1.5">
            {otp.map((digit, i) => (
              <React.Fragment key={i}>
                {i === 3 && <span className="text-muted-foreground font-mono px-0.5">—</span>}
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                    setOtp((prev) => prev.map((d, idx) => (idx === i ? val : d)));
                  }}
                  aria-label={`Dígito ${i + 1}`}
                  className="h-10 w-9 text-center font-mono text-sm font-semibold rounded-control border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </React.Fragment>
            ))}
          </div>
        </ComponentDocCard>
      )}

      {/* #34 ITEM */}
      {show("item") && (
        <ComponentDocCard
          index={34}
          id="item"
          name="Item"
          group="Lists"
          description="Fila estructurada universal (ícono/avatar + título + descripción + acción derecha) al estilo de las listas de Folio4."
          vibeRule="Usa bloques de ícono de 32×32px (bg-shell rounded-control) en lugar de envolver cada ítem en bordes pesados."
          importSnippet="<Item><ItemMedia /><ItemContent /><ItemActions /></Item>"
        >
          <div className="divide-y divide-border/60 text-xs">
            {[
              { title: "Exportador DESIGN.md", sub: "Esquema v2 compatible con agentes", badge: "Listo" },
              { title: "Motor Tipográfico", sub: "Google Fonts + Fontshare ITF + CDN", badge: "215+" },
            ].map((it) => (
              <div key={it.title} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-control bg-shell flex items-center justify-center shrink-0">
                    <FolderOpen className="h-3.5 w-3.5 text-foreground" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">{it.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{it.sub}</div>
                  </div>
                </div>
                <EditorialPill variant="secondary">{it.badge}</EditorialPill>
              </div>
            ))}
          </div>
        </ComponentDocCard>
      )}
    </>
  );
};
