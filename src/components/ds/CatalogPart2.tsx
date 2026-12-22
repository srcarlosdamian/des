import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { cn } from "@/lib/utils";
import {
  Badge,
  ComponentDocCard,
  PlaygroundCheck,
  PlaygroundSelect,
  useOverlayFocus,
} from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { ColorInputControl } from "./ColorPickerShowcase";
import { DatePickerShowcase } from "./DatePickerShowcase";
import { DialogShowcase } from "./DialogShowcase";
import { DrawerShowcase } from "./DrawerShowcase";
import { DropdownMenuShowcase } from "./DropdownMenuShowcase";

const FRAMEWORKS = [
  "Next.js App Router",
  "Vite + React 18",
  "Astro Islands",
  "Remix / React Router",
  "TanStack Start",
];

export const CatalogPart2: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);
  const { config } = useDesignSystem();

  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
  const [collapsibleDisabled, setCollapsibleDisabled] = useState(false);
  const [collapsibleType, setCollapsibleType] = useState<"list" | "text" | "media">("list");
  const [comboOpen, setComboOpen] = useState(false);
  const [comboSearch, setComboSearch] = useState("");
  const [comboVal, setComboVal] = useState<string | null>(FRAMEWORKS[1]);
  const [comboVariant, setComboVariant] = useState<
    "basic" | "multiple" | "groups" | "custom"
  >("basic");
  const [comboMultiVals, setComboMultiVals] = useState<string[]>([
    FRAMEWORKS[0],
    FRAMEWORKS[1],
  ]);
  const [comboWithSearch, setComboWithSearch] = useState(true);
  const [comboClearable, setComboClearable] = useState(true);
  const [comboWithIcon, setComboWithIcon] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdVariant, setCmdVariant] = useState<
    "basic" | "groups" | "scrollable"
  >("groups");
  const [cmdTrigger, setCmdTrigger] = useState<
    "inline" | "button" | "search"
  >("inline");
  const [cmdShortcuts, setCmdShortcuts] = useState(true);
  const [cmdIcons, setCmdIcons] = useState(true);
  const [cmdDialogOpen, setCmdDialogOpen] = useState(false);
  const [ctxPos, setCtxPos] = useState<{ x: number; y: number } | null>(null);
  const [ctxBookmarks, setCtxBookmarks] = useState(true);
  const [ctxUrls, setCtxUrls] = useState(false);
  const [ctxPerson, setCtxPerson] = useState<"pedro" | "colm">("pedro");
  const [ctxSubOpen, setCtxSubOpen] = useState(false);
  const [ctxShortcuts, setCtxShortcuts] = useState(true);
  const [ctxIcons, setCtxIcons] = useState(true);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [hoverVariant, setHoverVariant] = useState<"profile" | "sides" | "preview">("profile");
  const [hoverSideOpen, setHoverSideOpen] = useState<null | "top" | "right" | "bottom" | "left">(null);
  const [emptyVariant, setEmptyVariant] = useState<"default" | "outline" | "avatar" | "search">("default");
  const [emptyWithActions, setEmptyWithActions] = useState(true);
  const [emptyQuery, setEmptyQuery] = useState("tokens-v3");
  const [otp, setOtp] = useState(["4", "8", "2", "9", "", ""]);
  const [comboDisabled, setComboDisabled] = useState(false);
  const [comboInvalid, setComboInvalid] = useState(false);

  const comboRef = useRef<HTMLDivElement>(null);
  const cmdSearchRef = useRef<HTMLDivElement>(null);
  const cmdInputRef = useRef<HTMLInputElement>(null);
  const cmdOverlayRef = useOverlayFocus(
    cmdDialogOpen && cmdTrigger === "button",
    () => setCmdDialogOpen(false),
    cmdInputRef
  );

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (comboOpen && !comboRef.current?.contains(target)) setComboOpen(false);
      if (cmdDialogOpen && cmdTrigger === "search" && !cmdSearchRef.current?.contains(target)) {
        setCmdDialogOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setComboOpen(false);
        setCmdDialogOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [comboOpen, cmdDialogOpen, cmdTrigger]);
  const [inputRequired, setInputRequired] = useState(true);
  const [inputStatus, setInputStatus] = useState<"default" | "focus" | "invalid" | "disabled">("default");
  const [inputVariant, setInputVariant] = useState<"text" | "color" | "group" | "otp">("text");
  const [inputWithIcon, setInputWithIcon] = useState(true);
  const [inputWithLabel, setInputWithLabel] = useState(true);
  const [inputWithHelper, setInputWithHelper] = useState(true);
  const [inputInlineButton, setInputInlineButton] = useState(true);
  const [groupComment, setGroupComment] = useState("");
  const [groupCopied, setGroupCopied] = useState(false);
  const [itemVariant, setItemVariant] = useState<"default" | "outline" | "muted">("outline");
  const [itemSize, setItemSize] = useState<"default" | "sm" | "xs">("default");
  const [itemMedia, setItemMedia] = useState<"icon" | "avatar" | "image" | "none">("icon");
  const [itemGroup, setItemGroup] = useState(true);
  const [itemAsLink, setItemAsLink] = useState(false);

  return (
    <>
      {/* #18 COLLAPSIBLE */}
      {show("collapsible") && (
        <ComponentDocCard
          id="collapsible"
          name="Collapsible"
          toolbar={
            <>
              <PlaygroundSelect
                label="Type"
                value={collapsibleType}
                options={[
                  { value: "list", label: "List" },
                  { value: "text", label: "Text · Show more" },
                  { value: "media", label: "Media · Image" },
                ]}
                onChange={(v) => setCollapsibleType(v as typeof collapsibleType)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Open"
                  checked={collapsibleOpen}
                  onChange={setCollapsibleOpen}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={collapsibleDisabled}
                  onChange={setCollapsibleDisabled}
                />
              </div>
            </>
          }
        >
          <div className={cn("w-full", collapsibleDisabled && "opacity-45 pointer-events-none")}>
          {collapsibleType === "list" && (
            <div className="space-y-2 text-xs w-full max-w-sm">
              <div className="flex items-center justify-between px-3 py-2 rounded-control bg-muted">
                <span className="font-medium">@des/core exports 3 tokens</span>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => setCollapsibleOpen((v) => !v)}
                  aria-label="Toggle collapsible"
                >
                  <LiveIcon name="chevrons-up-down" size={14} />
                </Button>
              </div>
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="px-3 py-1.5 rounded-control border-solid border-foreground/15 bg-card font-mono text-[11px]"
              >
                --primary: hsl(var(--primary))
              </div>
              {collapsibleOpen && (
                <div className="space-y-1.5">
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="px-3 py-1.5 rounded-control border-solid border-foreground/15 bg-card font-mono text-[11px]"
                  >
                    --secondary: hsl(var(--secondary))
                  </div>
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="px-3 py-1.5 rounded-control border-solid border-foreground/15 bg-card font-mono text-[11px]"
                  >
                    --radius: var(--radius)
                  </div>
                </div>
              )}
            </div>
          )}

          {collapsibleType === "text" && (
            <div
              style={{ borderWidth: "var(--border-width)" }}
              className="w-full max-w-sm rounded-box bg-card border-solid border-foreground/15 p-4 text-xs space-y-2"
            >
              <div className="font-semibold text-foreground">Design System Tokens</div>
              <p className="text-muted-foreground leading-relaxed">
                Semantic CSS variables keep colors, borders, and typography consistent across light and dark surfaces.
                {collapsibleOpen &&
                  " When exported to DESIGN.md, all 11 chromatic stops and radius rules are preserved for your team."}
              </p>
              <button
                type="button"
                onClick={() => setCollapsibleOpen((v) => !v)}
                className="text-[11px] font-medium text-primary hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span>{collapsibleOpen ? "Show less" : "Show more"}</span>
                <LiveIcon
                  name="chevron-down"
                  size={12}
                  className={cn("transition-transform", collapsibleOpen && "rotate-180")}
                />
              </button>
            </div>
          )}

          {collapsibleType === "media" && (
            <div
              style={{ borderWidth: "var(--border-width)" }}
              className="w-full max-w-sm rounded-box bg-card border-solid border-foreground/15 p-3.5 text-xs space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-foreground">Preview attachment</div>
                  <div className="text-[11px] text-muted-foreground">
                    Click to expand or collapse media.
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCollapsibleOpen((v) => !v)}
                >
                  {collapsibleOpen ? "Hide" : "Show"}
                </Button>
              </div>
              {collapsibleOpen && (
                <div className="h-28 w-full rounded-control bg-muted flex items-center justify-center">
                  <LiveIcon name="image" size={20} className="text-muted-foreground/60" />
                </div>
              )}
            </div>
          )}
          </div>
        </ComponentDocCard>
      )}

      {/* #19 COMBOBOX */}
      {show("combobox") && (
        <ComponentDocCard
          id="combobox"
          name="Combobox"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={comboVariant}
                options={[
                  { value: "basic", label: "Basic" },
                  { value: "multiple", label: "Multiple" },
                  { value: "groups", label: "Groups" },
                  { value: "custom", label: "Custom items" },
                ]}
                onChange={(v) => setComboVariant(v as typeof comboVariant)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Search" checked={comboWithSearch} onChange={setComboWithSearch} />
                <PlaygroundCheck label="Clear" checked={comboClearable} onChange={setComboClearable} />
                <PlaygroundCheck label="Icon" checked={comboWithIcon} onChange={setComboWithIcon} />
                <PlaygroundCheck label="Invalid" checked={comboInvalid} onChange={setComboInvalid} />
                <PlaygroundCheck
                  label="Disabled"
                  checked={comboDisabled}
                  onChange={(next) => {
                    setComboDisabled(next);
                    if (next) setComboOpen(false);
                  }}
                />
              </div>
            </>
          }
        >
          {(() => {
            const comboItems = [
              { id: FRAMEWORKS[0], label: FRAMEWORKS[0], group: "Full-stack", desc: "SSR + Server Actions", icon: "layers" },
              { id: FRAMEWORKS[1], label: FRAMEWORKS[1], group: "Bundlers", desc: "Fast HMR & SPA", icon: "zap" },
              { id: FRAMEWORKS[2], label: FRAMEWORKS[2], group: "Content", desc: "Zero-JS by default", icon: "sparkles" },
              { id: FRAMEWORKS[3], label: FRAMEWORKS[3], group: "Full-stack", desc: "Nested routing & loaders", icon: "git-branch" },
              { id: FRAMEWORKS[4], label: FRAMEWORKS[4], group: "Full-stack", desc: "Type-safe full-stack", icon: "sliders" },
            ];
            const query = comboWithSearch ? comboSearch.trim().toLowerCase() : "";
            const filtered = comboItems.filter((item) =>
              item.label.toLowerCase().includes(query)
            );
            const hasSelection =
              comboVariant === "multiple"
                ? comboMultiVals.length > 0
                : Boolean(comboVal);

            const toggleMulti = (id: string) => {
              setComboMultiVals((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              );
            };

            const groups = Array.from(new Set(filtered.map((i) => i.group)));

            const renderOption = (item: (typeof comboItems)[number]) => {
              const selected =
                comboVariant === "multiple"
                  ? comboMultiVals.includes(item.id)
                  : comboVal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (comboVariant === "multiple") {
                      toggleMulti(item.id);
                    } else {
                      setComboVal(item.id);
                      setComboOpen(false);
                    }
                  }}
                  className={cn(
                    "w-full px-2.5 py-1.5 rounded-item text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer",
                    selected
                      ? "bg-primary-soft/70 text-foreground font-medium"
                      : "text-foreground hover:bg-accent"
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0 text-left">
                    {comboVariant === "custom" && (
                      <span className="h-6 w-6 rounded-item bg-muted flex items-center justify-center shrink-0 text-muted-foreground">
                        <LiveIcon name={item.icon} size={12} scaleWithSystem={false} />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate">{item.label}</span>
                      {comboVariant === "custom" && (
                        <span className="block text-[10px] text-muted-foreground truncate">
                          {item.desc}
                        </span>
                      )}
                    </span>
                  </span>
                  {selected && (
                    <LiveIcon name="check" size={13} className="text-primary shrink-0" />
                  )}
                </button>
              );
            };

            return (
              <div ref={comboRef} className={cn("relative w-full max-w-xs", comboDisabled && "opacity-45 pointer-events-none")}>
                <div
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className={cn(
                    "w-full min-h-9 px-3 py-1.5 rounded-control border-solid border-foreground/15 shadow-input flex items-center justify-between gap-2 transition-colors",
                    comboOpen && "border-primary ring-2 ring-primary/25",
                    comboInvalid && "border-red-500 ring-2 ring-red-500/20"
                  )}
                >
                  <div className="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
                    {comboWithIcon && (
                      <LiveIcon
                        name="layers"
                        size={14}
                        className="text-muted-foreground shrink-0"
                      />
                    )}
                    {comboVariant === "multiple" &&
                      comboMultiVals.map((val) => (
                        <span
                          key={val}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-item bg-foreground/[0.08] text-foreground text-[11px] leading-none"
                        >
                          <span>{val.split(" ")[0]}</span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMulti(val);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.stopPropagation();
                                toggleMulti(val);
                              }
                            }}
                            className="text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <LiveIcon name="x" size={10} scaleWithSystem={false} />
                          </span>
                        </span>
                      ))}
                    <input
                      type="text"
                      disabled={comboDisabled}
                      readOnly={!comboWithSearch}
                      value={
                        comboVariant === "multiple"
                          ? comboSearch
                          : comboOpen && comboWithSearch
                          ? comboSearch
                          : comboVal ?? ""
                      }
                      onFocus={() => setComboOpen(true)}
                      onClick={() => setComboOpen(true)}
                      onChange={(e) => {
                        setComboSearch(e.target.value);
                        if (!comboOpen) setComboOpen(true);
                      }}
                      placeholder={
                        comboVariant === "multiple"
                          ? comboMultiVals.length > 0
                            ? "Add..."
                            : "Select frameworks..."
                          : "Select a framework..."
                      }
                      className="flex-1 min-w-[70px] bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground cursor-text"
                    />
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {comboClearable && (hasSelection || comboSearch) && (
                      <button
                        type="button"
                        aria-label="Clear selection"
                        onClick={(e) => {
                          e.stopPropagation();
                          setComboSearch("");
                          if (comboVariant === "multiple") {
                            setComboMultiVals([]);
                          } else {
                            setComboVal(null);
                          }
                        }}
                        className="h-5 w-5 rounded-item text-muted-foreground hover:text-foreground hover:bg-accent flex items-center justify-center cursor-pointer"
                      >
                        <LiveIcon name="x" size={11} scaleWithSystem={false} />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={comboDisabled}
                      onClick={() => setComboOpen((o) => !o)}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <LiveIcon name="chevrons-up-down" size={14} />
                    </button>
                  </div>
                </div>

                {comboInvalid && (
                  <p className="mt-1.5 text-[11px] text-red-950 dark:text-red-200">
                    Please choose a supported target framework.
                  </p>
                )}

                {comboOpen && !comboDisabled && (
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="absolute left-0 right-0 top-full mt-1.5 rounded-box border-solid border-border bg-popover text-popover-foreground shadow-floating p-1.5 space-y-1 z-30"
                  >

                    {filtered.length === 0 ? (
                      <div className="py-4 text-center text-[11px] text-muted-foreground">
                        No framework found.
                      </div>
                    ) : comboVariant === "groups" ? (
                      <div className="space-y-1.5 pt-0.5">
                        {groups.map((grp) => (
                          <div key={grp} className="space-y-0.5">
                            <div className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                              {grp}
                            </div>
                            {filtered
                              .filter((i) => i.group === grp)
                              .map(renderOption)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-0.5 pt-0.5">
                        {filtered.map(renderOption)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #20 COMMAND */}
      {show("command") && (
        <ComponentDocCard
          id="command"
          name="Command"
          toolbar={
            <>
              <PlaygroundSelect
                label="Trigger"
                value={cmdTrigger}
                options={[
                  { value: "inline", label: "Inline" },
                  { value: "button", label: "Button · ⌘K" },
                  { value: "search", label: "Search bar" },
                ]}
                onChange={(v) => {
                  setCmdTrigger(v as typeof cmdTrigger);
                  setCmdDialogOpen(false);
                }}
              />
              <PlaygroundSelect
                label="Variant"
                value={cmdVariant}
                options={[
                  { value: "basic", label: "Basic" },
                  { value: "groups", label: "Groups" },
                  { value: "scrollable", label: "Scrollable" },
                ]}
                onChange={(v) => setCmdVariant(v as typeof cmdVariant)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Shortcuts" checked={cmdShortcuts} onChange={setCmdShortcuts} />
                <PlaygroundCheck label="Icons" checked={cmdIcons} onChange={setCmdIcons} />
              </div>
            </>
          }
        >
          {(() => {
            const allCommands = [
              { label: "Calendar", shortcut: "⌘C", icon: "calendar", group: "Suggestions" },
              { label: "Search Emoji", shortcut: "⌘J", icon: "smile", group: "Suggestions" },
              { label: "Calculator", shortcut: "⌘K", icon: "sliders", group: "Suggestions" },
              { label: "Profile", shortcut: "⌘P", icon: "user", group: "Settings" },
              { label: "Billing", shortcut: "⌘B", icon: "credit-card", group: "Settings" },
              { label: "Export DESIGN.md", shortcut: "⌘E", icon: "sparkles", group: "Settings" },
              { label: "Toggle Theme", shortcut: "⌘D", icon: "settings", group: "Settings" },
              { label: "Typefaces", shortcut: "⌘F", icon: "command", group: "Settings" },
            ];
            const baseList =
              cmdVariant === "scrollable" ? allCommands : allCommands.slice(0, 6);
            const filtered = baseList.filter((i) =>
              i.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
            );
            const groups = Array.from(new Set(filtered.map((i) => i.group)));

            const renderPalette = (inDialog = false) => (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className={cn(
                  "w-full max-w-md rounded-card border-solid border-border bg-popover text-popover-foreground overflow-hidden text-xs",
                  inDialog ? "shadow-elevated" : "shadow-card"
                )}
              >
                <div className="flex items-center gap-2 px-3 h-9 border-b border-border/70">
                  <LiveIcon name="search" size={14} className="text-muted-foreground shrink-0" />
                  <input
                    ref={inDialog && cmdTrigger === "button" ? cmdInputRef : undefined}
                    type="text"
                    value={cmdQuery}
                    onChange={(e) => setCmdQuery(e.target.value)}
                    placeholder="Type a command or search..."
                    className="w-full bg-transparent outline-none text-xs placeholder:text-muted-foreground"
                  />
                  {cmdQuery ? (
                    <button
                      type="button"
                      onClick={() => setCmdQuery("")}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <LiveIcon name="x" size={12} scaleWithSystem={false} />
                    </button>
                  ) : (
                    <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      ⌘K
                    </kbd>
                  )}
                </div>

                <div
                  className={cn(
                    "p-1.5",
                    cmdVariant === "scrollable" && "max-h-44 overflow-y-auto"
                  )}
                >
                  {filtered.length === 0 ? (
                    <div className="py-6 text-center text-[11px] text-muted-foreground">
                      No results found.
                    </div>
                  ) : cmdVariant === "groups" || cmdVariant === "scrollable" ? (
                    <div className="space-y-1.5">
                      {groups.map((grp, gIdx) => (
                        <div
                          key={grp}
                          className={cn(
                            "space-y-0.5",
                            gIdx > 0 && "pt-1 border-t border-border/50"
                          )}
                        >
                          <div className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                            {grp}
                          </div>
                          {filtered
                            .filter((i) => i.group === grp)
                            .map((item) => (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => {
                                  toast.info(`Executed: ${item.label}`);
                                  if (inDialog) setCmdDialogOpen(false);
                                }}
                                className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                              >
                                <span className="flex items-center gap-2">
                                  {cmdIcons && (
                                    <LiveIcon
                                      name={item.icon}
                                      size={14}
                                      className="text-muted-foreground"
                                    />
                                  )}
                                  <span>{item.label}</span>
                                </span>
                                {cmdShortcuts && (
                                  <kbd className="font-mono text-[10px] text-muted-foreground">
                                    {item.shortcut}
                                  </kbd>
                                )}
                              </button>
                            ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {filtered.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            toast.info(`Executed: ${item.label}`);
                            if (inDialog) setCmdDialogOpen(false);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            {cmdIcons && (
                              <LiveIcon
                                name={item.icon}
                                size={14}
                                className="text-muted-foreground"
                              />
                            )}
                            <span>{item.label}</span>
                          </span>
                          {cmdShortcuts && (
                            <kbd className="font-mono text-[10px] text-muted-foreground">
                              {item.shortcut}
                            </kbd>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );

            const dialogOverlay =
              cmdDialogOpen &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className="fixed inset-0 z-[70] bg-black/45 ds-overlay flex items-start justify-center pt-24 p-4"
                  tabIndex={-1}
                  ref={cmdOverlayRef}
                  onClick={() => setCmdDialogOpen(false)}
                >
                  <div
                    role="dialog"
                    aria-modal="true"
                    className="w-full max-w-md"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderPalette(true)}
                  </div>
                </div>,
                document.body
              );

            const openTrigger = (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCmdDialogOpen(true)}
              >
                <LiveIcon name="search" size={13} scaleWithSystem={false} />
                <span>Open Menu</span>
                <kbd className="ml-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  ⌘K
                </kbd>
              </Button>
            );

            if (cmdTrigger === "button") {
              return (
                <>
                  {openTrigger}
                  {dialogOverlay}
                </>
              );
            }

            if (cmdTrigger === "search") {
              return (
                <div ref={cmdSearchRef} className="relative w-full max-w-md">
                  <div
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 shadow-input flex items-center gap-2 text-xs"
                  >
                    <LiveIcon name="search" size={14} className="text-muted-foreground shrink-0" />
                    <input
                      type="text"
                      value={cmdQuery}
                      onFocus={() => setCmdDialogOpen(true)}
                      onClick={() => setCmdDialogOpen(true)}
                      onChange={(e) => {
                        setCmdQuery(e.target.value);
                        if (!cmdDialogOpen) setCmdDialogOpen(true);
                      }}
                      placeholder="Search commands..."
                      className="w-full bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground"
                    />
                    <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      ⌘K
                    </kbd>
                  </div>
                  {cmdDialogOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-30">
                      {renderPalette(true)}
                    </div>
                  )}
                </div>
              );
            }

            return renderPalette(false);
          })()}
        </ComponentDocCard>
      )}

      {/* #21 CONTEXT MENU */}
      {show("context-menu") && (
        <ComponentDocCard
          id="context-menu"
          name="Context Menu"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5 w-full">
              <PlaygroundCheck label="Shortcuts" checked={ctxShortcuts} onChange={setCtxShortcuts} />
              <PlaygroundCheck label="Icons" checked={ctxIcons} onChange={setCtxIcons} />
              <Button
                variant="outline"
                size="sm"
                className="ml-auto"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setCtxPos((p) =>
                    p
                      ? null
                      : {
                          x: Math.min(rect.left, window.innerWidth - 240),
                          y: Math.min(rect.bottom + 8, window.innerHeight - 360),
                        }
                  );
                }}
              >
                {ctxPos ? "Close menu" : "Preview menu"}
              </Button>
            </div>
          }
        >
          <div
            onContextMenu={(e) => {
              e.preventDefault();
              setCtxPos({
                x: Math.min(e.clientX, window.innerWidth - 240),
                y: Math.min(e.clientY, window.innerHeight - 360),
              });
              setCtxSubOpen(false);
            }}
            onClick={() => {
              setCtxPos(null);
              setCtxSubOpen(false);
            }}
            className="relative h-56 w-full max-w-md rounded-box border border-dashed border-border bg-muted/40 flex items-center justify-center text-xs text-muted-foreground select-none cursor-context-menu"
          >
            Right-click anywhere inside this area
            {ctxPos &&
              typeof document !== "undefined" &&
              createPortal(
                <>
                  <div
                    className="fixed inset-0 z-[60]"
                    onClick={() => {
                      setCtxPos(null);
                      setCtxSubOpen(false);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setCtxPos({
                        x: Math.min(e.clientX, window.innerWidth - 240),
                        y: Math.min(e.clientY, window.innerHeight - 360),
                      });
                    }}
                  />
                  <div
                    style={{
                      left: ctxPos.x,
                      top: ctxPos.y,
                      borderWidth: "var(--border-width)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="fixed z-[70] w-56 rounded-box border-solid border-border bg-popover p-1 shadow-floating text-xs text-popover-foreground space-y-0.5"
                  >
                {[
                  { label: "Back", shortcut: "⌘[", icon: "arrow-left", disabled: false },
                  { label: "Forward", shortcut: "⌘]", icon: "arrow-right", disabled: true },
                  { label: "Reload", shortcut: "⌘R", icon: "rotate-ccw", disabled: false },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => {
                      if (item.disabled) return;
                      toast.info(item.label);
                      setCtxPos(null);
                    }}
                    className={cn(
                      "w-full px-2.5 py-1.5 rounded-item flex items-center justify-between transition-colors",
                      item.disabled
                        ? "opacity-45 pointer-events-none"
                        : "hover:bg-accent cursor-pointer"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {ctxIcons && (
                        <LiveIcon name={item.icon} size={13} className="text-muted-foreground" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    {ctxShortcuts && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {item.shortcut}
                      </span>
                    )}
                  </button>
                ))}

                {/* Submenu */}
                <div
                  className="relative"
                  onMouseEnter={() => setCtxSubOpen(true)}
                  onMouseLeave={() => setCtxSubOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setCtxSubOpen((s) => !s)}
                    className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      {ctxIcons && (
                        <LiveIcon name="sliders" size={13} className="text-muted-foreground" />
                      )}
                      <span>More Tools</span>
                    </span>
                    <LiveIcon name="chevron-right" size={13} className="text-muted-foreground" />
                  </button>
                  {ctxSubOpen && (
                    <div
                      style={{ borderWidth: "var(--border-width)" }}
                      className="absolute left-full top-0 ml-1 w-44 rounded-box border-solid border-border bg-popover p-1 shadow-floating text-xs space-y-0.5"
                    >
                      {["Save Page As...", "Create Shortcut...", "Developer Tools"].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            toast.info(sub);
                            setCtxPos(null);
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

                {/* Checkboxes */}
                <button
                  type="button"
                  onClick={() => setCtxBookmarks((v) => !v)}
                  className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Show Bookmarks</span>
                  {ctxBookmarks && (
                    <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCtxUrls((v) => !v)}
                  className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Show Full URLs</span>
                  {ctxUrls && (
                    <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                  )}
                </button>

                <div className="my-1 h-px bg-border/60" />
                <div className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  People
                </div>

                {/* Radio items */}
                {[
                  { id: "pedro" as const, name: "Pedro Duarte" },
                  { id: "colm" as const, name: "Colm Tuite" },
                ].map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setCtxPerson(person.id)}
                    className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span>{person.name}</span>
                    {ctxPerson === person.id && (
                      <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                    )}
                  </button>
                ))}

                <div className="my-1 h-px bg-border/60" />

                {/* Destructive */}
                <button
                  type="button"
                  onClick={() => {
                    toast.error("Deleted item");
                    setCtxPos(null);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-item hover:bg-red-500/10 text-red-950 dark:text-red-200 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {ctxIcons && <LiveIcon name="trash" size={13} />}
                    <span>Delete</span>
                  </span>
                  {ctxShortcuts && (
                    <span className="font-mono text-[10px] opacity-75">⌘⌫</span>
                  )}
                </button>
              </div>
                </>,
                document.body
              )}
          </div>
        </ComponentDocCard>
      )}

      {/* #22 DATA TABLE */}
      {/* #23 DATE PICKER */}
      {show("date-picker") && <DatePickerShowcase />}

      {/* #24 DIALOG */}
      {show("dialog") && <DialogShowcase />}

      {/* #26 DRAWER */}
      {show("drawer") && <DrawerShowcase />}

      {/* #27 DROPDOWN MENU */}
      {show("dropdown-menu") && <DropdownMenuShowcase />}

      {/* #28 EMPTY */}
      {show("empty") && (
        <ComponentDocCard
          id="empty"
          name="Empty"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={emptyVariant}
                options={[
                  { value: "default", label: "Default" },
                  { value: "outline", label: "Dashed Outline" },
                  { value: "avatar", label: "Avatar Group" },
                  { value: "search", label: "Search" },
                ]}
                onChange={(v) => setEmptyVariant(v as typeof emptyVariant)}
              />
              <PlaygroundCheck
                label="Actions"
                checked={emptyWithActions}
                onChange={setEmptyWithActions}
                className="ml-auto"
              />
            </>
          }
        >
          <div
            style={
              emptyVariant === "outline"
                ? { borderWidth: "max(1px, var(--border-width))" }
                : { borderWidth: "var(--border-width)" }
            }
            className={cn(
              "w-full max-w-md rounded-card p-7 text-center space-y-4 transition-colors",
              emptyVariant === "outline"
                ? "border-dashed border-foreground/20 bg-transparent"
                : "ds-surface border-solid border-foreground/15 shadow-card"
            )}
          >
            {emptyVariant === "avatar" ? (
              <div className="flex items-center justify-center -space-x-2">
                {[
                  { initials: "CD", cls: "bg-primary text-primary-foreground" },
                  { initials: "DS", cls: "bg-secondary text-secondary-foreground" },
                  { initials: "+3", cls: "bg-muted text-muted-foreground" },
                ].map((av) => (
                  <span
                    key={av.initials}
                    className={cn(
                      "h-9 w-9 rounded-full ring-2 ring-background flex items-center justify-center text-xs font-semibold",
                      av.cls
                    )}
                  >
                    {av.initials}
                  </span>
                ))}
              </div>
            ) : (
              <div className="h-10 w-10 rounded-item bg-muted mx-auto flex items-center justify-center text-muted-foreground">
                <LiveIcon
                  name={
                    emptyVariant === "outline"
                      ? "upload"
                      : emptyVariant === "search"
                      ? "search"
                      : "folder"
                  }
                  size={18}
                />
              </div>
            )}

            <div className="space-y-1">
              <h4 className="ds-heading text-sm font-semibold text-foreground">
                {emptyVariant === "outline"
                  ? "Cloud storage empty"
                  : emptyVariant === "avatar"
                  ? "No team members yet"
                  : emptyVariant === "search"
                  ? "No matching components"
                  : "No projects yet"}
              </h4>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                {emptyVariant === "outline"
                  ? "Upload assets to your workspace to sync them across presets."
                  : emptyVariant === "avatar"
                  ? "Invite collaborators to review tokens and components."
                  : emptyVariant === "search"
                  ? `No results found for "${emptyQuery || "..."}". Try another term.`
                  : "You haven't created any projects yet. Get started by creating your first one."}
              </p>
            </div>

            {emptyVariant === "search" && (
              <div className="max-w-xs mx-auto relative">
                <LiveIcon
                  name="search"
                  size={13}
                  className="text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={emptyQuery}
                  onChange={(e) => setEmptyQuery(e.target.value)}
                  placeholder="Search tokens..."
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="w-full h-8 pl-8 pr-8 rounded-control border-solid border-foreground/15 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
                {emptyQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setEmptyQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <LiveIcon name="x" size={13} />
                  </button>
                )}
              </div>
            )}

            {emptyWithActions && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {emptyVariant === "outline" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.info("Opened file picker")}
                  >
                    <LiveIcon name="upload" size={14} /> Upload files
                  </Button>
                ) : emptyVariant === "search" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEmptyQuery("")}
                  >
                    Clear search
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={() =>
                        toast.success(
                          emptyVariant === "avatar"
                            ? "Invite modal opened"
                            : "Created new project"
                        )
                      }
                    >
                      <LiveIcon name="plus" size={14} />
                      {emptyVariant === "avatar" ? "Invite members" : "Create project"}
                    </Button>
                    {emptyVariant === "default" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast.info("Imported project")}
                      >
                        Import
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #30 HOVER CARD */}
      {show("hover-card") && (
        <ComponentDocCard
          id="hover-card"
          name="Hover Card"
          toolbar={
            <PlaygroundSelect
              label="Variant"
              value={hoverVariant}
              options={[
                { value: "profile", label: "Profile" },
                { value: "sides", label: "Sides (Top / Right / Bottom / Left)" },
                { value: "preview", label: "Link Preview" },
              ]}
              onChange={(v) => {
                setHoverVariant(v as typeof hoverVariant);
                setHoverOpen(false);
                setHoverSideOpen(null);
              }}
            />
          }
        >
          {hoverVariant === "sides" ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {(["top", "right", "bottom", "left"] as const).map((dir) => {
                const posCls =
                  dir === "top"
                    ? "bottom-full left-1/2 -translate-x-1/2 mb-2"
                    : dir === "bottom"
                    ? "top-full left-1/2 -translate-x-1/2 mt-2"
                    : dir === "left"
                    ? "right-full top-1/2 -translate-y-1/2 mr-2"
                    : "left-full top-1/2 -translate-y-1/2 ml-2";
                return (
                  <div
                    key={dir}
                    className="relative inline-block"
                    onMouseEnter={() => setHoverSideOpen(dir)}
                    onMouseLeave={() => setHoverSideOpen(null)}
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="capitalize"
                      onClick={() =>
                        setHoverSideOpen((cur) => (cur === dir ? null : dir))
                      }
                    >
                      {dir}
                    </Button>
                    {hoverSideOpen === dir && (
                      <div
                        style={{ borderWidth: "var(--border-width)" }}
                        className={cn(
                          "absolute w-56 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-3 shadow-elevated text-xs space-y-1 z-30",
                          posCls
                        )}
                      >
                        <div className="font-semibold capitalize">{dir} placement</div>
                        <p className="text-[11px] text-muted-foreground">
                          Opens on hover or focus without stealing keyboard focus.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className="relative inline-block"
              onMouseEnter={() => setHoverOpen(true)}
              onMouseLeave={() => setHoverOpen(false)}
            >
              <Button
                type="button"
                variant="link"
                size="sm"
                onFocus={() => setHoverOpen(true)}
                onBlur={() => setHoverOpen(false)}
                onClick={() => setHoverOpen((v) => !v)}
                className="font-semibold"
              >
                {hoverVariant === "preview" ? "des-tokens.json" : "@des/core"}
              </Button>
              {hoverOpen && (
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="ds-pop-in absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-4 shadow-elevated text-xs space-y-2.5 z-30"
                >
                  {hoverVariant === "preview" ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-foreground">
                          des-tokens.json
                        </span>
                        <Badge variant="soft">v2.4</Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Synced design token manifest with color scales, typography,
                        radii, and surface variables.
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/60">
                        <span className="inline-flex items-center gap-1">
                          <LiveIcon name="file" size={11} /> 14.2 KB
                        </span>
                        <span>Updated 2m ago</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-mono font-bold text-xs">
                          DS
                        </div>
                        <div className="space-y-1 min-w-0">
                          <div className="font-semibold text-foreground">@des/core</div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            Configurable design system studio with live tokens and
                            DESIGN.md export.
                          </p>
                          <div className="flex items-center gap-3 pt-1 text-[10px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <LiveIcon name="calendar" size={11} /> Joined Dec 2026
                            </span>
                            <span>1.4k followers</span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #31 INPUT */}
      {show("input") && (
        <ComponentDocCard
          id="input"
          name="Input"
          toolbar={
            <>
              <PlaygroundSelect
                label="Type"
                value={inputVariant}
                options={[
                  { value: "text", label: "Text" },
                  { value: "color", label: "Color" },
                  { value: "group", label: "Group" },
                  { value: "otp", label: "OTP" },
                ]}
                onChange={(v) => setInputVariant(v as typeof inputVariant)}
              />
              <PlaygroundSelect
                label="Status"
                value={inputStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "focus", label: "Focus" },
                  { value: "invalid", label: "Invalid" },
                  { value: "disabled", label: "Disabled" },
                ]}
                onChange={(v) => setInputStatus(v as typeof inputStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Label" checked={inputWithLabel} onChange={setInputWithLabel} />
                {inputWithLabel && (
                  <PlaygroundCheck label="Required" checked={inputRequired} onChange={setInputRequired} />
                )}
                <PlaygroundCheck label="Helper text" checked={inputWithHelper} onChange={setInputWithHelper} />
                {inputVariant === "text" && (
                  <PlaygroundCheck label="Leading icon" checked={inputWithIcon} onChange={setInputWithIcon} />
                )}
                {(inputVariant === "text" || inputVariant === "color") && (
                  <PlaygroundCheck label="Inline button" checked={inputInlineButton} onChange={setInputInlineButton} />
                )}
              </div>
            </>
          }
        >
          <div className="w-full max-w-md space-y-1.5">
            {inputWithLabel && (
              <label
                htmlFor={
                  inputVariant === "color"
                    ? "input-color-playground"
                    : inputVariant === "group"
                    ? "input-group-playground"
                    : inputVariant === "otp"
                    ? "input-otp-0"
                    : "input-playground"
                }
                className="text-xs font-medium text-foreground block"
              >
                {inputVariant === "color"
                  ? "Brand color"
                  : inputVariant === "group"
                  ? "Workspace URL"
                  : inputVariant === "otp"
                  ? "Verification code"
                  : "Email"}{" "}
                {inputRequired && <span className="text-red-500">*</span>}
              </label>
            )}
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              {inputVariant === "color" ? (
                <ColorInputControl id="input-color-playground" status={inputStatus} />
              ) : inputVariant === "group" ? (
                <div className="w-full space-y-3">
                  {/* 1. URL Prefix + Copy Icon Button */}
                  <div
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className={cn(
                      "input-group-shell ds-field-control flex items-center h-9 rounded-control border-solid border-foreground/15 overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 transition-colors",
                      inputStatus === "focus" && "border-primary ring-2 ring-primary/25",
                      inputStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20",
                      inputStatus === "disabled" && "opacity-45 pointer-events-none"
                    )}
                  >
                    <span className="px-3 h-full flex items-center bg-muted/70 border-r border-foreground/10 font-mono text-[11px] text-muted-foreground select-none">
                      https://
                    </span>
                    <input
                      id="input-group-playground"
                      disabled={inputStatus === "disabled"}
                      aria-invalid={inputStatus === "invalid"}
                      defaultValue="des.system/tokens"
                      className="flex-1 min-w-0 px-3 bg-transparent outline-none text-xs text-foreground"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={inputStatus === "disabled"}
                      onClick={() => {
                        setGroupCopied(true);
                        toast.success("Copied URL");
                        setTimeout(() => setGroupCopied(false), 1200);
                      }}
                      className="mr-1 shrink-0"
                      aria-label="Copy URL"
                    >
                      <LiveIcon name={groupCopied ? "check" : "copy"} size={13} />
                    </Button>
                  </div>

                  {/* 2. Search Icon + Kbd Shortcut */}
                  <div
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className={cn(
                      "input-group-shell ds-field-control flex items-center h-9 px-3 gap-2 rounded-control border-solid border-foreground/15 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 transition-colors",
                      inputStatus === "disabled" && "opacity-45 pointer-events-none"
                    )}
                  >
                    <LiveIcon name="search" size={14} className="text-muted-foreground shrink-0" />
                    <input
                      type="text"
                      disabled={inputStatus === "disabled"}
                      placeholder="Search..."
                      className="flex-1 min-w-0 bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground"
                    />
                    <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                      ⌘K
                    </kbd>
                  </div>

                  {/* 3. Textarea Group with block-end Footer */}
                  <div
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className={cn(
                      "input-group-shell ds-field-control rounded-control border-solid border-foreground/15 overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 transition-colors",
                      inputStatus === "disabled" && "opacity-45 pointer-events-none"
                    )}
                  >
                    <textarea
                      rows={2}
                      maxLength={280}
                      disabled={inputStatus === "disabled"}
                      value={groupComment}
                      onChange={(e) => setGroupComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="w-full px-3 pt-2.5 pb-1.5 bg-transparent outline-none resize-none text-xs text-foreground placeholder:text-muted-foreground"
                    />
                    <div className="px-3 pb-2 pt-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {groupComment.length}/280
                      </span>
                      <Button
                        type="button"
                        size="xs"
                        disabled={inputStatus === "disabled"}
                        onClick={() => {
                          toast.success("Comment posted");
                          setGroupComment("");
                        }}
                      >
                        Post
                      </Button>
                    </div>
                  </div>
                </div>
              ) : inputVariant === "otp" ? (
                <div
                  className={cn(
                    "flex items-center gap-1.5",
                    inputStatus === "disabled" && "opacity-45 pointer-events-none"
                  )}
                >
                  {otp.map((digit, i) => (
                    <React.Fragment key={i}>
                      {i === 3 && (
                        <span className="text-muted-foreground font-mono px-0.5">—</span>
                      )}
                      <input
                        id={i === 0 ? "input-otp-0" : undefined}
                        type="text"
                        disabled={inputStatus === "disabled"}
                        aria-invalid={inputStatus === "invalid"}
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                          setOtp((prev) => prev.map((d, idx) => (idx === i ? val : d)));
                        }}
                        aria-label={`Digit ${i + 1}`}
                        style={{
                          borderWidth: "var(--control-border-width)",
                          backgroundColor: "var(--input-bg)",
                        }}
                        className={cn(
                          "h-9 w-9 px-0 text-center font-mono text-sm font-semibold rounded-control border-solid border-foreground/15 text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
                          inputStatus === "focus" && i === 0 && "border-primary ring-2 ring-primary/25",
                          inputStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20 text-red-950 dark:text-red-200"
                        )}
                      />
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div
                  className={cn(
                    "relative flex-1 flex items-center",
                    inputStatus === "disabled" && "opacity-45 pointer-events-none"
                  )}
                >
                  {inputWithIcon && (
                    <LiveIcon
                      name="mail"
                      size={15}
                      className="text-muted-foreground absolute start-3 pointer-events-none"
                    />
                  )}
                  <input
                    id="input-playground"
                    type="email"
                    disabled={inputStatus === "disabled"}
                    aria-invalid={inputStatus === "invalid"}
                    placeholder="hello@carlosdamian.com"
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className={cn(
                      "w-full h-9 pe-3 rounded-control border-solid border-foreground/15 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
                      inputWithIcon ? "ps-9" : "ps-3",
                      inputStatus === "focus" && "border-primary ring-2 ring-primary/25",
                      inputStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20"
                    )}
                  />
                </div>
              )}
              {inputInlineButton && (
                <Button disabled={inputStatus === "disabled"}>
                  {inputVariant === "color"
                    ? "Apply"
                    : inputVariant === "group"
                    ? "Save"
                    : inputVariant === "otp"
                    ? "Verify"
                    : "Subscribe"}
                </Button>
              )}
            </div>
            {inputWithHelper && (
              <p
                className={cn(
                  "text-[11px]",
                  inputStatus === "invalid" ? "text-red-950 dark:text-red-200" : "text-muted-foreground"
                )}
              >
                {inputVariant === "color"
                  ? inputStatus === "invalid"
                    ? "Please enter a valid hex color."
                    : "Pick a color token or adjust opacity."
                  : inputVariant === "group"
                  ? inputStatus === "invalid"
                    ? "Domain slug must use lowercase letters and hyphens."
                    : "Used as the canonical identifier in DESIGN.md."
                  : inputVariant === "otp"
                  ? inputStatus === "invalid"
                    ? "Invalid verification code. Please try again."
                    : "Enter the 6-digit code sent to your email."
                  : inputStatus === "invalid"
                  ? "Please enter a valid email address."
                  : "We will never share your email with anyone else."}
              </p>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #34 ITEM */}
      {show("item") && (
        <ComponentDocCard
          id="item"
          name="Item"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={itemVariant}
                options={[
                  { value: "outline", label: "Outline" },
                  { value: "muted", label: "Muted" },
                  { value: "default", label: "Default" },
                ]}
                onChange={(v) => setItemVariant(v as typeof itemVariant)}
              />
              <PlaygroundSelect
                label="Size"
                value={itemSize}
                options={[
                  { value: "default", label: "Default" },
                  { value: "sm", label: "Small · sm" },
                  { value: "xs", label: "Extra Small · xs" },
                ]}
                onChange={(v) => setItemSize(v as typeof itemSize)}
              />
              <PlaygroundSelect
                label="Media"
                value={itemMedia}
                options={[
                  { value: "icon", label: "Icon" },
                  { value: "avatar", label: "Avatar" },
                  { value: "image", label: "Image" },
                  { value: "none", label: "None" },
                ]}
                onChange={(v) => setItemMedia(v as typeof itemMedia)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck label="Group" checked={itemGroup} onChange={setItemGroup} />
                <PlaygroundCheck label="Link" checked={itemAsLink} onChange={setItemAsLink} />
              </div>
            </>
          }
        >
          {(() => {
            const sampleItems = [
              {
                id: "verified",
                title: "Your profile has been verified",
                desc: "Security checks passed · Ready for production",
                icon: "check",
                initials: "CD",
                meta: "2m ago",
                action: "View",
              },
              {
                id: "tokens",
                title: "DESIGN.md Exporter",
                desc: "Schema v2 tokens & component anatomy",
                icon: "layers",
                initials: "DS",
                meta: "v2.4",
                action: "Sync",
              },
              {
                id: "team",
                title: "Design Systems Team",
                desc: "3 collaborators with edit access",
                icon: "users",
                initials: "TM",
                meta: "Active",
                action: "Invite",
              },
            ];
            const visible = itemGroup ? sampleItems : [sampleItems[0]];
            const sizeCls =
              itemSize === "xs"
                ? "px-2.5 py-2 gap-2"
                : itemSize === "sm"
                ? "px-3 py-2.5 gap-2.5"
                : "px-4 py-3 gap-3";
            const variantCls =
              itemVariant === "outline"
                ? "border-solid border-border bg-card"
                : itemVariant === "muted"
                ? "border-transparent bg-muted/70"
                : "border-transparent bg-transparent";

            return (
              <div
                className={cn(
                  "w-full max-w-md text-xs",
                  itemGroup && itemVariant !== "default" ? "space-y-2" : itemGroup ? "divide-y divide-border/60" : ""
                )}
              >
                {visible.map((it, idx) => {
                  const Tag = itemAsLink ? "a" : "div";
                  return (
                    <Tag
                      key={it.id}
                      href={itemAsLink ? `#item-${it.id}` : undefined}
                      onClick={(e: React.MouseEvent) => {
                        if (itemAsLink) {
                          e.preventDefault();
                          toast.info(`Opened: ${it.title}`);
                        }
                      }}
                      style={{
                        borderWidth: itemVariant === "outline" ? "var(--border-width)" : "0px",
                      }}
                      className={cn(
                        "rounded-card flex items-center justify-between transition-colors",
                        sizeCls,
                        variantCls,
                        itemAsLink && "hover:bg-accent/70 cursor-pointer"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {itemMedia === "icon" && (
                          <span className="h-8 w-8 rounded-item bg-primary-soft text-primary flex items-center justify-center shrink-0">
                            <LiveIcon name={it.icon} size={15} scaleWithSystem={false} />
                          </span>
                        )}
                        {itemMedia === "avatar" && (
                          <span
                            className={cn(
                              "h-8 w-8 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0",
                              idx === 0
                                ? "bg-primary text-primary-foreground"
                                : idx === 1
                                ? "bg-secondary text-secondary-foreground"
                                : "bg-muted text-foreground"
                            )}
                          >
                            {it.initials}
                          </span>
                        )}
                        {itemMedia === "image" && (
                          <span
                            className="h-9 w-9 rounded-item shrink-0 flex items-center justify-center text-white shadow-control"
                            style={{
                              background:
                                idx === 0
                                  ? "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))"
                                  : idx === 1
                                  ? "linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--primary)))"
                                  : "linear-gradient(135deg, hsl(var(--primary-700)), hsl(var(--primary-400)))",
                            }}
                          >
                            <LiveIcon name="music" size={14} scaleWithSystem={false} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="font-medium text-foreground truncate">{it.title}</div>
                          {itemSize !== "xs" && (
                            <div className="text-[11px] text-muted-foreground truncate">
                              {it.desc}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {itemAsLink ? (
                          <LiveIcon name="chevron-right" size={14} className="text-muted-foreground" />
                        ) : (
                          <>
                            <span className="font-mono text-[10px] text-muted-foreground hidden sm:inline">
                              {it.meta}
                            </span>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => toast.info(`${it.action}: ${it.title}`)}
                            >
                              {it.action}
                            </Button>
                          </>
                        )}
                      </div>
                    </Tag>
                  );
                })}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}
    </>
  );
};
