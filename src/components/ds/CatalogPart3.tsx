import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

export const CatalogPart3: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [chatItems, setChatItems] = useState([
    { from: "user", text: "Generate a clean minimalist landing header." },
    { from: "ai", text: "Reading DESIGN.md... Applying active display and body fonts." },
    { from: "user", text: "Include tonal secondary actions as well." },
    { from: "ai", text: "Applied variant=\"tonal\" buttons at compact sm height." },
  ]);
  const [navTab, setNavTab] = useState<null | "foundations" | "components">(null);
  const navMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!navTab) return;
    const onDown = (e: MouseEvent) => {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target as Node)) {
        setNavTab(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavTab(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [navTab]);
  const [page, setPage] = useState(2);
  const [pageVariant, setPageVariant] = useState<"default" | "simple" | "icons" | "table" | "all">("default");
  const [pageEllipsis, setPageEllipsis] = useState(true);
  const [pageRowsPerPage, setPageRowsPerPage] = useState("25");
  const [popOpen, setPopOpen] = useState(false);
  const [popVariant, setPopVariant] = useState<"form" | "basic">("form");
  const [popAlign, setPopAlign] = useState<"start" | "center" | "end">("center");
  const [popDisabled, setPopDisabled] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!popOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setPopOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [popOpen]);
  const [progressVal, setProgressVal] = useState(68);
  const [progressVariant, setProgressVariant] = useState<"default" | "segmented" | "quota" | "indeterminate" | "all">("default");
  const [progressSize, setProgressSize] = useState<"sm" | "md" | "lg">("md");
  const [progressLabel, setProgressLabel] = useState(true);
  const [qVariant, setQVariant] = useState<"multi-step" | "single" | "multiple" | "freeform">("multi-step");
  const [qStep, setQStep] = useState(0);
  const [qChoice, setQChoice] = useState<string>("lucide");
  const [qMulti, setQMulti] = useState<string[]>(["cards", "controls"]);
  const [qOther, setQOther] = useState("");
  const [qNotes, setQNotes] = useState("");
  const [qSubmitted, setQSubmitted] = useState(false);
  const [qShowProgress, setQShowProgress] = useState(true);
  const [qShowShortcuts, setQShowShortcuts] = useState(true);
  const [radioPlan, setRadioPlan] = useState("studio");
  const [radioVariant, setRadioVariant] = useState<"cards" | "list" | "horizontal">("list");
  const [radioInvalid, setRadioInvalid] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [nestedSplitPct, setNestedSplitPct] = useState(35);
  const [resizableDir, setResizableDir] = useState<"nested" | "horizontal" | "vertical">("nested");
  const [resizableHandle, setResizableHandle] = useState(true);
  const [resizableDisabled, setResizableDisabled] = useState(false);
  const resizableRef = useRef<HTMLDivElement>(null);
  const resizableNestedRef = useRef<HTMLDivElement>(null);
  const [scrollOrient, setScrollOrient] = useState<"vertical" | "horizontal">("vertical");
  const [selectOpen, setSelectOpen] = useState(false);
  const [selectValue, setSelectValue] = useState("America/New_York (EST)");
  const [selectSize, setSelectSize] = useState<"default" | "sm">("default");
  const [selectGroups, setSelectGroups] = useState(false);
  const [nativeInvalid, setNativeInvalid] = useState(false);
  const [nativeDisabled, setNativeDisabled] = useState(false);
  const [nativeSize, setNativeSize] = useState<"default" | "sm">("default");
  const [nativeGroups, setNativeGroups] = useState(true);
  const [pageDisabled, setPageDisabled] = useState(false);
  const [qDisabled, setQDisabled] = useState(false);
  const [radioDisabled, setRadioDisabled] = useState(false);
  const [selectInvalid, setSelectInvalid] = useState(false);
  const [selectDisabled, setSelectDisabled] = useState(false);
  const [kbdVariant, setKbdVariant] = useState<"all" | "group" | "button" | "tooltip">("all");
  const [lblRequired, setLblRequired] = useState(true);
  const [lblDisabled, setLblDisabled] = useState(false);
  const [lblTerms, setLblTerms] = useState(true);
  const [markerVariant, setMarkerVariant] = useState<"all" | "inline" | "bordered" | "separator">("all");
  const [markerIcon, setMarkerIcon] = useState(true);
  const [menuBookmarks, setMenuBookmarks] = useState(false);
  const [menuFullUrls, setMenuFullUrls] = useState(true);
  const [menuProfile, setMenuProfile] = useState<"andy" | "benoit" | "luis">("benoit");
  const [menuShareOpen, setMenuShareOpen] = useState(false);
  const [msgView, setMsgView] = useState<"scroller" | "ai-prose" | "single">("scroller");
  const [msgAlign, setMsgAlign] = useState<"both" | "start" | "end">("both");
  const [msgStatus, setMsgStatus] = useState<"sent" | "streaming" | "error">("sent");
  const [msgAvatar, setMsgAvatar] = useState(true);
  const [msgFooter, setMsgFooter] = useState(true);
  const [msgReactions, setMsgReactions] = useState(false);
  const [msgLiked, setMsgLiked] = useState(false);
  const menubarRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeMenu) return;
    const onDown = (e: MouseEvent) => {
      if (menubarRef.current && !menubarRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setMenuShareOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
        setMenuShareOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [activeMenu]);

  useEffect(() => {
    if (!selectOpen) return;
    const onDown = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setSelectOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [selectOpen]);

  return (
    <>
      {/* #35 KBD */}
      {show("kbd") && (
        <ComponentDocCard
          id="kbd"
          name="Kbd"
          toolbar={
            <PlaygroundSelect
              label="Example"
              value={kbdVariant}
              options={[
                { value: "all", label: "All" },
                { value: "group", label: "Kbd & Group" },
                { value: "button", label: "Button" },
                { value: "tooltip", label: "Tooltip" },
              ]}
              onChange={(v) => setKbdVariant(v as typeof kbdVariant)}
            />
          }
        >
          {(() => {
            const kbdCls =
              "inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-item bg-muted border-solid border-foreground/15 font-mono text-[11px] font-medium text-foreground shadow-control select-none";
            return (
              <div className="flex flex-wrap items-center gap-5 text-xs">
                {(kbdVariant === "all" || kbdVariant === "group") && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>⌘</kbd>
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>K</kbd>
                      <span className="text-muted-foreground ml-1">Search</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>Ctrl</kbd>
                      <span className="text-muted-foreground">+</span>
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>B</kbd>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>⇧</kbd>
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>⌘</kbd>
                      <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>E</kbd>
                      <span className="text-muted-foreground ml-1">Export</span>
                    </span>
                  </div>
                )}

                {(kbdVariant === "all" || kbdVariant === "button") && (
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => toast.info("Accepted")}>
                      <span>Accept</span>
                      <kbd
                        style={{ borderWidth: "var(--badge-border-width)" }}
                        className="ml-1.5 px-1.5 py-0.5 rounded-item bg-muted border-solid border-foreground/15 font-mono text-[10px] leading-none text-muted-foreground"
                      >
                        ⏎
                      </kbd>
                    </Button>
                    <Button variant="surface" size="sm" onClick={() => toast.info("Cancelled")}>
                      <span>Cancel</span>
                      <kbd
                        style={{ borderWidth: "var(--badge-border-width)" }}
                        className="ml-1.5 px-1.5 py-0.5 rounded-item bg-background/70 border-solid border-foreground/15 font-mono text-[10px] leading-none text-muted-foreground"
                      >
                        Esc
                      </kbd>
                    </Button>
                  </div>
                )}

                {(kbdVariant === "all" || kbdVariant === "tooltip") && (
                  <div className="relative group inline-flex">
                    <Button variant="outline" size="sm" onClick={() => toast.success("Saved file")}>
                      Save
                    </Button>
                    <div
                      role="tooltip"
                      style={{ borderWidth: "var(--border-width)" }}
                      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2.5 py-1.5 rounded-item bg-popover text-popover-foreground border-solid border-border shadow-elevated whitespace-nowrap flex items-center gap-2 z-30"
                    >
                      <span className="text-[11px]">Save File</span>
                      <span className="inline-flex items-center gap-0.5">
                        <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>⌘</kbd>
                        <kbd style={{ borderWidth: "var(--badge-border-width)" }} className={kbdCls}>S</kbd>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #36 LABEL */}
      {show("label") && (
        <ComponentDocCard
          id="label"
          name="Label"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5">
              <PlaygroundCheck label="Required" checked={lblRequired} onChange={setLblRequired} />
              <PlaygroundCheck label="Disabled" checked={lblDisabled} onChange={setLblDisabled} />
            </div>
          }
        >
          <div
            className={cn(
              "space-y-4 w-full max-w-xs transition-opacity",
              lblDisabled && "opacity-50 pointer-events-none"
            )}
          >
            {/* Input Label + Inline Link */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lbl-demo" className="text-xs font-medium text-foreground">
                  Password {lblRequired && <span className="text-red-500">*</span>}
                </label>
                <a
                  href="#forgot-password"
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info("Opened password reset");
                  }}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <input
                id="lbl-demo"
                type="password"
                disabled={lblDisabled}
                defaultValue="••••••••••••"
                style={{
                  borderWidth: "var(--control-border-width)",
                  backgroundColor: "var(--input-bg)",
                }}
                className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
              />
            </div>

            {/* Checkbox Label + Inline Link */}
            <div className="flex items-center gap-2">
              <button
                id="lbl-terms"
                type="button"
                role="checkbox"
                aria-checked={lblTerms}
                disabled={lblDisabled}
                onClick={() => setLblTerms((v) => !v)}
                style={{
                  borderWidth: lblTerms ? undefined : "var(--control-border-width)",
                  backgroundColor: lblTerms ? undefined : "var(--input-bg)",
                  borderRadius: "min(var(--radius), 5px)",
                }}
                className={cn(
                  "h-4 w-4 shrink-0 flex items-center justify-center transition-colors cursor-pointer",
                  lblTerms
                    ? "bg-primary text-primary-foreground"
                    : "border-solid border-foreground/25"
                )}
              >
                {lblTerms && <LiveIcon name="check" size={11} scaleWithSystem={false} />}
              </button>
              <label
                htmlFor="lbl-terms"
                className="text-xs font-medium text-foreground select-none cursor-pointer"
              >
                Accept{" "}
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info("Opened terms");
                  }}
                  className="text-primary hover:underline"
                >
                  terms & conditions
                </a>
              </label>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #37 MARKER */}
      {show("marker") && (
        <ComponentDocCard
          id="marker"
          name="Marker"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={markerVariant}
                options={[
                  { value: "all", label: "All" },
                  { value: "inline", label: "Inline" },
                  { value: "bordered", label: "Bordered" },
                  { value: "separator", label: "Separator" },
                ]}
                onChange={(v) => setMarkerVariant(v as typeof markerVariant)}
              />
              <PlaygroundCheck label="Icon" checked={markerIcon} onChange={setMarkerIcon} className="ml-auto" />
            </>
          }
        >
          <div className="space-y-3 py-1 w-full max-w-md text-xs">
            {/* Inline Marker */}
            {(markerVariant === "all" || markerVariant === "inline") && (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-muted-foreground">
                  {markerIcon && (
                    <LiveIcon name="search" size={13} className="text-muted-foreground shrink-0" />
                  )}
                  <span>Explored 4 files in src/components/ds</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => toast.info("Opened checkpoint diff")}
                    className="inline-flex items-center gap-2 text-foreground hover:text-primary transition-colors cursor-pointer"
                  >
                    {markerIcon && (
                      <LiveIcon name="check" size={13} className="text-primary shrink-0" />
                    )}
                    <span>Applied DESIGN.md tokens to 12 primitives</span>
                    <LiveIcon name="chevron-right" size={12} className="text-muted-foreground" />
                  </button>
                </div>
              </div>
            )}

            {/* Bordered Marker */}
            {(markerVariant === "all" || markerVariant === "bordered") && (
              <button
                type="button"
                onClick={() => toast.success("Build verification passed")}
                style={{ borderWidth: "var(--border-width)" }}
                className="w-full px-3 py-2 rounded-control border-solid border-border bg-card hover:bg-accent/50 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {markerIcon && (
                    <LiveIcon name="sparkles" size={13} className="text-primary shrink-0" />
                  )}
                  <span className="font-medium text-foreground truncate">
                    Checkpoint #04 · Build verified
                  </span>
                </span>
                <span className="font-mono text-[10px] text-muted-foreground shrink-0">16:30</span>
              </button>
            )}

            {/* Separator Marker */}
            {(markerVariant === "all" || markerVariant === "separator") && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground px-2.5 py-0.5 rounded-full bg-muted">
                    {markerIcon && <LiveIcon name="clock" size={10} scaleWithSystem={false} />}
                    <span>Today · 16:30</span>
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-primary/30" />
                  <span className="font-mono text-[10px] text-foreground px-2.5 py-0.5 rounded-full bg-primary-soft">
                    New messages
                  </span>
                  <div className="h-px flex-1 bg-primary/30" />
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #38 MENUBAR */}
      {show("menubar") && (
        <ComponentDocCard id="menubar" name="Menubar">
          <div
            ref={menubarRef}
            style={{ borderWidth: "var(--border-width)" }}
            className="ds-surface inline-flex items-center gap-1 p-1 rounded-box border-solid border-foreground/15 bg-card text-xs"
          >
            {(["File", "Edit", "View", "Profiles"] as const).map((menu) => {
              const isOpen = activeMenu === menu;
              return (
                <div key={menu} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(isOpen ? null : menu);
                      setMenuShareOpen(false);
                    }}
                    className={cn(
                      "px-2.5 py-1 rounded-item font-medium cursor-pointer transition-colors",
                      isOpen
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground/85 hover:bg-accent/60 hover:text-foreground"
                    )}
                  >
                    {menu}
                  </button>

                  {isOpen && (
                    <div
                      style={{ borderWidth: "var(--border-width)" }}
                      className="absolute left-0 top-full mt-1.5 w-56 rounded-card border-solid border-border bg-popover text-popover-foreground p-1 shadow-elevated text-xs z-40 space-y-0.5"
                    >
                      {menu === "File" && (
                        <>
                          {[
                            { label: "New Tab", shortcut: "⌘T", disabled: false },
                            { label: "New Window", shortcut: "⌘N", disabled: false },
                            { label: "New Incognito Window", shortcut: "", disabled: true },
                          ].map((it) => (
                            <button
                              key={it.label}
                              type="button"
                              disabled={it.disabled}
                              onClick={() => {
                                if (it.disabled) return;
                                toast.info(it.label);
                                setActiveMenu(null);
                              }}
                              className={cn(
                                "w-full px-2.5 py-1.5 rounded-item flex items-center justify-between transition-colors",
                                it.disabled
                                  ? "opacity-45 pointer-events-none"
                                  : "hover:bg-accent cursor-pointer"
                              )}
                            >
                              <span>{it.label}</span>
                              {it.shortcut && (
                                <span className="font-mono text-[10px] text-muted-foreground">
                                  {it.shortcut}
                                </span>
                              )}
                            </button>
                          ))}
                          <div className="my-1 h-px bg-border/60" />
                          <div
                            className="relative"
                            onMouseEnter={() => setMenuShareOpen(true)}
                            onMouseLeave={() => setMenuShareOpen(false)}
                          >
                            <button
                              type="button"
                              onClick={() => setMenuShareOpen((s) => !s)}
                              className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                            >
                              <span>Share</span>
                              <LiveIcon name="chevron-right" size={13} className="text-muted-foreground" />
                            </button>
                            {menuShareOpen && (
                              <div
                                style={{ borderWidth: "var(--border-width)" }}
                                className="absolute left-full top-0 ml-1 w-40 rounded-card border-solid border-border bg-popover p-1 shadow-elevated space-y-0.5"
                              >
                                {["Email link", "Messages", "Notes"].map((sub) => (
                                  <button
                                    key={sub}
                                    type="button"
                                    onClick={() => {
                                      toast.info(`Shared via ${sub}`);
                                      setActiveMenu(null);
                                      setMenuShareOpen(false);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-item hover:bg-accent cursor-pointer transition-colors"
                                  >
                                    {sub}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="my-1 h-px bg-border/60" />
                          <button
                            type="button"
                            onClick={() => {
                              toast.info("Print...");
                              setActiveMenu(null);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <span>Print...</span>
                            <span className="font-mono text-[10px] text-muted-foreground">⌘P</span>
                          </button>
                        </>
                      )}

                      {menu === "Edit" && (
                        <>
                          {[
                            { label: "Undo", shortcut: "⌘Z" },
                            { label: "Redo", shortcut: "⇧⌘Z" },
                          ].map((it) => (
                            <button
                              key={it.label}
                              type="button"
                              onClick={() => {
                                toast.info(it.label);
                                setActiveMenu(null);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                            >
                              <span>{it.label}</span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {it.shortcut}
                              </span>
                            </button>
                          ))}
                          <div className="my-1 h-px bg-border/60" />
                          {["Cut", "Copy", "Paste"].map((it) => (
                            <button
                              key={it}
                              type="button"
                              onClick={() => {
                                toast.info(it);
                                setActiveMenu(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-item hover:bg-accent cursor-pointer transition-colors"
                            >
                              {it}
                            </button>
                          ))}
                        </>
                      )}

                      {menu === "View" && (
                        <>
                          <button
                            type="button"
                            onClick={() => setMenuBookmarks((v) => !v)}
                            className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <span>Always Show Bookmarks Bar</span>
                            {menuBookmarks && (
                              <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setMenuFullUrls((v) => !v)}
                            className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <span>Always Show Full URLs</span>
                            {menuFullUrls && (
                              <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                            )}
                          </button>
                          <div className="my-1 h-px bg-border/60" />
                          {[
                            { label: "Reload", shortcut: "⌘R" },
                            { label: "Force Reload", shortcut: "⇧⌘R" },
                          ].map((it) => (
                            <button
                              key={it.label}
                              type="button"
                              onClick={() => {
                                toast.info(it.label);
                                setActiveMenu(null);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                            >
                              <span>{it.label}</span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {it.shortcut}
                              </span>
                            </button>
                          ))}
                          <div className="my-1 h-px bg-border/60" />
                          <button
                            type="button"
                            onClick={() => {
                              toast.info("Toggle Fullscreen");
                              setActiveMenu(null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-item hover:bg-accent cursor-pointer transition-colors"
                          >
                            Toggle Fullscreen
                          </button>
                        </>
                      )}

                      {menu === "Profiles" && (
                        <>
                          {(
                            [
                              { id: "andy", label: "Andy" },
                              { id: "benoit", label: "Benoit" },
                              { id: "luis", label: "Luis" },
                            ] as const
                          ).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setMenuProfile(p.id)}
                              className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                            >
                              <span>{p.label}</span>
                              {menuProfile === p.id && (
                                <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                              )}
                            </button>
                          ))}
                          <div className="my-1 h-px bg-border/60" />
                          <button
                            type="button"
                            onClick={() => {
                              toast.info("Edit profile");
                              setActiveMenu(null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-item hover:bg-accent cursor-pointer transition-colors"
                          >
                            Edit...
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              toast.info("Add profile");
                              setActiveMenu(null);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-item hover:bg-accent cursor-pointer transition-colors"
                          >
                            Add Profile...
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ComponentDocCard>
      )}

      {/* #39 MESSAGE (Unified: Message + Bubble + Message Scroller) */}
      {show("message") && (
        <ComponentDocCard
          id="message"
          name="Message"
          toolbar={
            <>
              <PlaygroundSelect
                label="View"
                value={msgView}
                options={[
                  { value: "scroller", label: "Thread · Scroller" },
                  { value: "ai-prose", label: "AI · Plain Prose" },
                  { value: "single", label: "Single Turn" },
                ]}
                onChange={(v) => setMsgView(v as typeof msgView)}
              />
              {(msgView === "single" || msgView === "ai-prose") && (
                <PlaygroundSelect
                  label="Align"
                  value={msgAlign}
                  options={[
                    { value: "both", label: "Both" },
                    { value: "start", label: "Assistant · Start" },
                    { value: "end", label: "User · End" },
                  ]}
                  onChange={(v) => setMsgAlign(v as typeof msgAlign)}
                />
              )}
              <PlaygroundSelect
                label="Status"
                value={msgStatus}
                options={[
                  { value: "sent", label: "Sent" },
                  { value: "streaming", label: "Streaming" },
                  { value: "error", label: "Error" },
                ]}
                onChange={(v) => setMsgStatus(v as typeof msgStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Avatars" checked={msgAvatar} onChange={setMsgAvatar} />
                <PlaygroundCheck label="Footer" checked={msgFooter} onChange={setMsgFooter} />
                <PlaygroundCheck label="Reactions" checked={msgReactions} onChange={setMsgReactions} />
              </div>
            </>
          }
        >
          {(() => {
            const isAiProse = msgView === "ai-prose";
            const assistantSurface =
              msgStatus === "error"
                ? "bg-red-500/10 border-solid border-red-500/35 text-foreground"
                : isAiProse
                  ? "bg-transparent border-transparent px-0 py-0.5 text-foreground"
                  : "bg-muted/70 border-solid border-border text-foreground";
            const userSurface = isAiProse
              ? "bg-muted text-foreground border-transparent"
              : "bg-primary text-primary-foreground border-transparent";

            const renderFooter = (isUser: boolean) => {
              if (!msgFooter && !msgReactions && msgStatus === "sent") return null;
              return (
                <div
                  className={cn(
                    "flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-muted-foreground",
                    isUser && "justify-end"
                  )}
                >
                  {msgFooter && !isUser && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toast.success("Copied response")}
                        className="p-1 rounded-item hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                        aria-label="Copy message"
                        title="Copy"
                      >
                        <LiveIcon name="copy" size={12} scaleWithSystem={false} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toast.info("Regenerating reply...")}
                        className="p-1 rounded-item hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                        aria-label="Retry message"
                        title="Retry"
                      >
                        <LiveIcon name="rotate-ccw" size={12} scaleWithSystem={false} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMsgLiked((v) => !v)}
                        className={cn(
                          "p-1 rounded-item hover:bg-accent transition-colors cursor-pointer",
                          msgLiked && "text-primary"
                        )}
                        aria-label="Helpful"
                        title="Helpful"
                      >
                        <LiveIcon name="thumbs-up" size={12} scaleWithSystem={false} />
                      </button>
                    </div>
                  )}
                  {msgReactions && (
                    <button
                      type="button"
                      onClick={() => setMsgLiked((v) => !v)}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] transition-colors cursor-pointer",
                        msgLiked
                          ? "bg-primary/15 text-primary"
                          : "bg-muted hover:bg-accent text-foreground"
                      )}
                    >
                      <span>👍</span>
                      <span className="font-mono">{msgLiked ? 3 : 2}</span>
                    </button>
                  )}
                  {msgStatus === "streaming" && !isUser && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                      <LiveIcon name="loader" size={10} className="animate-spin" />
                      <span>Streaming...</span>
                    </span>
                  )}
                  {msgStatus === "error" && !isUser && (
                    <button
                      type="button"
                      onClick={() => setMsgStatus("sent")}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      <LiveIcon name="alert-triangle" size={10} />
                      <span>Failed · Retry</span>
                    </button>
                  )}
                </div>
              );
            };

            const renderTurn = (
              role: "user" | "ai",
              text: string,
              time: string,
              idx: number,
              isLastAi = false
            ) => {
              const isUser = role === "user";
              return (
                <div
                  key={`${idx}-${time}`}
                  className={cn(
                    "flex items-start gap-2.5 text-xs",
                    isUser && "flex-row-reverse"
                  )}
                >
                  {msgAvatar && (
                    <span
                      className={cn(
                        "h-7 w-7 rounded-full flex items-center justify-center font-mono font-semibold text-[10px] shrink-0 mt-0.5",
                        isUser
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-muted text-foreground"
                      )}
                    >
                      {isUser ? "CD" : <LiveIcon name="sparkles" size={12} scaleWithSystem={false} />}
                    </span>
                  )}
                  <div className={cn("space-y-1 max-w-[82%] min-w-0", isUser && "items-end flex flex-col")}>
                    <div className={cn("flex items-baseline gap-2", isUser && "flex-row-reverse")}>
                      <span className="text-[11px] font-medium text-foreground">
                        {isUser ? "Carlos Damian" : "Des Assistant"}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {time}
                      </span>
                    </div>
                    <div
                      style={{
                        borderWidth: isUser || isAiProse ? "0px" : "var(--border-width)",
                        ...(isUser
                          ? { borderBottomRightRadius: "calc(var(--radius-card) * 0.3)" }
                          : isAiProse
                            ? {}
                            : { borderBottomLeftRadius: "calc(var(--radius-card) * 0.3)" }),
                      }}
                      className={cn(
                        "rounded-card px-3.5 py-2.5 leading-relaxed",
                        isUser ? userSurface : assistantSurface
                      )}
                    >
                      <span>{text}</span>
                      {isLastAi && msgStatus === "streaming" && (
                        <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-primary animate-pulse rounded-[1px]" />
                      )}
                    </div>
                    {renderFooter(isUser)}
                  </div>
                </div>
              );
            };

            if (msgView === "single" || msgView === "ai-prose") {
              return (
                <div className="w-full max-w-md space-y-3">
                  {(msgAlign === "both" || msgAlign === "end") &&
                    renderTurn("user", "Update our cards and buttons to match DESIGN.md.", "16:31", 0)}
                  {(msgAlign === "both" || msgAlign === "start") &&
                    renderTurn(
                      "ai",
                      isAiProse
                        ? "Done — updated Card to flat matte surfaces, bound Button to --radius-button, and kept minimal color restraint."
                        : "Applied your active tokens across surfaces, typography, and footer actions.",
                      "16:32",
                      1,
                      true
                    )}
                </div>
              );
            }

            return (
              <div className="relative w-full max-w-md">
                <div
                  ref={scrollerRef}
                  className="h-56 overflow-y-auto space-y-3 pr-2"
                >
                  <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                    <span className="h-px flex-1 bg-border/60" />
                    <span>Today</span>
                    <span className="h-px flex-1 bg-border/60" />
                  </div>
                  {chatItems.map((m, idx) =>
                    renderTurn(
                      m.from as "user" | "ai",
                      m.text,
                      `16:${30 + idx}`,
                      idx,
                      idx === chatItems.length - 1 && m.from === "ai"
                    )
                  )}
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-border/50 mt-2">
                  <Button
                    size="xs"
                    variant="surface"
                    onClick={() => {
                      setChatItems((prev) => [
                        ...prev,
                        { from: "ai", text: "Streamed new turn synced with DESIGN.md." },
                      ]);
                      setTimeout(() => {
                        scrollerRef.current?.scrollTo({
                          top: scrollerRef.current.scrollHeight,
                          behavior: "smooth",
                        });
                      }, 40);
                    }}
                  >
                    + Stream reply
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      scrollerRef.current?.scrollTo({
                        top: scrollerRef.current.scrollHeight,
                        behavior: "smooth",
                      })
                    }
                    title="Jump to bottom"
                  >
                    <LiveIcon name="arrow-down" size={11} scaleWithSystem={false} />
                    <span>Latest</span>
                  </Button>
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #41 NATIVE SELECT */}
      {show("native-select") && (
        <ComponentDocCard
          id="native-select"
          name="Native Select"
          toolbar={
            <>
              <PlaygroundSelect
                label="Size"
                value={nativeSize}
                options={[
                  { value: "default", label: "Default" },
                  { value: "sm", label: "Small · sm" },
                ]}
                onChange={(v) => setNativeSize(v as typeof nativeSize)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Groups" checked={nativeGroups} onChange={setNativeGroups} />
                <PlaygroundCheck label="Invalid" checked={nativeInvalid} onChange={setNativeInvalid} />
                <PlaygroundCheck label="Disabled" checked={nativeDisabled} onChange={setNativeDisabled} />
              </div>
            </>
          }
        >
          <div className={cn("w-full max-w-xs space-y-1.5", nativeDisabled && "opacity-45 pointer-events-none")}>
            <div className="relative">
              <select
                defaultValue="linear"
                disabled={nativeDisabled}
                aria-invalid={nativeInvalid}
                aria-label="Design preset"
                style={{
                  borderWidth: "var(--control-border-width)",
                  backgroundColor: "var(--input-bg)",
                }}
                className={cn(
                  "w-full ps-3 pe-9 rounded-control border-solid border-foreground/15 text-xs font-medium appearance-none cursor-pointer focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
                  nativeSize === "sm" ? "h-8" : "h-9",
                  nativeInvalid && "border-red-500 ring-2 ring-red-500/20"
                )}
              >
                {nativeGroups ? (
                  <>
                    <optgroup label="Product & AI">
                      <option value="linear">Linear · Minimal Dark</option>
                      <option value="anthropic">Anthropic · Editorial</option>
                      <option value="stripe">Stripe · Fintech</option>
                    </optgroup>
                    <optgroup label="Retro & Hardware">
                      <option value="metal-gear">Metal Gear Solid</option>
                      <option value="teenage-engineering">Teenage Engineering</option>
                      <option value="ms-dos">MS-DOS</option>
                    </optgroup>
                  </>
                ) : (
                  <>
                    <option value="">Select preset...</option>
                    <option value="linear">Linear · Minimal Dark</option>
                    <option value="anthropic">Anthropic · Editorial</option>
                    <option value="stripe">Stripe · Fintech</option>
                    <option value="obsidian">Obsidian · Cobalt</option>
                  </>
                )}
              </select>
              <LiveIcon
                name="chevron-down"
                size={14}
                scaleWithSystem={false}
                className="text-muted-foreground absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
            {nativeInvalid && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                Please select a valid option.
              </p>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #42 NAVIGATION MENU */}
      {show("navigation-menu") && (
        <ComponentDocCard id="navigation-menu" name="Navigation Menu">
          <div ref={navMenuRef} className="relative text-xs w-full max-w-lg">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                aria-expanded={navTab === "foundations"}
                onClick={() =>
                  setNavTab(navTab === "foundations" ? null : "foundations")
                }
                className={cn(
                  "px-3 py-1.5 rounded-control font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                  navTab === "foundations"
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/60 text-foreground"
                )}
              >
                <span>Getting started</span>
                <LiveIcon
                  name="chevron-down"
                  size={12}
                  scaleWithSystem={false}
                  className={cn(
                    "transition-transform duration-150",
                    navTab === "foundations" && "rotate-180"
                  )}
                />
              </button>
              <button
                type="button"
                aria-expanded={navTab === "components"}
                onClick={() =>
                  setNavTab(navTab === "components" ? null : "components")
                }
                className={cn(
                  "px-3 py-1.5 rounded-control font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                  navTab === "components"
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/60 text-foreground"
                )}
              >
                <span>Components</span>
                <LiveIcon
                  name="chevron-down"
                  size={12}
                  scaleWithSystem={false}
                  className={cn(
                    "transition-transform duration-150",
                    navTab === "components" && "rotate-180"
                  )}
                />
              </button>
              <a
                href="#docs"
                onClick={(e) => {
                  e.preventDefault();
                  setNavTab(null);
                  toast.info("Opened Docs");
                }}
                className="px-3 py-1.5 rounded-control hover:bg-accent/60 font-medium text-foreground transition-colors"
              >
                Docs
              </a>
            </div>

            {navTab === "foundations" && (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="mt-2 grid grid-cols-1 sm:grid-cols-[0.85fr_1fr] gap-2 p-3 rounded-card border-solid border-border bg-popover text-popover-foreground shadow-elevated"
              >
                <a
                  href="#des"
                  onClick={(e) => {
                    e.preventDefault();
                    setNavTab(null);
                    toast.info("Opened Des Overview");
                  }}
                  className="rounded-control bg-muted/70 hover:bg-muted p-4 flex flex-col justify-end gap-1.5 transition-colors"
                >
                  <span className="h-7 w-7 rounded-item bg-primary text-primary-foreground flex items-center justify-center mb-1">
                    <LiveIcon name="layers" size={14} scaleWithSystem={false} />
                  </span>
                  <div className="font-semibold text-sm text-foreground">Des Studio</div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Tokens, surfaces, and 57 components ready for AI coding.
                  </p>
                </a>
                <div className="space-y-1">
                  {[
                    { title: "Introduction", desc: "Core tokens, contrast, and typography setup." },
                    { title: "DESIGN.md", desc: "Export rules for Cursor, Codex, and Claude." },
                    { title: "Theming", desc: "Light/dark modes, scales, and surface fills." },
                  ].map((item) => (
                    <a
                      key={item.title}
                      href={`#${item.title.toLowerCase()}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setNavTab(null);
                        toast.info(`Navigated to ${item.title}`);
                      }}
                      className="block p-2.5 rounded-item hover:bg-accent transition-colors"
                    >
                      <div className="font-medium text-foreground">{item.title}</div>
                      <div className="text-[11px] text-muted-foreground leading-snug">
                        {item.desc}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {navTab === "components" && (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-3 rounded-card border-solid border-border bg-popover text-popover-foreground shadow-elevated"
              >
                {[
                  { title: "Alert Dialog", desc: "Confirmation popup before risky actions." },
                  { title: "Hover Card", desc: "Preview card when hovering over a link." },
                  { title: "Progress", desc: "Task completion bar with percentage." },
                  { title: "Scroll Area", desc: "Scrollable box with slim scrollbars." },
                  { title: "Tabs", desc: "Switch between views under one header." },
                  { title: "Tooltip", desc: "Quick 1-line hint on hover or focus." },
                ].map((item) => (
                  <a
                    key={item.title}
                    href={`#${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setNavTab(null);
                      toast.info(`Opened ${item.title}`);
                    }}
                    className="block p-2.5 rounded-item hover:bg-accent transition-colors"
                  >
                    <div className="font-medium text-foreground">{item.title}</div>
                    <div className="text-[11px] text-muted-foreground leading-snug">
                      {item.desc}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #43 PAGINATION */}
      {show("pagination") && (
        <ComponentDocCard
          id="pagination"
          name="Pagination"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={pageVariant}
                options={[
                  { value: "default", label: "Default" },
                  { value: "simple", label: "Simple" },
                  { value: "icons", label: "Icons Only" },
                  { value: "table", label: "Data Table" },
                  { value: "all", label: "All" },
                ]}
                onChange={(v) => setPageVariant(v as typeof pageVariant)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Ellipsis" checked={pageEllipsis} onChange={setPageEllipsis} />
                <PlaygroundCheck label="Disabled" checked={pageDisabled} onChange={setPageDisabled} />
              </div>
            </>
          }
        >
          {(() => {
            const totalPages = pageEllipsis ? 10 : 4;
            const currentPage = Math.min(page, totalPages);
            const items: Array<number | "ellipsis-left" | "ellipsis-right"> = (() => {
              if (!pageEllipsis) return [1, 2, 3, 4];
              if (currentPage <= 3) return [1, 2, 3, "ellipsis-right", 10];
              if (currentPage >= 8) return [1, "ellipsis-left", 8, 9, 10];
              return [1, "ellipsis-left", currentPage - 1, currentPage, currentPage + 1, "ellipsis-right", 10];
            })();

            return (
              <div
                className={cn(
                  "w-full max-w-lg space-y-4",
                  pageDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {(pageVariant === "all" || pageVariant === "default") && (
                  <div className="space-y-1.5">
                    {pageVariant === "all" && (
                      <div className="text-[11px] font-medium text-muted-foreground text-center">
                        Default {pageEllipsis ? "with Ellipsis" : ""}
                      </div>
                    )}
                    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={pageDisabled || currentPage === 1}
                        onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                      >
                        <LiveIcon name="chevron-left" size={14} /> Previous
                      </Button>
                      {items.map((item) =>
                        typeof item === "string" ? (
                          <span
                            key={item}
                            aria-hidden
                            className="flex h-8 w-8 items-center justify-center text-muted-foreground"
                          >
                            <LiveIcon name="more-horizontal" size={14} />
                          </span>
                        ) : (
                          <Button
                            key={item}
                            size="icon-sm"
                            variant={currentPage === item ? "outline" : "ghost"}
                            aria-current={currentPage === item ? "page" : undefined}
                            disabled={pageDisabled}
                            onClick={() => setPage(item)}
                            className="font-mono text-xs"
                          >
                            {item}
                          </Button>
                        )
                      )}
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={pageDisabled || currentPage === totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next <LiveIcon name="chevron-right" size={14} />
                      </Button>
                    </nav>
                  </div>
                )}

                {(pageVariant === "all" || pageVariant === "simple") && (
                  <div className="space-y-1.5">
                    {pageVariant === "all" && (
                      <div className="text-[11px] font-medium text-muted-foreground text-center">
                        Simple (Numbers Only)
                      </div>
                    )}
                    <nav aria-label="Simple pagination" className="flex items-center justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Button
                          key={n}
                          size="icon-sm"
                          variant={currentPage === n ? "outline" : "ghost"}
                          aria-current={currentPage === n ? "page" : undefined}
                          disabled={pageDisabled}
                          onClick={() => setPage(n)}
                          className="font-mono text-xs"
                        >
                          {n}
                        </Button>
                      ))}
                    </nav>
                  </div>
                )}

                {(pageVariant === "all" || pageVariant === "icons") && (
                  <div className="space-y-1.5">
                    {pageVariant === "all" && (
                      <div className="text-[11px] font-medium text-muted-foreground text-center">
                        Icons Only
                      </div>
                    )}
                    <div className="flex items-center justify-center gap-1.5">
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label="Previous page"
                        disabled={pageDisabled || currentPage === 1}
                        onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                      >
                        <LiveIcon name="chevron-left" size={14} />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        aria-label="Next page"
                        disabled={pageDisabled || currentPage === totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        <LiveIcon name="chevron-right" size={14} />
                      </Button>
                    </div>
                  </div>
                )}

                {(pageVariant === "all" || pageVariant === "table") && (
                  <div className="space-y-1.5">
                    {pageVariant === "all" && (
                      <div className="text-[11px] font-medium text-muted-foreground text-center">
                        Data Table Bar
                      </div>
                    )}
                    <div
                      style={{ borderWidth: "var(--border-width)" }}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-card border-solid border-foreground/10 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Rows per page</span>
                        <div className="relative">
                          <select
                            aria-label="Rows per page"
                            value={pageRowsPerPage}
                            disabled={pageDisabled}
                            onChange={(e) => setPageRowsPerPage(e.target.value)}
                            style={{
                              borderWidth: "var(--control-border-width)",
                              backgroundColor: "var(--input-bg)",
                            }}
                            className="h-7 ps-2.5 pe-7 rounded-control border-solid border-foreground/15 text-xs font-mono appearance-none cursor-pointer focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="10">10</option>
                            <option value="25">25</option>
                            <option value="50">50</option>
                          </select>
                          <LiveIcon
                            name="chevron-down"
                            size={12}
                            scaleWithSystem={false}
                            className="text-muted-foreground absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          Page {currentPage} of {totalPages}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon-sm"
                            variant="outline"
                            aria-label="Previous page"
                            disabled={pageDisabled || currentPage === 1}
                            onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                          >
                            <LiveIcon name="chevron-left" size={14} />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="outline"
                            aria-label="Next page"
                            disabled={pageDisabled || currentPage === totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          >
                            <LiveIcon name="chevron-right" size={14} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #44 POPOVER */}
      {show("popover") && (
        <ComponentDocCard
          id="popover"
          name="Popover"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={popVariant}
                options={[
                  { value: "form", label: "With Form" },
                  { value: "basic", label: "Basic" },
                ]}
                onChange={(v) => setPopVariant(v as typeof popVariant)}
              />
              <PlaygroundSelect
                label="Align"
                value={popAlign}
                options={[
                  { value: "start", label: "Start" },
                  { value: "center", label: "Center" },
                  { value: "end", label: "End" },
                ]}
                onChange={(v) => setPopAlign(v as typeof popAlign)}
              />
              <PlaygroundCheck label="Disabled" checked={popDisabled} onChange={setPopDisabled} className="ml-auto" />
            </>
          }
        >
          <div
            ref={popRef}
            className={cn(
              "relative inline-block",
              popDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <Button
              size="sm"
              variant="outline"
              disabled={popDisabled}
              aria-expanded={popOpen}
              onClick={() => setPopOpen((v) => !v)}
            >
              {popVariant === "form" ? "Open popover" : "Show info"}
            </Button>
            {popOpen && (
              <div
                role="dialog"
                style={{ borderWidth: "var(--border-width)" }}
                className={cn(
                  "ds-pop-in absolute top-full mt-2 w-72 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-4 shadow-elevated text-xs space-y-3 z-30",
                  popAlign === "start" && "left-0",
                  popAlign === "center" && "left-1/2 -translate-x-1/2",
                  popAlign === "end" && "right-0"
                )}
              >
                <div className="space-y-1">
                  <div className="font-semibold text-sm leading-none">Dimensions</div>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {popVariant === "form"
                      ? "Set the dimensions for the layer."
                      : "This popover aligns relative to its trigger and closes on Escape or outside click."}
                  </p>
                </div>
                {popVariant === "form" && (
                  <div className="space-y-2">
                    {[
                      { id: "pop-w", label: "Width", def: "100%" },
                      { id: "pop-mw", label: "Max. width", def: "300px" },
                      { id: "pop-h", label: "Height", def: "25px" },
                      { id: "pop-mh", label: "Max. height", def: "none" },
                    ].map((row) => (
                      <div key={row.id} className="grid grid-cols-3 items-center gap-3">
                        <label htmlFor={row.id} className="text-[11px] font-medium text-foreground">
                          {row.label}
                        </label>
                        <input
                          id={row.id}
                          defaultValue={row.def}
                          style={{
                            borderWidth: "var(--control-border-width)",
                            backgroundColor: "var(--input-bg)",
                          }}
                          className="col-span-2 h-7 px-2.5 rounded-control border-solid border-foreground/15 font-mono text-[11px] focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #45 PROGRESS */}
      {show("progress") && (
        <ComponentDocCard
          id="progress"
          name="Progress"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={progressVariant}
                options={[
                  { value: "default", label: "Simple" },
                  { value: "segmented", label: "Segmented" },
                  { value: "quota", label: "Quota / Usage" },
                  { value: "indeterminate", label: "Indeterminate" },
                  { value: "all", label: "All" },
                ]}
                onChange={(v) => setProgressVariant(v as typeof progressVariant)}
              />
              <PlaygroundSelect
                label="Size"
                value={progressSize}
                options={[
                  { value: "sm", label: "Small · sm" },
                  { value: "md", label: "Default · md" },
                  { value: "lg", label: "Large · lg" },
                ]}
                onChange={(v) => setProgressSize(v as typeof progressSize)}
              />
              <PlaygroundCheck label="Label" checked={progressLabel} onChange={setProgressLabel} className="ml-auto" />
            </>
          }
        >
          {(() => {
            const trackH = progressSize === "sm" ? "h-1" : progressSize === "lg" ? "h-2" : "h-1.5";
            const steps = ["Setup", "Tokens", "Components", "Export"];
            const activeStepIdx = Math.min(3, Math.floor((progressVal / 100) * 4));
            const quotaPct = 84;

            return (
              <div className="space-y-5 text-xs w-full max-w-sm">
                {(progressVariant === "all" || progressVariant === "default") && (
                  <div className="space-y-2.5">
                    {progressLabel && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-foreground">
                          Upload progress
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {progressVal}%
                        </span>
                      </div>
                    )}
                    <div
                      role="progressbar"
                      aria-valuenow={progressVal}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      title="Click anywhere on track to adjust progress"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const next = Math.round(
                          Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
                        );
                        setProgressVal(next);
                      }}
                      className={cn("w-full rounded-full bg-muted overflow-hidden cursor-pointer", trackH)}
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-200"
                        style={{ width: `${progressVal}%` }}
                      />
                    </div>
                  </div>
                )}

                {(progressVariant === "all" || progressVariant === "segmented") && (
                  <div className="space-y-2">
                    {progressLabel && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-foreground">Onboarding Pipeline</span>
                        <span className="font-mono text-muted-foreground tabular-nums">
                          Step {activeStepIdx + 1} of {steps.length}
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-4 gap-1.5">
                      {steps.map((step, i) => {
                        const threshold = (i + 1) * 25;
                        const filled = progressVal >= threshold;
                        const partial = !filled && progressVal > i * 25;
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() => setProgressVal(threshold)}
                            className="text-left space-y-1.5 cursor-pointer group"
                          >
                            <div className={cn("w-full rounded-full bg-accent overflow-hidden", trackH)}>
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-300",
                                  filled ? "bg-primary w-full" : partial ? "bg-primary/60 w-1/2" : "w-0"
                                )}
                              />
                            </div>
                            {progressLabel && (
                              <span
                                className={cn(
                                  "block text-[10px] truncate transition-colors",
                                  filled || partial ? "text-foreground font-medium" : "text-muted-foreground"
                                )}
                              >
                                {step}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(progressVariant === "all" || progressVariant === "quota") && (
                  <div className="space-y-1.5">
                    {progressLabel && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-foreground">API Credits Usage</span>
                        <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                          8,400 / 10,000 ({quotaPct}%)
                        </span>
                      </div>
                    )}
                    <div
                      role="progressbar"
                      aria-valuenow={quotaPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className={cn("w-full rounded-full bg-accent overflow-hidden", trackH)}
                    >
                      <div
                        className="h-full rounded-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${quotaPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {(progressVariant === "all" || progressVariant === "indeterminate") && (
                  <div className="space-y-1.5">
                    {progressLabel && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-foreground">Building production bundle…</span>
                        <span className="font-mono text-muted-foreground">Working</span>
                      </div>
                    )}
                    <div
                      role="progressbar"
                      aria-label="Building production bundle"
                      className={cn("w-full rounded-full bg-accent overflow-hidden", trackH)}
                    >
                      <div className="h-full rounded-full bg-primary ds-progress-indeterminate" />
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #46 QUESTIONNAIRE */}
      {show("questionnaire") && (
        <ComponentDocCard
          id="questionnaire"
          name="Questionnaire"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={qVariant}
                options={[
                  { value: "multi-step", label: "Multi-step" },
                  { value: "single", label: "Single Selection" },
                  { value: "multiple", label: "Multiple Selection" },
                  { value: "freeform", label: "Freeform" },
                ]}
                onChange={(v) => {
                  const next = v as typeof qVariant;
                  setQVariant(next);
                  setQSubmitted(false);
                  if (next === "single") setQStep(0);
                  else if (next === "multiple") setQStep(1);
                  else if (next === "freeform") setQStep(2);
                  else setQStep(0);
                }}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Progress" checked={qShowProgress} onChange={setQShowProgress} />
                <PlaygroundCheck label="Shortcuts" checked={qShowShortcuts} onChange={setQShowShortcuts} />
                <PlaygroundCheck label="Disabled" checked={qDisabled} onChange={setQDisabled} />
              </div>
            </>
          }
        >
          {(() => {
            const totalSteps = qVariant === "multi-step" ? 3 : 1;
            const activeStep =
              qVariant === "single"
                ? 0
                : qVariant === "multiple"
                  ? 1
                  : qVariant === "freeform"
                    ? 2
                    : qStep;
            const displayIndex = qVariant === "multi-step" ? qStep + 1 : 1;

            if (qSubmitted) {
              return (
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className={cn(
                    "ds-surface w-full max-w-md rounded-card border-solid border-foreground/15 bg-card p-5 text-xs space-y-3",
                    qDisabled && "opacity-45 pointer-events-none"
                  )}
                >
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <LiveIcon name="check-circle" size={16} className="text-emerald-500" />
                    <span>Preferences saved</span>
                  </div>
                  <p className="text-muted-foreground">
                    Icon library: <span className="font-mono text-foreground">{qChoice}</span> ·
                    Borders:{" "}
                    <span className="font-mono text-foreground">
                      {qMulti.length ? qMulti.join(", ") : "none"}
                    </span>
                    {qMulti.includes("other") && qOther.trim() ? ` (${qOther.trim()})` : ""}
                    {qNotes.trim() ? ` · Notes: "${qNotes.trim()}"` : ""}
                  </p>
                  <Button
                    size="xs"
                    variant="outline"
                    disabled={qDisabled}
                    onClick={() => {
                      setQSubmitted(false);
                      setQStep(0);
                    }}
                  >
                    Start over
                  </Button>
                </div>
              );
            }

            return (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className={cn(
                  "ds-surface w-full max-w-md rounded-card border-solid border-foreground/15 bg-card p-4 space-y-3.5 text-xs",
                  qDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {qShowProgress && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Setup wizard</span>
                      <span className="font-mono tabular-nums">
                        {displayIndex} / {totalSteps}
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-200"
                        style={{ width: `${(displayIndex / totalSteps) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {activeStep === 0 && (
                  <div className="space-y-2.5">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-foreground">
                        Which icon library should this project use?
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Choose one default icon set for all generated primitives.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { id: "lucide", key: "1", label: "Lucide React — Native shadcn default" },
                        { id: "phosphor", key: "2", label: "Phosphor Icons — 6 multi-style weights" },
                        { id: "tabler", key: "3", label: "Tabler Icons — Technical SaaS icons" },
                      ].map((opt) => {
                        const active = qChoice === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={qDisabled}
                            onClick={() => setQChoice(opt.id)}
                            style={{ borderWidth: "var(--control-border-width)" }}
                            className={cn(
                              "w-full text-left px-3 py-2 rounded-control border-solid transition-colors cursor-pointer flex items-center justify-between gap-2",
                              active
                                ? "border-foreground/60 bg-muted/40 font-medium ring-1 ring-inset ring-foreground/20"
                                : "border-foreground/15 hover:bg-muted/60"
                            )}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {qShowShortcuts && (
                                <kbd className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-muted px-1 font-mono text-[10px] text-muted-foreground shrink-0">
                                  {opt.key}
                                </kbd>
                              )}
                              <span className="truncate">{opt.label}</span>
                            </span>
                            <span
                              className={cn(
                                "h-4 w-4 rounded-full ring-1 ring-inset flex items-center justify-center shrink-0",
                                active ? "ring-primary" : "ring-foreground/35"
                              )}
                            >
                              {active && <span className="h-2 w-2 rounded-full bg-primary" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-2.5">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-foreground">
                        Which surfaces should display borders?
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Select all that apply. You can combine multiple surfaces.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { id: "cards", key: "1", label: "Cards & panels" },
                        { id: "controls", key: "2", label: "Inputs & selects" },
                        { id: "tables", key: "3", label: "Tables & dividers" },
                        { id: "other", key: "4", label: "Other (specify)" },
                      ].map((opt) => {
                        const checked = qMulti.includes(opt.id);
                        return (
                          <div key={opt.id} className="space-y-1.5">
                            <button
                              type="button"
                              disabled={qDisabled}
                              onClick={() =>
                                setQMulti((prev) =>
                                  prev.includes(opt.id)
                                    ? prev.filter((x) => x !== opt.id)
                                    : [...prev, opt.id]
                                )
                              }
                              style={{ borderWidth: "var(--control-border-width)" }}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-control border-solid transition-colors cursor-pointer flex items-center justify-between gap-2",
                                checked
                                  ? "border-foreground/60 bg-muted/40 font-medium ring-1 ring-inset ring-foreground/20"
                                  : "border-foreground/15 hover:bg-muted/60"
                              )}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                {qShowShortcuts && (
                                  <kbd className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-muted px-1 font-mono text-[10px] text-muted-foreground shrink-0">
                                    {opt.key}
                                  </kbd>
                                )}
                                <span className="truncate">{opt.label}</span>
                              </span>
                              <span
                                className={cn(
                                  "h-4 w-4 rounded ring-1 ring-inset flex items-center justify-center shrink-0",
                                  checked
                                    ? "bg-primary text-primary-foreground ring-primary"
                                    : "ring-foreground/35"
                                )}
                              >
                                {checked && <LiveIcon name="check" size={11} scaleWithSystem={false} />}
                              </span>
                            </button>
                            {opt.id === "other" && checked && (
                              <input
                                type="text"
                                disabled={qDisabled}
                                value={qOther}
                                onChange={(e) => setQOther(e.target.value)}
                                placeholder="e.g. Popovers, tooltips, or modals…"
                                style={{
                                  borderWidth: "var(--control-border-width)",
                                  backgroundColor: "var(--input-bg)",
                                }}
                                className="w-full h-8 px-3 rounded-control border-solid border-foreground/15 text-xs focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <label htmlFor="q-notes" className="font-semibold text-foreground block">
                          Any extra token notes?
                        </label>
                        <p className="text-[11px] text-muted-foreground">
                          Share any layout or token requirements in your own words.
                        </p>
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0 pt-0.5">Optional</span>
                    </div>
                    <textarea
                      id="q-notes"
                      disabled={qDisabled}
                      value={qNotes}
                      onChange={(e) => setQNotes(e.target.value)}
                      placeholder="e.g. Keep buttons flat with hairline borders…"
                      style={{
                        borderWidth: "var(--control-border-width)",
                        backgroundColor: "var(--input-bg)",
                      }}
                      className="w-full min-h-[72px] px-3 py-2 rounded-control border-solid border-foreground/15 text-xs focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                )}

                {/* QuestionnaireActions */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    {qVariant === "multi-step" && qStep > 0 && (
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={qDisabled}
                        onClick={() => setQStep((s) => Math.max(0, s - 1))}
                      >
                        Previous
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(activeStep === 2 || qVariant === "multiple") && (
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={qDisabled}
                        onClick={() => {
                          if (activeStep === 2) setQNotes("");
                          setQSubmitted(true);
                        }}
                      >
                        Skip
                      </Button>
                    )}
                    {qVariant === "multi-step" && qStep < totalSteps - 1 ? (
                      <Button
                        size="xs"
                        disabled={qDisabled}
                        onClick={() => setQStep((s) => Math.min(totalSteps - 1, s + 1))}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        size="xs"
                        disabled={qDisabled}
                        onClick={() => setQSubmitted(true)}
                      >
                        Submit
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #47 RADIO GROUP */}
      {show("radio-group") && (
        <ComponentDocCard
          id="radio-group"
          name="Radio Group"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={radioVariant}
                options={[
                  { value: "cards", label: "Cards" },
                  { value: "list", label: "List" },
                  { value: "horizontal", label: "Horizontal" },
                ]}
                onChange={(v) => setRadioVariant(v as typeof radioVariant)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Invalid" checked={radioInvalid} onChange={setRadioInvalid} />
                <PlaygroundCheck label="Disabled" checked={radioDisabled} onChange={setRadioDisabled} />
              </div>
            </>
          }
        >
          {(() => {
            const options = [
              { id: "starter", title: "Des Personal", desc: "Unlimited DESIGN.md exports" },
              { id: "studio", title: "Des Team", desc: "Shared system presets & tokens" },
              { id: "enterprise", title: "Enterprise", desc: "Custom governance & SSO" },
            ];
            return (
              <div className={cn("w-full max-w-md space-y-2", radioDisabled && "opacity-45 pointer-events-none")}>
                {radioVariant === "cards" ? (
                  <div role="radiogroup" aria-label="Plan" className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    {options.slice(0, 2).map((plan) => {
                      const active = radioPlan === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={radioDisabled}
                          onClick={() => setRadioPlan(plan.id)}
                          style={{ borderWidth: "var(--border-width)" }}
                          className={cn(
                            "ds-surface p-3 rounded-box border-solid text-left cursor-pointer transition-colors",
                            radioInvalid
                              ? "border-red-500/70 ring-1 ring-inset ring-red-500/60"
                              : active
                                ? "border-foreground/60 bg-muted/40 ring-1 ring-inset ring-foreground/20"
                                : "border-foreground/15 bg-card hover:bg-muted/50"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">{plan.title}</span>
                            <span
                              className={cn(
                                "h-4 w-4 rounded-full ring-1 ring-inset flex items-center justify-center shrink-0 transition-colors",
                                radioInvalid
                                  ? "ring-red-500"
                                  : active
                                    ? "ring-primary"
                                    : "ring-foreground/35"
                              )}
                            >
                              {active && <span className="h-2 w-2 rounded-full bg-primary" />}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{plan.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label="Plan"
                    className={cn(
                      "text-xs",
                      radioVariant === "horizontal" ? "flex flex-wrap items-center gap-4" : "space-y-2.5"
                    )}
                  >
                    {options.map((plan) => {
                      const active = radioPlan === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={radioDisabled}
                          onClick={() => setRadioPlan(plan.id)}
                          className="flex items-start gap-2.5 text-left cursor-pointer group"
                        >
                          <span
                            className={cn(
                              "mt-0.5 h-4 w-4 rounded-full ring-1 ring-inset flex items-center justify-center shrink-0 transition-colors",
                              radioInvalid
                                ? "ring-red-500"
                                : active
                                  ? "ring-primary"
                                  : "ring-foreground/35 group-hover:ring-foreground/65"
                            )}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-primary" />}
                          </span>
                          <div>
                            <div className="font-medium text-foreground leading-tight">{plan.title}</div>
                            {radioVariant === "list" && (
                              <div className="text-[11px] text-muted-foreground mt-0.5">{plan.desc}</div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {radioInvalid && (
                  <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                    Please choose a valid plan before continuing.
                  </p>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #48 RESIZABLE */}
      {show("resizable") && (
        <ComponentDocCard
          id="resizable"
          name="Resizable"
          toolbar={
            <>
              <PlaygroundSelect
                label="Layout"
                value={resizableDir}
                options={[
                  { value: "nested", label: "Nested" },
                  { value: "horizontal", label: "Horizontal" },
                  { value: "vertical", label: "Vertical" },
                ]}
                onChange={(v) => setResizableDir(v as typeof resizableDir)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Handle" checked={resizableHandle} onChange={setResizableHandle} />
                <PlaygroundCheck label="Disabled" checked={resizableDisabled} onChange={setResizableDisabled} />
              </div>
            </>
          }
        >
          {(() => {
            const isVertical = resizableDir === "vertical";
            const startResize = (
              containerEl: HTMLDivElement | null,
              axis: "horizontal" | "vertical",
              setter: React.Dispatch<React.SetStateAction<number>>,
              e: React.PointerEvent
            ) => {
              if (resizableDisabled || !containerEl) return;
              e.preventDefault();
              const onMove = (ev: PointerEvent) => {
                const rect = containerEl.getBoundingClientRect();
                const pct =
                  axis === "horizontal"
                    ? ((ev.clientX - rect.left) / rect.width) * 100
                    : ((ev.clientY - rect.top) / rect.height) * 100;
                setter(Math.round(Math.min(80, Math.max(20, pct))));
              };
              const onUp = () => {
                window.removeEventListener("pointermove", onMove);
                window.removeEventListener("pointerup", onUp);
              };
              window.addEventListener("pointermove", onMove);
              window.addEventListener("pointerup", onUp);
            };

            const renderDivider = (
              axis: "horizontal" | "vertical",
              val: number,
              setter: React.Dispatch<React.SetStateAction<number>>,
              containerRef: React.RefObject<HTMLDivElement | null>
            ) => (
              <div
                role="separator"
                aria-orientation={axis}
                aria-valuenow={val}
                aria-valuemin={20}
                aria-valuemax={80}
                tabIndex={resizableDisabled ? -1 : 0}
                onPointerDown={(e) => startResize(containerRef.current, axis, setter, e)}
                onKeyDown={(e) => {
                  if (resizableDisabled) return;
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") setter((p) => Math.max(20, p - 5));
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") setter((p) => Math.min(80, p + 5));
                }}
                className={cn(
                  "relative bg-border flex items-center justify-center shrink-0 transition-colors hover:bg-primary/40 focus:outline-none focus-visible:bg-primary",
                  axis === "horizontal" ? "w-px cursor-col-resize" : "h-px cursor-row-resize"
                )}
              >
                {resizableHandle && (
                  <div
                    className={cn(
                      "z-10 flex items-center justify-center rounded-sm border border-border bg-muted text-muted-foreground",
                      axis === "horizontal" ? "h-4 w-3" : "h-3 w-4"
                    )}
                  >
                    <LiveIcon
                      name="grip-vertical"
                      size={10}
                      scaleWithSystem={false}
                      className={axis === "vertical" ? "rotate-90" : undefined}
                    />
                  </div>
                )}
              </div>
            );

            return (
              <div className={cn("w-full max-w-md", resizableDisabled && "opacity-45 pointer-events-none")}>
                <div
                  ref={resizableRef}
                  style={{ borderWidth: "var(--border-width)" }}
                  className={cn(
                    "ds-surface h-48 rounded-card border-solid border-foreground/15 bg-background overflow-hidden flex text-xs select-none",
                    isVertical ? "flex-col" : "flex-row"
                  )}
                >
                  <div
                    style={isVertical ? { height: `${splitPct}%` } : { width: `${splitPct}%` }}
                    className="flex items-center justify-center p-4 font-semibold text-foreground shrink-0"
                  >
                    One
                  </div>

                  {renderDivider(isVertical ? "vertical" : "horizontal", splitPct, setSplitPct, resizableRef)}

                  {resizableDir === "nested" ? (
                    <div ref={resizableNestedRef} className="flex-1 flex flex-col min-w-0 min-h-0">
                      <div
                        style={{ height: `${nestedSplitPct}%` }}
                        className="flex items-center justify-center p-4 font-semibold text-foreground shrink-0"
                      >
                        Two
                      </div>
                      {renderDivider("vertical", nestedSplitPct, setNestedSplitPct, resizableNestedRef)}
                      <div className="flex-1 flex items-center justify-center p-4 font-semibold text-foreground">
                        Three
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center p-4 font-semibold text-foreground">
                      Two
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #49 SCROLL AREA */}
      {show("scroll-area") && (
        <ComponentDocCard
          id="scroll-area"
          name="Scroll Area"
          toolbar={
            <PlaygroundSelect
              label="Orientation"
              value={scrollOrient}
              options={[
                { value: "vertical", label: "Vertical" },
                { value: "horizontal", label: "Horizontal" },
              ]}
              onChange={(v) => setScrollOrient(v as typeof scrollOrient)}
            />
          }
        >
          {scrollOrient === "vertical" ? (
            <div
              style={{ borderWidth: "var(--border-width)" }}
              className="ds-surface h-36 w-full max-w-sm overflow-y-auto rounded-box border-solid border-foreground/15 bg-card p-3 divide-y divide-border/60 text-xs"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="flex justify-between py-1.5 font-mono text-[11px]">
                  <span>v1.{i}.0-token-release</span>
                  <span className="text-muted-foreground">#{100 + i}</span>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{ borderWidth: "var(--border-width)" }}
              className="ds-surface w-full max-w-md overflow-x-auto rounded-box border-solid border-foreground/15 bg-card p-3"
            >
              <div className="flex gap-3 w-max">
                {["Obsidian", "Daylit", "Editorial", "Bauhaus", "Teenage", "Terminal"].map((name, i) => (
                  <div
                    key={name}
                    style={{ borderWidth: "var(--border-width)" }}
                    className="w-28 shrink-0 rounded-control border-solid border-foreground/10 bg-muted/40 p-2.5 space-y-1.5"
                  >
                    <div className="h-12 rounded bg-primary/15 flex items-center justify-center font-mono text-[10px] text-primary">
                      0{i + 1}
                    </div>
                    <div className="text-[11px] font-medium truncate">{name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #50 SELECT */}
      {show("select") && (
        <ComponentDocCard
          id="select"
          name="Select"
          toolbar={
            <>
              <PlaygroundSelect
                label="Size"
                value={selectSize}
                options={[
                  { value: "default", label: "Default" },
                  { value: "sm", label: "Small · sm" },
                ]}
                onChange={(v) => setSelectSize(v as typeof selectSize)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Groups" checked={selectGroups} onChange={setSelectGroups} />
                <PlaygroundCheck label="Invalid" checked={selectInvalid} onChange={setSelectInvalid} />
                <PlaygroundCheck
                  label="Disabled"
                  checked={selectDisabled}
                  onChange={(next) => {
                    setSelectDisabled(next);
                    if (next) setSelectOpen(false);
                  }}
                />
              </div>
            </>
          }
        >
          <div ref={selectRef} className={cn("relative w-full max-w-xs text-xs space-y-1.5", selectDisabled && "opacity-45 pointer-events-none")}>
            <button
              type="button"
              disabled={selectDisabled}
              aria-expanded={selectOpen}
              onClick={() => setSelectOpen((v) => !v)}
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className={cn(
                "ds-field-control w-full px-3.5 rounded-control border-solid border-foreground/15 shadow-input flex items-center justify-between font-medium cursor-pointer transition-colors",
                selectSize === "sm" ? "h-8" : "h-9",
                selectInvalid && "border-red-500 ring-2 ring-red-500/20"
              )}
            >
              <span className="truncate">{selectValue}</span>
              <LiveIcon
                name="chevron-down"
                size={14}
                scaleWithSystem={false}
                className={cn("text-muted-foreground shrink-0 transition-transform", selectOpen && "rotate-180")}
              />
            </button>
            {selectInvalid && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                Please select a timezone.
              </p>
            )}
            {selectOpen && !selectDisabled && (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="absolute left-0 right-0 top-full mt-1.5 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-1 shadow-elevated space-y-0.5 z-30 max-h-56 overflow-y-auto"
              >
                {(selectGroups
                  ? [
                      {
                        group: "North America",
                        items: ["America/New_York (EST)", "America/Los_Angeles (PST)"],
                      },
                      {
                        group: "Europe & Asia",
                        items: ["Europe/London (GMT)", "Asia/Tokyo (JST)"],
                      },
                    ]
                  : [
                      {
                        group: null,
                        items: [
                          "America/New_York (EST)",
                          "America/Los_Angeles (PST)",
                          "Europe/London (GMT)",
                          "Asia/Tokyo (JST)",
                        ],
                      },
                    ]
                ).map((section, idx) => (
                  <div key={section.group ?? idx}>
                    {section.group && (
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {section.group}
                      </div>
                    )}
                    {section.items.map((tz) => {
                      const active = selectValue === tz;
                      return (
                        <button
                          key={tz}
                          type="button"
                          onClick={() => {
                            setSelectValue(tz);
                            setSelectOpen(false);
                          }}
                          className={cn(
                            "w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between gap-2 hover:bg-muted cursor-pointer",
                            active && "bg-muted/70 font-medium"
                          )}
                        >
                          <span className="truncate">{tz}</span>
                          {active && <LiveIcon name="check" size={12} className="text-primary shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}
    </>
  );
};
