import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { TableShowcase } from "./TableShowcase";

export const CatalogPart4: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  const [sepVariant, setSepVariant] = useState<"all" | "basic" | "vertical" | "menu" | "list">("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSide, setSheetSide] = useState<"right" | "left" | "top" | "bottom">("right");
  const [sidebarActive, setSidebarActive] = useState<string>("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarVariant, setSidebarVariant] = useState<"sidebar" | "floating" | "inset">("inset");
  const [sidebarSide, setSidebarSide] = useState<"left" | "right">("left");
  const [sidebarSubOpen, setSidebarSubOpen] = useState(true);
  const [skeletonVariant, setSkeletonVariant] = useState<"all" | "avatar" | "card" | "table">("all");
  const [sliderVal, setSliderVal] = useState(64);
  const [sliderRange, setSliderRange] = useState<[number, number]>([20, 75]);
  const [sliderMode, setSliderMode] = useState<"continuous" | "centered" | "range">("continuous");
  const [sliderStep, setSliderStep] = useState<1 | 10>(1);
  const [sliderShowVal, setSliderShowVal] = useState(true);
  const [sliderDragging, setSliderDragging] = useState<"single" | "min" | "max" | null>(null);
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const [spinnerSize, setSpinnerSize] = useState<"sm" | "md" | "lg">("md");
  const [spinnerBusy, setSpinnerBusy] = useState(true);
  const [switchStates, setSwitchStates] = useState({ zeroShadow: true, autoDark: false });
  const [switchSize, setSwitchSize] = useState<"default" | "sm">("default");
  const [switchVariant, setSwitchVariant] = useState<"list" | "card">("list");
  const [tabVal, setTabVal] = useState<"preview" | "tokens" | "usage">("preview");
  const [tabsVariant, setTabsVariant] = useState<"pill" | "line">("pill");
  const [tabsOrient, setTabsOrient] = useState<"horizontal" | "vertical">("horizontal");
  const [textareaLabel, setTextareaLabel] = useState(true);
  const [textareaHelper, setTextareaHelper] = useState(true);
  const [textareaBtn, setTextareaBtn] = useState(true);
  const [textareaText, setTextareaText] = useState(
    "Build a clean project overview screen using flat bg-muted cards and compact primary actions."
  );
  const [bookmarkOn, setBookmarkOn] = useState(true);
  const [boldOn, setBoldOn] = useState(false);
  const [toggleMode, setToggleMode] = useState<"all" | "single" | "group-single" | "group-multiple">("all");
  const [toggleVariant, setToggleVariant] = useState<"default" | "outline">("outline");
  const [toggleSize, setToggleSize] = useState<"sm" | "default" | "lg">("default");
  const [alignVal, setAlignVal] = useState<"left" | "center" | "right">("left");
  const [tgMulti, setTgMulti] = useState<string[]>(["bold"]);
  const [tipVisible, setTipVisible] = useState(false);
  const [tipSide, setTipSide] = useState<"top" | "right" | "bottom" | "left">("top");
  const [tipShortcut, setTipShortcut] = useState(true);
  const [tipDisabled, setTipDisabled] = useState(false);
  const [traceExpanded, setTraceExpanded] = useState(true);
  const [traceVariant, setTraceVariant] = useState<"collapsible" | "basic" | "status">("collapsible");
  const [sliderDisabled, setSliderDisabled] = useState(false);
  const [switchDisabled, setSwitchDisabled] = useState(false);
  const [tabsWithIcons, setTabsWithIcons] = useState(true);
  const [tabsDisabled, setTabsDisabled] = useState(false);
  const [textareaStatus, setTextareaStatus] = useState<"default" | "focus" | "invalid" | "disabled">("default");
  const [toggleDisabled, setToggleDisabled] = useState(false);

  return (
    <>
      {/* #51 SEPARATOR */}
      {show("separator") && (
        <ComponentDocCard
          id="separator"
          name="Separator"
          toolbar={
            <PlaygroundSelect
              label="Example"
              value={sepVariant}
              options={[
                { value: "all", label: "All" },
                { value: "basic", label: "Horizontal & Vertical" },
                { value: "vertical", label: "Vertical" },
                { value: "menu", label: "Menu" },
                { value: "list", label: "List" },
              ]}
              onChange={(v) => setSepVariant(v as typeof sepVariant)}
            />
          }
        >
          <div className="space-y-6 text-xs w-full max-w-sm">
            {(sepVariant === "all" || sepVariant === "basic") && (
              <div className="space-y-3">
                <div>
                  <div className="font-semibold text-foreground">Des System Primitives</div>
                  <div className="text-muted-foreground">Clean token architecture for AI workflows.</div>
                </div>
                <div role="separator" aria-orientation="horizontal" className="h-px w-full bg-border" />
                <div className="flex items-center gap-3 h-4 text-[11px] font-mono text-muted-foreground">
                  <span>Tokens</span>
                  <span role="separator" aria-orientation="vertical" className="h-full w-px bg-border" />
                  <span>Components</span>
                  <span role="separator" aria-orientation="vertical" className="h-full w-px bg-border" />
                  <span>DESIGN.md</span>
                </div>
              </div>
            )}

            {sepVariant === "vertical" && (
              <div className="flex items-center justify-center gap-4 h-5 text-xs text-foreground">
                <span>Blog</span>
                <span role="separator" aria-orientation="vertical" className="h-full w-px bg-border" />
                <span>Docs</span>
                <span role="separator" aria-orientation="vertical" className="h-full w-px bg-border" />
                <span>Source</span>
              </div>
            )}

            {(sepVariant === "all" || sepVariant === "menu") && (
              <div className="space-y-1">
                {sepVariant === "all" && (
                  <div className="text-[11px] font-medium text-muted-foreground pb-1">
                    Menu Sections
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">Settings</span>
                    <span className="text-[11px] text-muted-foreground">Manage preferences</span>
                  </div>
                  <span role="separator" aria-orientation="vertical" className="h-8 w-px bg-border" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">Account</span>
                    <span className="text-[11px] text-muted-foreground">Profile &amp; security</span>
                  </div>
                  <span role="separator" aria-orientation="vertical" className="h-8 w-px bg-border" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">Help</span>
                    <span className="text-[11px] text-muted-foreground">Docs &amp; support</span>
                  </div>
                </div>
              </div>
            )}

            {(sepVariant === "all" || sepVariant === "list") && (
              <div className="space-y-2">
                {sepVariant === "all" && (
                  <div className="text-[11px] font-medium text-muted-foreground">List Rows</div>
                )}
                {[
                  { label: "Item 1", value: "Value 1" },
                  { label: "Item 2", value: "Value 2" },
                  { label: "Item 3", value: "Value 3" },
                ].map((row, idx, arr) => (
                  <React.Fragment key={row.label}>
                    <div className="flex items-center justify-between py-0.5">
                      <span className="font-medium text-foreground">{row.label}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">{row.value}</span>
                    </div>
                    {idx < arr.length - 1 && (
                      <div role="separator" aria-orientation="horizontal" className="h-px w-full bg-border" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #52 SHEET */}
      {show("sheet") && (
        <ComponentDocCard
          id="sheet"
          name="Sheet"
          toolbar={
            <PlaygroundSelect
              label="Side"
              value={sheetSide}
              options={[
                { value: "right", label: "Right" },
                { value: "left", label: "Left" },
                { value: "top", label: "Top" },
                { value: "bottom", label: "Bottom" },
              ]}
              onChange={(v) => setSheetSide(v as typeof sheetSide)}
            />
          }
        >
          <Button size="sm" variant="outline" onClick={() => setSheetOpen(true)}>
            <LiveIcon name="panel-right" size={16} /> Open Sheet ({sheetSide})
          </Button>

          {sheetOpen &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Edit profile"
                tabIndex={-1}
                ref={(el) => el?.focus()}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSheetOpen(false);
                }}
                className={cn(
                  "fixed inset-0 z-[70] bg-black/40 ds-overlay flex",
                  sheetSide === "right" && "justify-end",
                  sheetSide === "left" && "justify-start",
                  sheetSide === "top" && "items-start",
                  sheetSide === "bottom" && "items-end"
                )}
                onClick={() => setSheetOpen(false)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    "bg-popover text-popover-foreground border-border p-6 flex flex-col justify-between shadow-modal gap-6",
                    (sheetSide === "right" || sheetSide === "left") && "w-full max-w-sm h-full",
                    sheetSide === "right" && "border-l",
                    sheetSide === "left" && "border-r",
                    (sheetSide === "top" || sheetSide === "bottom") && "w-full max-h-[70vh]",
                    sheetSide === "top" && "border-b",
                    sheetSide === "bottom" && "border-t"
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-border">
                      <div>
                        <h4 className="ds-heading text-lg font-medium">Edit profile</h4>
                        <p className="text-[11px] text-muted-foreground">
                          Make changes to your workspace profile here.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSheetOpen(false)}
                        aria-label="Close"
                        className="h-7 w-7 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                      >
                        <LiveIcon name="x" size={16} />
                      </button>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label htmlFor="sheet-name" className="font-medium block">
                          Name
                        </label>
                        <input
                          id="sheet-name"
                          defaultValue="Carlos Damian"
                          style={{
                            borderWidth: "var(--control-border-width)",
                            backgroundColor: "var(--input-bg)",
                          }}
                          className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-xs focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="sheet-handle" className="font-medium block">
                          Username
                        </label>
                        <input
                          id="sheet-handle"
                          defaultValue="@descarlosdamian"
                          style={{
                            borderWidth: "var(--control-border-width)",
                            backgroundColor: "var(--input-bg)",
                          }}
                          className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 font-mono text-xs focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSheetOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSheetOpen(false);
                        toast.success("Profile saved");
                      }}
                    >
                      Save changes
                    </Button>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </ComponentDocCard>
      )}

      {/* #53 SIDEBAR */}
      {show("sidebar") && (
        <ComponentDocCard
          id="sidebar"
          name="Sidebar"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={sidebarVariant}
                options={[
                  { value: "inset", label: "Inset" },
                  { value: "sidebar", label: "Sidebar" },
                  { value: "floating", label: "Floating" },
                ]}
                onChange={(v) => setSidebarVariant(v as typeof sidebarVariant)}
              />
              <PlaygroundSelect
                label="Side"
                value={sidebarSide}
                options={[
                  { value: "left", label: "Left" },
                  { value: "right", label: "Right" },
                ]}
                onChange={(v) => setSidebarSide(v as typeof sidebarSide)}
              />
              <PlaygroundCheck
                label="Collapsed"
                checked={sidebarCollapsed}
                onChange={setSidebarCollapsed}
                className="ml-auto"
              />
            </>
          }
        >
          <div
            style={{ borderWidth: "var(--border-width)" }}
            className={cn(
              "w-full max-w-xl h-80 rounded-card border-solid border-foreground/15 overflow-hidden flex text-xs",
              sidebarVariant === "inset" ? "bg-sidebar p-2 gap-2" : "bg-background",
              sidebarVariant === "floating" && "p-2 gap-2 bg-muted/30",
              sidebarSide === "right" && "flex-row-reverse"
            )}
          >
            {/* Sidebar */}
            <aside
              style={
                sidebarVariant === "floating"
                  ? { borderWidth: "var(--border-width)" }
                  : undefined
              }
              className={cn(
                "bg-sidebar flex flex-col justify-between transition-all duration-200 shrink-0",
                sidebarCollapsed ? "w-12" : "w-52",
                sidebarVariant === "sidebar" &&
                  (sidebarSide === "left" ? "border-r border-border/70" : "border-l border-border/70"),
                sidebarVariant === "floating" &&
                  "rounded-box border-solid border-foreground/15 shadow-raised"
              )}
            >
              {/* SidebarHeader */}
              <div className="p-2 border-b border-border/50">
                <button
                  type="button"
                  onClick={() => toast.info("Switch workspace")}
                  className={cn(
                    "w-full flex items-center gap-2 p-1.5 rounded-control hover:bg-muted/70 cursor-pointer transition-colors",
                    sidebarCollapsed && "justify-center px-0"
                  )}
                >
                  <span className="h-6 w-6 rounded-control bg-primary text-primary-foreground font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                    D
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <div className="text-left min-w-0 flex-1">
                        <div className="font-semibold text-foreground leading-tight truncate">
                          Des Studio
                        </div>
                        <div className="text-[10px] text-muted-foreground leading-tight">
                          Enterprise
                        </div>
                      </div>
                      <LiveIcon name="chevrons-up-down" size={12} className="text-muted-foreground shrink-0" />
                    </>
                  )}
                </button>
              </div>

              {/* SidebarContent */}
              <div className="flex-1 overflow-y-auto p-2 space-y-3">
                {/* Group 1: Application */}
                <div className="space-y-0.5">
                  {!sidebarCollapsed && (
                    <div className="px-2 pb-1 text-[10px] font-medium text-muted-foreground">
                      Application
                    </div>
                  )}
                  {(
                    [
                      { id: "home", icon: "home", label: "Home" },
                      { id: "inbox", icon: "mail", label: "Inbox", badge: "12" },
                      { id: "calendar", icon: "calendar", label: "Calendar" },
                      { id: "search", icon: "search", label: "Search" },
                    ] as const
                  ).map((item) => {
                    const active = sidebarActive === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={item.label}
                        onClick={() => setSidebarActive(item.id)}
                        className={cn(
                          "w-full flex items-center gap-2 px-2 py-1.5 rounded-control cursor-pointer transition-colors",
                          sidebarCollapsed && "justify-center px-0",
                          active
                            ? "bg-accent text-accent-foreground font-medium"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                      >
                        <LiveIcon name={item.icon} size={14} className="shrink-0" />
                        {!sidebarCollapsed && (
                          <>
                            <span className="truncate flex-1 text-left">{item.label}</span>
                            {"badge" in item && item.badge && (
                              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Group 2: Submenu */}
                {!sidebarCollapsed && (
                  <div className="space-y-0.5">
                    <div className="px-2 pb-1 text-[10px] font-medium text-muted-foreground">
                      Projects
                    </div>
                    <button
                      type="button"
                      onClick={() => setSidebarSubOpen((o) => !o)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-control text-muted-foreground hover:bg-muted/60 hover:text-foreground cursor-pointer transition-colors"
                    >
                      <LiveIcon name="layers" size={14} className="shrink-0" />
                      <span className="flex-1 text-left truncate">Design Tokens</span>
                      <LiveIcon
                        name="chevron-down"
                        size={12}
                        className={cn("transition-transform", sidebarSubOpen && "rotate-180")}
                      />
                    </button>
                    {sidebarSubOpen && (
                      <div className="ml-4 pl-2.5 border-l border-border/70 space-y-0.5">
                        {["Colors", "Typography"].map((sub) => {
                          const id = `sub-${sub.toLowerCase()}`;
                          const active = sidebarActive === id;
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => setSidebarActive(id)}
                              className={cn(
                                "w-full text-left px-2 py-1 rounded-control text-[11px] cursor-pointer transition-colors",
                                active
                                  ? "bg-accent text-accent-foreground font-medium"
                                  : "text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SidebarFooter */}
              <div className="p-2 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => toast.info("Account settings")}
                  className={cn(
                    "w-full flex items-center gap-2 p-1.5 rounded-control hover:bg-muted/70 cursor-pointer transition-colors",
                    sidebarCollapsed && "justify-center px-0"
                  )}
                >
                  <span className="h-6 w-6 rounded-full bg-muted text-foreground font-mono text-[10px] font-semibold flex items-center justify-center shrink-0">
                    CD
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <div className="text-left min-w-0 flex-1">
                        <div className="font-medium text-foreground leading-tight truncate">
                          Carlos Damian
                        </div>
                        <div className="text-[10px] text-muted-foreground leading-tight truncate">
                          carlosdamian.com
                        </div>
                      </div>
                      <LiveIcon name="chevrons-up-down" size={12} className="text-muted-foreground shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </aside>

            {/* SidebarInset (Main App Canvas) */}
            <div
              style={
                sidebarVariant === "inset"
                  ? { borderWidth: "var(--border-width)" }
                  : undefined
              }
              className={cn(
                "flex-1 min-w-0 flex flex-col bg-background",
                sidebarVariant === "inset" && "rounded-box border-solid border-foreground/10 shadow-card"
              )}
            >
              <header className="h-10 px-3 border-b border-border/60 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Toggle sidebar"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="h-7 w-7 rounded-control hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                >
                  <LiveIcon name="panel-right" size={14} />
                </button>
                <span className="h-3.5 w-px bg-border" />
                <span className="font-medium text-foreground capitalize">
                  {sidebarActive.replace(/^sub-/, "")}
                </span>
              </header>
              <div className="flex-1 p-3 grid grid-cols-2 gap-2">
                <div className="rounded-control bg-muted/50 p-2.5 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground">TOKENS</span>
                  <span className="text-sm font-semibold tabular-nums">124</span>
                </div>
                <div className="rounded-control bg-muted/50 p-2.5 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground">COMPONENTS</span>
                  <span className="text-sm font-semibold tabular-nums">65</span>
                </div>
                <div className="col-span-2 rounded-control bg-muted/35 p-2.5 text-[11px] text-muted-foreground">
                  Click the trigger icon or items to test <code className="font-mono">SidebarProvider</code> collapse &amp; inset layout.
                </div>
              </div>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #54 SKELETON */}
      {show("skeleton") && (
        <ComponentDocCard
          id="skeleton"
          name="Skeleton"
          toolbar={
            <PlaygroundSelect
              label="Variant"
              value={skeletonVariant}
              options={[
                { value: "all", label: "All" },
                { value: "avatar", label: "Avatar" },
                { value: "card", label: "Card" },
                { value: "table", label: "Table" },
              ]}
              onChange={(v) => setSkeletonVariant(v as typeof skeletonVariant)}
            />
          }
        >
          <div className="space-y-4 w-full max-w-md">
            {(skeletonVariant === "all" || skeletonVariant === "avatar") && (
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-accent animate-pulse shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-3.5 w-3/5 rounded bg-accent animate-pulse" />
                  <div className="h-3 w-2/5 rounded bg-muted animate-pulse" />
                </div>
              </div>
            )}
            {(skeletonVariant === "all" || skeletonVariant === "card") && (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="rounded-card border-solid border-foreground/10 p-3 space-y-2.5"
              >
                <div className="h-24 w-full rounded-box bg-accent animate-pulse" />
                <div className="h-3.5 w-2/3 rounded bg-accent animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
              </div>
            )}
            {(skeletonVariant === "all" || skeletonVariant === "table") && (
              <div className="space-y-2">
                {[0, 1, 2].map((r) => (
                  <div key={r} className="flex items-center gap-3">
                    <div className="h-3 w-1/4 rounded bg-accent animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-1/4 rounded bg-accent animate-pulse" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #55 SLIDER (Material 3 Specs) */}
      {show("slider") && (
        <ComponentDocCard
          id="slider"
          name="Slider"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={sliderMode}
                options={[
                  { value: "continuous", label: "Standard" },
                  { value: "centered", label: "Centered" },
                  { value: "range", label: "Range" },
                ]}
                onChange={(v) => setSliderMode(v as typeof sliderMode)}
              />
              <PlaygroundSelect
                label="Step"
                value={String(sliderStep)}
                options={[
                  { value: "1", label: "Continuous · 1" },
                  { value: "10", label: "Discrete · 10" },
                ]}
                onChange={(v) => setSliderStep(Number(v) as 1 | 10)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Show value" checked={sliderShowVal} onChange={setSliderShowVal} />
                <PlaygroundCheck label="Disabled" checked={sliderDisabled} onChange={setSliderDisabled} />
              </div>
            </>
          }
        >
          {(() => {
            const snap = (raw: number) => {
              const clamped = Math.min(100, Math.max(0, raw));
              return sliderStep === 10 ? Math.round(clamped / 10) * 10 : Math.round(clamped);
            };
            const getPctFromEvent = (clientX: number) => {
              const el = sliderTrackRef.current;
              if (!el) return 0;
              const rect = el.getBoundingClientRect();
              return snap(((clientX - rect.left) / rect.width) * 100);
            };
            const startDrag = (which: "single" | "min" | "max", e: React.PointerEvent) => {
              if (sliderDisabled) return;
              e.preventDefault();
              e.stopPropagation();
              setSliderDragging(which);
              const update = (clientX: number) => {
                const next = getPctFromEvent(clientX);
                if (which === "single") {
                  setSliderVal(next);
                } else if (which === "min") {
                  setSliderRange(([, max]) => [Math.min(next, max - 10), max]);
                } else {
                  setSliderRange(([min]) => [min, Math.max(next, min + 10)]);
                }
              };
              update(e.clientX);
              const onMove = (ev: PointerEvent) => update(ev.clientX);
              const onUp = () => {
                setSliderDragging(null);
                window.removeEventListener("pointermove", onMove);
                window.removeEventListener("pointerup", onUp);
              };
              window.addEventListener("pointermove", onMove);
              window.addEventListener("pointerup", onUp);
            };

            const isRange = sliderMode === "range";
            const isCentered = sliderMode === "centered";
            const minVal = isRange ? sliderRange[0] : isCentered ? Math.min(50, sliderVal) : 0;
            const maxVal = isRange ? sliderRange[1] : isCentered ? Math.max(50, sliderVal) : sliderVal;
            const gapPx = 8; // M3 6dp gap + half of 4dp handle
            const stops = sliderStep === 10 ? [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] : [];

            const renderHandle = (which: "single" | "min" | "max", pct: number) => (
              <div
                key={which}
                role="slider"
                tabIndex={sliderDisabled ? -1 : 0}
                aria-label={
                  which === "min"
                    ? "Range minimum"
                    : which === "max"
                    ? "Range maximum"
                    : "Slider value"
                }
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                onPointerDown={(e) => startDrag(which, e)}
                onKeyDown={(e) => {
                  if (sliderDisabled) return;
                  const delta =
                    e.key === "ArrowRight" || e.key === "ArrowUp"
                      ? sliderStep
                      : e.key === "ArrowLeft" || e.key === "ArrowDown"
                      ? -sliderStep
                      : 0;
                  if (!delta) return;
                  e.preventDefault();
                  const next = snap(pct + delta);
                  if (which === "single") setSliderVal(next);
                  else if (which === "min") setSliderRange(([, max]) => [Math.min(next, max - 10), max]);
                  else setSliderRange(([min]) => [min, Math.max(next, min + 10)]);
                }}
                style={{ left: `${pct}%` }}
                className="group/thumb absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center px-2 py-1 cursor-grab active:cursor-grabbing focus:outline-none"
              >
                {/* M3 Value Indicator */}
                <div
                  className={cn(
                    "absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-foreground text-background font-mono text-[11px] font-medium tabular-nums shadow-raised pointer-events-none transition-all duration-150",
                    sliderDragging === which
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-90 group-hover/thumb:opacity-100 group-hover/thumb:scale-100"
                  )}
                >
                  {pct}
                </div>
                {/* M3 4dp x 40dp Handle */}
                <span
                  className={cn(
                    "block h-10 rounded-full bg-primary transition-all duration-100",
                    sliderDragging === which ? "w-0.5" : "w-1 group-hover/thumb:w-1.5"
                  )}
                />
              </div>
            );

            return (
              <div
                className={cn(
                  "space-y-3 text-xs w-full max-w-sm pt-5 pb-1",
                  sliderDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {sliderShowVal && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">
                      {isRange ? "Range selection" : isCentered ? "Centered balance" : "Output level"}
                    </span>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      {isRange
                        ? `${sliderRange[0]} – ${sliderRange[1]}`
                        : isCentered
                        ? `${sliderVal - 50 > 0 ? `+${sliderVal - 50}` : sliderVal - 50}`
                        : `${sliderVal}%`}
                    </span>
                  </div>
                )}

                <div
                  ref={sliderTrackRef}
                  onPointerDown={(e) => {
                    if (!isRange) {
                      startDrag("single", e);
                    } else {
                      const clickPct = getPctFromEvent(e.clientX);
                      const dMin = Math.abs(clickPct - sliderRange[0]);
                      const dMax = Math.abs(clickPct - sliderRange[1]);
                      startDrag(dMin <= dMax ? "min" : "max", e);
                    }
                  }}
                  className="relative h-10 flex items-center cursor-pointer select-none touch-none"
                >
                  {/* Left Inactive Segment (only when Range or Centered < 50) */}
                  {(isRange || isCentered) && minVal > 1 && (
                    <div
                      style={{
                        left: "0%",
                        width: `calc(${minVal}% - ${
                          isRange || sliderVal < 50 ? gapPx : 0
                        }px)`,
                      }}
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-4 bg-muted rounded-l-full",
                        isRange || sliderVal < 50 ? "rounded-r-[2px]" : "rounded-r-full"
                      )}
                    />
                  )}

                  {/* Active Track Segment */}
                  {maxVal - minVal > 0 && (
                    <div
                      style={{
                        left:
                          isRange || (isCentered && sliderVal < 50)
                            ? `calc(${minVal}% + ${isRange || sliderVal < 50 ? gapPx : 0}px)`
                            : isCentered
                            ? "50%"
                            : "0%",
                        width: `calc(${maxVal - minVal}% - ${
                          (isRange ? gapPx * 2 : isCentered ? gapPx : gapPx)
                        }px)`,
                      }}
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-4 bg-primary",
                        isRange
                          ? "rounded-[2px]"
                          : isCentered
                          ? sliderVal >= 50
                            ? "rounded-l-full rounded-r-[2px]"
                            : "rounded-l-[2px] rounded-r-full"
                          : "rounded-l-full rounded-r-[2px]"
                      )}
                    />
                  )}

                  {/* Right Inactive Segment */}
                  {maxVal < 99 && (
                    <div
                      style={{
                        left: `calc(${maxVal}% + ${
                          isRange || !isCentered || sliderVal >= 50 ? gapPx : 0
                        }px)`,
                        right: "0%",
                      }}
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 h-4 bg-muted rounded-r-full",
                        isRange || !isCentered || sliderVal >= 50
                          ? "rounded-l-[2px]"
                          : "rounded-l-full"
                      )}
                    >
                      {/* M3 End Stop Dot */}
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 h-1 w-1 rounded-full bg-primary" />
                    </div>
                  )}

                  {/* Discrete Step Stop Dots */}
                  {stops.map((s) => {
                    const nearHandle = isRange
                      ? Math.abs(s - sliderRange[0]) < 3 || Math.abs(s - sliderRange[1]) < 3
                      : Math.abs(s - sliderVal) < 3;
                    if (nearHandle) return null;
                    const inActive = s >= minVal && s <= maxVal;
                    return (
                      <span
                        key={s}
                        style={{ left: `${s}%` }}
                        className={cn(
                          "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-1 w-1 rounded-full pointer-events-none z-10",
                          inActive ? "bg-primary-foreground/80" : "bg-foreground/35"
                        )}
                      />
                    );
                  })}

                  {!isRange ? (
                    renderHandle("single", sliderVal)
                  ) : (
                    <>
                      {renderHandle("min", sliderRange[0])}
                      {renderHandle("max", sliderRange[1])}
                    </>
                  )}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #56 SPINNER */}
      {show("spinner") && (
        <ComponentDocCard
          id="spinner"
          name="Spinner"
          toolbar={
            <>
              <PlaygroundSelect
                label="Size"
                value={spinnerSize}
                options={[
                  { value: "sm", label: "Small · 14px" },
                  { value: "md", label: "Medium · 18px" },
                  { value: "lg", label: "Large · 24px" },
                ]}
                onChange={(v) => setSpinnerSize(v as typeof spinnerSize)}
              />
              <PlaygroundCheck label="Loading" checked={spinnerBusy} onChange={setSpinnerBusy} className="ml-auto" />
            </>
          }
        >
          {(() => {
            const px = spinnerSize === "sm" ? 14 : spinnerSize === "lg" ? 24 : 18;
            return (
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <LiveIcon
                  name="loader"
                  size={px}
                  className={cn("text-muted-foreground", spinnerBusy && "animate-spin")}
                />
                <LiveIcon
                  name="loader"
                  size={px}
                  className={cn("text-primary", spinnerBusy && "animate-spin")}
                />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-foreground font-medium text-[11px]">
                  <LiveIcon name="loader" size={12} className={spinnerBusy ? "animate-spin" : ""} />
                  {spinnerBusy ? "Syncing" : "Idle"}
                </span>
                <Button size="sm" disabled={spinnerBusy} onClick={() => toast.info("Triggered action")}>
                  {spinnerBusy && <LiveIcon name="loader" size={14} className="animate-spin" />}
                  {spinnerBusy ? "Compiling…" : "Compile"}
                </Button>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #57 SWITCH */}
      {show("switch") && (
        <ComponentDocCard
          id="switch"
          name="Switch"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={switchVariant}
                options={[
                  { value: "list", label: "List" },
                  { value: "card", label: "Card" },
                ]}
                onChange={(v) => setSwitchVariant(v as typeof switchVariant)}
              />
              <PlaygroundSelect
                label="Size"
                value={switchSize}
                options={[
                  { value: "default", label: "Default" },
                  { value: "sm", label: "Small · sm" },
                ]}
                onChange={(v) => setSwitchSize(v as typeof switchSize)}
              />
              <PlaygroundCheck label="Disabled" checked={switchDisabled} onChange={setSwitchDisabled} className="ml-auto" />
            </>
          }
        >
          <div
            className={cn(
              "space-y-2.5 text-xs w-full max-w-sm",
              switchDisabled && "opacity-45 pointer-events-none"
            )}
          >
            {[
              {
                key: "zeroShadow" as const,
                label: "Flat Zero-Shadow Mode",
                desc: "Disable elevation across cards and controls.",
              },
              {
                key: "autoDark" as const,
                label: "Sync theme with OS",
                desc: "Automatically follow system light/dark mode.",
              },
            ].map((sw) => {
              const on = switchStates[sw.key];
              const isSm = switchSize === "sm";
              return (
                <div
                  key={sw.key}
                  style={switchVariant === "card" ? { borderWidth: "var(--border-width)" } : undefined}
                  className={cn(
                    "flex items-center justify-between gap-3",
                    switchVariant === "card" && "p-3 rounded-box border-solid border-foreground/15 bg-card"
                  )}
                >
                  <div>
                    <div className="font-medium text-foreground">{sw.label}</div>
                    {switchVariant === "card" && (
                      <div className="text-[11px] text-muted-foreground mt-0.5">{sw.desc}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    disabled={switchDisabled}
                    onClick={() => setSwitchStates((p) => ({ ...p, [sw.key]: !p[sw.key] }))}
                    className={cn(
                      "rounded-full p-0.5 transition-colors cursor-pointer shrink-0",
                      isSm ? "w-7 h-4" : "w-9 h-5",
                      on ? "bg-primary" : "bg-accent"
                    )}
                  >
                    <span
                      className={cn(
                        "block rounded-full bg-background shadow-control transition-transform",
                        isSm ? "h-3 w-3" : "h-4 w-4",
                        on ? (isSm ? "translate-x-3" : "translate-x-4") : "translate-x-0"
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #58 TABLE */}
      {show("table") && <TableShowcase />}

      {/* #59 TABS */}
      {show("tabs") && (
        <ComponentDocCard
          id="tabs"
          name="Tabs"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={tabsVariant}
                options={[
                  { value: "pill", label: "Pill" },
                  { value: "line", label: "Line" },
                ]}
                onChange={(v) => setTabsVariant(v as typeof tabsVariant)}
              />
              <PlaygroundSelect
                label="Orientation"
                value={tabsOrient}
                options={[
                  { value: "horizontal", label: "Horizontal" },
                  { value: "vertical", label: "Vertical" },
                ]}
                onChange={(v) => setTabsOrient(v as typeof tabsOrient)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Icons" checked={tabsWithIcons} onChange={setTabsWithIcons} />
                <PlaygroundCheck label="Disabled" checked={tabsDisabled} onChange={setTabsDisabled} />
              </div>
            </>
          }
        >
          <div
            className={cn(
              "text-xs w-full max-w-md",
              tabsOrient === "vertical" ? "flex items-start gap-4" : "space-y-3",
              tabsDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <div
              role="tablist"
              aria-orientation={tabsOrient}
              className={cn(
                "shrink-0",
                tabsVariant === "pill" && "inline-flex p-1 rounded-item bg-muted gap-1",
                tabsVariant === "line" &&
                  (tabsOrient === "vertical"
                    ? "flex flex-col border-l border-border"
                    : "flex items-center gap-4 border-b border-border"),
                tabsOrient === "vertical" && tabsVariant === "pill" && "flex-col items-stretch"
              )}
            >
              {(
                [
                  { id: "preview", label: "Preview", icon: "eye" },
                  { id: "tokens", label: "Tokens", icon: "layers" },
                  { id: "usage", label: "Spec", icon: "terminal" },
                ] as const
              ).map((t) => {
                const active = tabVal === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={tabsDisabled}
                    onClick={() => setTabVal(t.id)}
                    className={cn(
                      "font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer",
                      tabsVariant === "pill" && "px-3 py-1 rounded-sm",
                      tabsVariant === "pill" &&
                        (active
                          ? "bg-background text-foreground shadow-control"
                          : "text-muted-foreground hover:text-foreground"),
                      tabsVariant === "line" &&
                        (tabsOrient === "vertical"
                          ? cn(
                              "px-3 py-1.5 -ml-px border-l-2",
                              active
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            )
                          : cn(
                              "pb-2 -mb-px border-b-2",
                              active
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            ))
                    )}
                  >
                    {tabsWithIcons && <LiveIcon name={t.icon} size={13} />}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-3 rounded-box bg-muted/50 text-muted-foreground flex-1">
              {tabVal === "preview" && "Interactive preview rendered with live CSS variables."}
              {tabVal === "tokens" && "Active HSL tokens: --primary, --secondary, --muted."}
              {tabVal === "usage" && "Included directly in your exported DESIGN.md file."}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #60 TEXTAREA */}
      {show("textarea") && (
        <ComponentDocCard
          id="textarea"
          name="Textarea"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={textareaStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "focus", label: "Focus" },
                  { value: "invalid", label: "Invalid" },
                  { value: "disabled", label: "Disabled" },
                ]}
                onChange={(v) => setTextareaStatus(v as typeof textareaStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Label" checked={textareaLabel} onChange={setTextareaLabel} />
                <PlaygroundCheck label="Counter" checked={textareaHelper} onChange={setTextareaHelper} />
                <PlaygroundCheck label="Button" checked={textareaBtn} onChange={setTextareaBtn} />
              </div>
            </>
          }
        >
          <div className="w-full max-w-md space-y-1.5 text-xs">
            {textareaLabel && (
              <label htmlFor="ds-textarea-demo" className="font-medium text-foreground block">
                System Prompt Notes
              </label>
            )}
            <textarea
              id="ds-textarea-demo"
              disabled={textareaStatus === "disabled"}
              aria-invalid={textareaStatus === "invalid"}
              value={textareaText}
              onChange={(e) => setTextareaText(e.target.value)}
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className={cn(
                "w-full min-h-[84px] px-3.5 py-2.5 rounded-box border-solid border-foreground/15 text-xs leading-relaxed focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
                textareaStatus === "focus" && "ring-2 ring-ring",
                textareaStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20",
                textareaStatus === "disabled" && "opacity-45 pointer-events-none"
              )}
            />
            {(textareaHelper || textareaBtn || textareaStatus === "invalid") && (
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span
                  className={cn(
                    "text-[11px]",
                    textareaStatus === "invalid"
                      ? "font-medium text-red-600 dark:text-red-400"
                      : "text-muted-foreground font-mono tabular-nums"
                  )}
                >
                  {textareaStatus === "invalid"
                    ? "Description must be at least 10 characters."
                    : textareaHelper
                      ? `${textareaText.length} / 280 characters`
                      : ""}
                </span>
                {textareaBtn && (
                  <Button
                    size="xs"
                    disabled={textareaStatus === "disabled"}
                    onClick={() => toast.success("Message posted")}
                  >
                    Post
                  </Button>
                )}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #61 TOAST */}
      {show("toast") && (
        <ComponentDocCard id="toast" name="Toast">
          <div className="flex flex-wrap gap-2">
            <Button
              size="xs"
              onClick={() => toast.success("DESIGN.md is ready for export")}
            >
              Success
            </Button>
            <Button
              size="xs"
              variant="secondary"
              onClick={() =>
                toast("Preset updated", {
                  description: "Recalculated all 11 stops from 50 to 950.",
                })
              }
            >
              Description
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                toast("Token removed", {
                  action: {
                    label: "Undo",
                    onClick: () => toast.info("Restored token"),
                  },
                })
              }
            >
              Action (Undo)
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                toast.promise(new Promise((r) => setTimeout(r, 900)), {
                  loading: "Exporting tokens…",
                  success: "Export complete",
                  error: "Export failed",
                })
              }
            >
              Promise
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => toast.warning("Contrast ratio below 4.5:1")}
            >
              Warning
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => toast.error("Low contrast error")}
            >
              Error
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #62 TOGGLE (Single + Group) */}
      {show("toggle") && (
        <ComponentDocCard
          id="toggle"
          name="Toggle"
          toolbar={
            <>
              <PlaygroundSelect
                label="Mode"
                value={toggleMode}
                options={[
                  { value: "all", label: "All" },
                  { value: "single", label: "Single Toggle" },
                  { value: "group-single", label: "Group · Single" },
                  { value: "group-multiple", label: "Group · Multiple" },
                ]}
                onChange={(v) => setToggleMode(v as typeof toggleMode)}
              />
              <PlaygroundSelect
                label="Variant"
                value={toggleVariant}
                options={[
                  { value: "outline", label: "Outline" },
                  { value: "default", label: "Default" },
                ]}
                onChange={(v) => setToggleVariant(v as typeof toggleVariant)}
              />
              <PlaygroundSelect
                label="Size"
                value={toggleSize}
                options={[
                  { value: "sm", label: "Small · sm" },
                  { value: "default", label: "Default" },
                  { value: "lg", label: "Large · lg" },
                ]}
                onChange={(v) => setToggleSize(v as typeof toggleSize)}
              />
              <PlaygroundCheck label="Disabled" checked={toggleDisabled} onChange={setToggleDisabled} className="ml-auto" />
            </>
          }
        >
          {(() => {
            const hCls = toggleSize === "sm" ? "h-8" : toggleSize === "lg" ? "h-10" : "h-9";
            const pxTextCls = toggleSize === "sm" ? "px-2.5" : toggleSize === "lg" ? "px-3.5" : "px-3";
            const wIconCls = toggleSize === "sm" ? "w-8" : toggleSize === "lg" ? "w-10" : "w-9";
            const outlineBorder =
              toggleVariant === "outline" ? { borderWidth: "var(--control-border-width)" } : undefined;
            const singleBase = cn(
              "inline-flex items-center justify-center gap-1.5 rounded-control text-xs font-medium cursor-pointer transition-colors",
              hCls,
              toggleVariant === "outline" ? "border-solid border-foreground/15" : "border-0"
            );

            return (
              <div
                className={cn(
                  "flex flex-wrap items-center gap-4",
                  toggleDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {(toggleMode === "all" || toggleMode === "single") && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={toggleDisabled}
                      aria-label="Toggle star"
                      aria-pressed={bookmarkOn}
                      onClick={() => setBookmarkOn((v) => !v)}
                      style={outlineBorder}
                      className={cn(
                        singleBase,
                        pxTextCls,
                        bookmarkOn
                          ? "bg-accent text-accent-foreground"
                          : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <LiveIcon
                        name="star"
                        size={14}
                        className={bookmarkOn ? "text-primary" : undefined}
                      />
                      <span>Star</span>
                    </button>

                    <button
                      type="button"
                      disabled={toggleDisabled}
                      aria-label="Toggle bold"
                      aria-pressed={boldOn}
                      onClick={() => setBoldOn((v) => !v)}
                      style={outlineBorder}
                      className={cn(
                        singleBase,
                        wIconCls,
                        boldOn
                          ? "bg-accent text-accent-foreground"
                          : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <LiveIcon name="bold" size={14} />
                    </button>
                  </div>
                )}

                {(toggleMode === "all" || toggleMode === "group-single") && (
                  <div
                    role="group"
                    aria-label="Text alignment"
                    className={cn(
                      "inline-flex items-center",
                      toggleVariant === "default" && "gap-1"
                    )}
                  >
                    {(
                      [
                        { id: "left", icon: "align-left", label: "Align left" },
                        { id: "center", icon: "align-center", label: "Align center" },
                        { id: "right", icon: "align-right", label: "Align right" },
                      ] as const
                    ).map((item) => {
                      const active = alignVal === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={toggleDisabled}
                          aria-label={item.label}
                          aria-pressed={active}
                          onClick={() => setAlignVal(item.id)}
                          style={outlineBorder}
                          className={cn(
                            "inline-flex items-center justify-center text-xs font-medium cursor-pointer transition-colors",
                            hCls,
                            wIconCls,
                            toggleVariant === "outline"
                              ? "border-solid border-foreground/15 rounded-none first:rounded-l-control last:rounded-r-control -ml-px first:ml-0"
                              : "rounded-control border-0",
                            active
                              ? "bg-accent text-accent-foreground z-10"
                              : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          <LiveIcon name={item.icon} size={14} />
                        </button>
                      );
                    })}
                  </div>
                )}

                {(toggleMode === "all" || toggleMode === "group-multiple") && (
                  <div
                    role="group"
                    aria-label="Formatting"
                    className={cn(
                      "inline-flex items-center",
                      toggleVariant === "default" && "gap-1"
                    )}
                  >
                    {(
                      [
                        { id: "bold", icon: "bold", label: "Toggle bold" },
                        { id: "code", icon: "code", label: "Toggle code" },
                        { id: "link", icon: "link", label: "Toggle link" },
                      ] as const
                    ).map((item) => {
                      const active = tgMulti.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={toggleDisabled}
                          aria-label={item.label}
                          aria-pressed={active}
                          onClick={() =>
                            setTgMulti((prev) =>
                              prev.includes(item.id)
                                ? prev.filter((x) => x !== item.id)
                                : [...prev, item.id]
                            )
                          }
                          style={outlineBorder}
                          className={cn(
                            "inline-flex items-center justify-center text-xs font-medium cursor-pointer transition-colors",
                            hCls,
                            wIconCls,
                            toggleVariant === "outline"
                              ? "border-solid border-foreground/15 rounded-none first:rounded-l-control last:rounded-r-control -ml-px first:ml-0"
                              : "rounded-control border-0",
                            active
                              ? "bg-accent text-accent-foreground z-10"
                              : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          <LiveIcon name={item.icon} size={14} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #64 TOOLTIP */}
      {show("tooltip") && (
        <ComponentDocCard
          id="tooltip"
          name="Tooltip"
          toolbar={
            <>
              <PlaygroundSelect
                label="Side"
                value={tipSide}
                options={[
                  { value: "top", label: "Top" },
                  { value: "right", label: "Right" },
                  { value: "bottom", label: "Bottom" },
                  { value: "left", label: "Left" },
                ]}
                onChange={(v) => setTipSide(v as typeof tipSide)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Shortcut" checked={tipShortcut} onChange={setTipShortcut} />
                <PlaygroundCheck
                  label="Disabled"
                  checked={tipDisabled}
                  onChange={(next) => {
                    setTipDisabled(next);
                    if (next) setTipVisible(false);
                  }}
                />
              </div>
            </>
          }
        >
          <div className="relative inline-flex items-center justify-center py-4">
            <Button
              variant="outline"
              size="sm"
              disabled={tipDisabled}
              onMouseEnter={() => !tipDisabled && setTipVisible(true)}
              onMouseLeave={() => setTipVisible(false)}
              onFocus={() => !tipDisabled && setTipVisible(true)}
              onBlur={() => setTipVisible(false)}
            >
              Hover to preview tooltip
            </Button>
            {tipVisible && !tipDisabled && (
              <div
                role="tooltip"
                className={cn(
                  "absolute whitespace-nowrap rounded-md bg-foreground text-background px-2.5 py-1 text-[11px] font-medium shadow-raised inline-flex items-center gap-1.5 z-30",
                  tipSide === "top" && "bottom-full mb-1 left-1/2 -translate-x-1/2",
                  tipSide === "bottom" && "top-full mt-1 left-1/2 -translate-x-1/2",
                  tipSide === "right" && "left-full ml-2 top-1/2 -translate-y-1/2",
                  tipSide === "left" && "right-full mr-2 top-1/2 -translate-y-1/2"
                )}
              >
                <span>Add to library</span>
                {tipShortcut && (
                  <kbd className="px-1 py-0.5 rounded bg-background/15 text-[10px] font-mono">
                    ⌘T
                  </kbd>
                )}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #65 TRACE */}
      {show("trace") && (
        <ComponentDocCard
          id="trace"
          name="Trace"
          toolbar={
            <PlaygroundSelect
              label="Variant"
              value={traceVariant}
              options={[
                { value: "collapsible", label: "Collapsible" },
                { value: "basic", label: "Basic" },
                { value: "status", label: "Status" },
              ]}
              onChange={(v) => setTraceVariant(v as typeof traceVariant)}
            />
          }
        >
          <div className="w-full max-w-md space-y-1 text-xs">
            {traceVariant === "basic" && (
              <div className="space-y-2">
                {[
                  { icon: "search", title: "Searched for design tokens", meta: "12 files" },
                  { icon: "file", title: "Read DESIGN.md specification", meta: "45ms" },
                  { icon: "terminal", title: "Ran npm run build", meta: "1.2s" },
                ].map((line) => (
                  <div key={line.title} className="flex items-center justify-between gap-3 py-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-muted-foreground shrink-0 flex items-center">
                        <LiveIcon name={line.icon} size={14} />
                      </span>
                      <span className="text-foreground truncate">{line.title}</span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground shrink-0 tabular-nums">
                      {line.meta}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {traceVariant === "collapsible" && (
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-muted-foreground shrink-0 flex items-center">
                      <LiveIcon name="search" size={14} />
                    </span>
                    <span className="text-foreground truncate">Searched for minimumReleaseAge</span>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground shrink-0">3 results</span>
                </div>

                <div>
                  <button
                    type="button"
                    aria-expanded={traceExpanded}
                    onClick={() => setTraceExpanded((e) => !e)}
                    className="w-full flex items-center justify-between gap-3 py-1 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-muted-foreground shrink-0 flex items-center">
                        <LiveIcon name="terminal" size={14} />
                      </span>
                      <span className="text-foreground font-medium truncate group-hover:underline">
                        Ran node command
                      </span>
                      <LiveIcon
                        name="chevron-down"
                        size={12}
                        className={cn(
                          "text-muted-foreground transition-transform shrink-0",
                          traceExpanded && "rotate-180"
                        )}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground shrink-0 tabular-nums">
                      820ms
                    </span>
                  </button>

                  {traceExpanded && (
                    <div className="ml-[7px] pl-4 border-l border-border/80 mt-1 space-y-1.5 pb-1">
                      <div className="flex items-center justify-between gap-2 py-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <LiveIcon name="file-code" size={12} />
                          <span>Validated src/lib/exporters.ts</span>
                        </span>
                        <span className="font-mono text-muted-foreground tabular-nums">210ms</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 py-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <LiveIcon name="check-circle" size={12} className="text-emerald-500" />
                          <span>Generated dist/index.html bundle</span>
                        </span>
                        <span className="font-mono text-muted-foreground tabular-nums">610ms</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {traceVariant === "status" && (
              <div className="space-y-2">
                {[
                  {
                    icon: "check-circle",
                    iconClass: "text-emerald-500",
                    title: "Loaded preset tokens",
                    status: "Done",
                    statusClass: "text-emerald-600 dark:text-emerald-400",
                  },
                  {
                    icon: "loader",
                    iconClass: "text-primary animate-spin",
                    title: "Verifying contrast ratios",
                    status: "Running",
                    statusClass: "text-primary",
                  },
                  {
                    icon: "alert-triangle",
                    iconClass: "text-red-500",
                    title: "Check third-party font fallback",
                    status: "Failed",
                    statusClass: "text-red-600 dark:text-red-400",
                  },
                ].map((line) => (
                  <div key={line.title} className="flex items-center justify-between gap-3 py-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={cn("shrink-0 flex items-center", line.iconClass)}>
                        <LiveIcon name={line.icon} size={14} />
                      </span>
                      <span className="text-foreground truncate">{line.title}</span>
                    </div>
                    <span className={cn("font-mono text-[11px] shrink-0", line.statusClass)}>
                      {line.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #66 TYPOGRAPHY */}
      {show("typography") && (
        <ComponentDocCard id="typography" name="Typography">
          <article className="space-y-2.5 text-xs leading-relaxed w-full max-w-lg">
            <h4 className="ds-heading text-base font-medium text-foreground">
              Intentional Product Aesthetics
            </h4>
            <p className="text-muted-foreground">
              A strong design system pairs the composability of{" "}
              <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-muted text-foreground">
                shadcn/ui
              </code>{" "}
              with clear, machine-readable visual tokens.
            </p>
            <blockquote className="pl-3 border-l-2 border-primary italic text-foreground">
              “Visual consistency is never an accident—it comes from explicit design tokens.”
            </blockquote>
          </article>
        </ComponentDocCard>
      )}
    </>
  );
};
