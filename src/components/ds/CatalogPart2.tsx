import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { cn } from "@/lib/utils";
import { Badge, ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { ColorInputControl } from "./ColorPickerShowcase";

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

  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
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
  const [sortAsc, setSortAsc] = useState(true);
  const [tableFilter, setTableFilter] = useState("");
  const [pickedDate, setPickedDate] = useState("2026-12-09");
  const [dateOpen, setDateOpen] = useState(false);
  const [dialogVariant, setDialogVariant] = useState<null | "form" | "quick">(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [otp, setOtp] = useState(["4", "8", "2", "9", "", ""]);
  const [comboDisabled, setComboDisabled] = useState(false);
  const [comboInvalid, setComboInvalid] = useState(false);
  const [dateDisabled, setDateDisabled] = useState(false);
  const [fieldStatus, setFieldStatus] = useState<"default" | "focus" | "invalid" | "disabled">("default");

  const comboRef = useRef<HTMLDivElement>(null);
  const cmdSearchRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const ddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (comboOpen && !comboRef.current?.contains(target)) setComboOpen(false);
      if (cmdDialogOpen && cmdTrigger === "search" && !cmdSearchRef.current?.contains(target)) {
        setCmdDialogOpen(false);
      }
      if (dateOpen && !dateRef.current?.contains(target)) setDateOpen(false);
      if (ddOpen && !ddRef.current?.contains(target)) setDdOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setComboOpen(false);
        setCmdDialogOpen(false);
        setDateOpen(false);
        setDdOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [comboOpen, cmdDialogOpen, cmdTrigger, dateOpen, ddOpen]);
  const [fieldRequired, setFieldRequired] = useState(true);
  const [inputStatus, setInputStatus] = useState<"default" | "focus" | "invalid" | "disabled">("default");
  const [inputVariant, setInputVariant] = useState<"text" | "color">("text");
  const [inputWithIcon, setInputWithIcon] = useState(true);
  const [inputWithLabel, setInputWithLabel] = useState(false);
  const [inputWithHelper, setInputWithHelper] = useState(false);
  const [inputInlineButton, setInputInlineButton] = useState(false);
  const [groupInvalid, setGroupInvalid] = useState(false);
  const [groupDisabled, setGroupDisabled] = useState(false);
  const [otpInvalid, setOtpInvalid] = useState(false);
  const [otpDisabled, setOtpDisabled] = useState(false);

  const tableRows = [
    { id: "DES-01", workspace: "Des Core", status: "Active", amount: 4200 },
    { id: "DES-02", workspace: "Des Cloud", status: "In Review", amount: 8950 },
    { id: "DES-03", workspace: "Des Labs", status: "Active", amount: 2600 },
    { id: "DES-04", workspace: "Des Systems", status: "Completed", amount: 12400 },
  ]
    .filter((r) => r.workspace.toLowerCase().includes(tableFilter.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount));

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
              </div>
            </>
          }
        >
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

            const dialogOverlay = cmdDialogOpen && (
              <div
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center pt-24 p-4"
                onClick={() => setCmdDialogOpen(false)}
              >
                <div
                  className="w-full max-w-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  {renderPalette(true)}
                </div>
              </div>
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
            {ctxPos && (
              <>
                <div
                  className="fixed inset-0 z-40"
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
                  className="fixed z-50 w-56 rounded-box border-solid border-border bg-popover p-1 shadow-floating text-xs text-popover-foreground space-y-0.5"
                >
                {[
                  { label: "Back", shortcut: "⌘[", icon: "arrow-left" },
                  { label: "Forward", shortcut: "⌘]", icon: "arrow-right" },
                  { label: "Reload", shortcut: "⌘R", icon: "rotate-ccw" },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      toast.info(item.label);
                      setCtxPos(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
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
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 flex items-center justify-center">
                      {ctxBookmarks && <LiveIcon name="check" size={12} className="text-primary" />}
                    </span>
                    <span>Show Bookmarks</span>
                  </span>
                  {ctxShortcuts && (
                    <span className="font-mono text-[10px] text-muted-foreground">⇧⌘B</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCtxUrls((v) => !v)}
                  className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 flex items-center justify-center">
                      {ctxUrls && <LiveIcon name="check" size={12} className="text-primary" />}
                    </span>
                    <span>Show Full URLs</span>
                  </span>
                </button>

                <div className="my-1 h-px bg-border/60" />
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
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
                    className="w-full px-2.5 py-1.5 rounded-item hover:bg-accent flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="w-3.5 flex items-center justify-center">
                      {ctxPerson === person.id && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </span>
                    <span>{person.name}</span>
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
              </>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #22 DATA TABLE */}
      {show("data-table") && (
        <ComponentDocCard id="data-table" name="Data Table">
          <div className="space-y-3 text-xs w-full max-w-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="search"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                placeholder="Filter Des team..."
                className="h-8 px-3 rounded-control border border-input bg-background text-xs w-52"
              />
              <Button
                size="xs"
                variant="outline"
                onClick={() => setSortAsc((s) => !s)}
              >
                <LiveIcon name="arrow-up-down" size={14} />
                Usage ({sortAsc ? "Asc" : "Desc"})
              </Button>
            </div>
            <div className="rounded-box border border-border overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/70 text-[11px] text-muted-foreground">
                    <th className="py-2 px-3 font-medium">ID</th>
                    <th className="py-2 px-3 font-medium">Workspace</th>
                    <th className="py-2 px-3 font-medium">Status</th>
                    <th className="py-2 px-3 font-medium text-right">Tokens</th>
                    <th className="py-2 px-3 w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {tableRows.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/40 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">
                        {row.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {row.workspace}
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge
                          variant={row.status === "Active" ? "secondary" : "muted"}
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium">
                        {row.amount.toLocaleString("en-US")}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <LiveIcon name="more-horizontal" size={14} className="text-muted-foreground inline" />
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
          id="date-picker"
          name="Date Picker"
          toolbar={
            <PlaygroundCheck
              label="Disabled"
              checked={dateDisabled}
              onChange={(next) => {
                setDateDisabled(next);
                if (next) setDateOpen(false);
              }}
            />
          }
        >
          <div
            ref={dateRef}
            className={cn(
              "relative inline-flex items-center gap-2",
              dateDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <button
              type="button"
              disabled={dateDisabled}
              onClick={() => setDateOpen((o) => !o)}
              className="inline-flex items-center justify-between gap-2.5 h-10 min-w-[200px] px-3.5 rounded-control border border-input bg-background shadow-input text-xs font-medium text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <LiveIcon name="calendar" size={14} className="text-muted-foreground" />
                <span>{pickedDate}</span>
              </span>
              <LiveIcon name="chevron-down" size={13} className="text-muted-foreground" />
            </button>

            <Badge variant="soft">Due: {pickedDate}</Badge>

            {dateOpen && !dateDisabled && (
              <div className="absolute left-0 top-full mt-1.5 w-64 rounded-box border border-border bg-popover text-popover-foreground shadow-floating p-3 z-30 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>December 2026</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPickedDate("2026-12-09");
                      setDateOpen(false);
                    }}
                    className="text-[11px] text-primary-600 dark:text-primary-300 hover:underline cursor-pointer"
                  >
                    Today
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-muted-foreground">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                    const iso = `2026-12-${String(day).padStart(2, "0")}`;
                    const selected = pickedDate === iso;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          setPickedDate(iso);
                          setDateOpen(false);
                        }}
                        className={cn(
                          "h-7 w-7 rounded-item font-mono text-[11px] flex items-center justify-center transition-colors cursor-pointer",
                          selected
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "hover:bg-muted text-foreground"
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #24 DIALOG */}
      {show("dialog") && (
        <ComponentDocCard id="dialog" name="Dialog">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="sm" onClick={() => setDialogVariant("form")}>
              Open Form Dialog
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialogVariant("quick")}
            >
              Open Quick Task Modal
            </Button>
          </div>

          {dialogVariant && (
            <div
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
              onClick={() => setDialogVariant(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-card bg-popover text-popover-foreground border border-border p-6 shadow-modal space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="ds-heading text-lg font-medium">
                      {dialogVariant === "form"
                        ? "Edit System Profile"
                        : "New Task"}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {dialogVariant === "form"
                        ? "Update workspace metadata and save changes."
                        : "Minimalist task modal with quick metadata chips."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDialogVariant(null)}
                    aria-label="Close"
                    className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground cursor-pointer"
                  >
                    <LiveIcon name="x" size={16} />
                  </button>
                </div>

                {dialogVariant === "form" ? (
                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-medium">System name</label>
                      <input
                        defaultValue={config.systemName}
                        className="w-full h-9 px-3 rounded-control border border-input bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-medium">Repository URL</label>
                      <input
                        defaultValue="https://github.com/srcarlosdamian/des"
                        className="w-full h-9 px-3 rounded-control border border-input bg-background font-mono text-[11px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <input
                      placeholder="What needs to get done?"
                      className="w-full text-base font-medium bg-transparent border-0 outline-none placeholder:text-muted-foreground"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Badge variant="soft">High Priority</Badge>
                      <Badge variant="secondary">Release v2</Badge>
                      <Badge variant="muted">Des Core</Badge>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialogVariant(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDialogVariant(null);
                      toast.success("Saved changes");
                    }}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #25 DIRECTION */}
      {show("direction") && (
        <ComponentDocCard id="direction" name="Direction">
          <div
            dir={config.direction}
            className="w-full max-w-sm flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-mono text-[10px]">
                DS
              </span>
              <div>
                <div className="font-medium text-foreground">
                  {config.direction.toUpperCase()} Layout
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {config.direction === "ltr" ? "Left-to-right flow" : "Right-to-left flow"}
                </div>
              </div>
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
              Switch to {config.direction === "ltr" ? "RTL" : "LTR"}
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #26 DRAWER */}
      {show("drawer") && (
        <ComponentDocCard id="drawer" name="Drawer">
          <Button size="sm" variant="outline" onClick={() => setDrawerOpen(true)}>
            Open Drawer
          </Button>

          {drawerOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
              onClick={() => setDrawerOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-t-2xl bg-popover border-t border-x border-border p-6 space-y-4 shadow-modal"
              >
                <div className="w-10 h-1.5 rounded-full bg-accent mx-auto" />
                <div className="text-center space-y-1">
                  <h4 className="ds-heading text-lg font-medium">
                    Des Token Sync
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Thumb-friendly bottom drawer for quick mobile actions.
                  </p>
                </div>
                <div className="flex justify-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
                    Close
                  </Button>
                  <Button size="sm" onClick={() => setDrawerOpen(false)}>
                    Sync Now
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #27 DROPDOWN MENU */}
      {show("dropdown-menu") && (
        <ComponentDocCard id="dropdown-menu" name="Dropdown Menu">
          <div ref={ddRef} className="relative inline-block">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDdOpen((o) => !o)}
            >
              <span>File actions</span>
              <LiveIcon name="chevrons-up-down" size={14} className="text-muted-foreground" />
            </Button>
            {ddOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-48 rounded-xl border border-border bg-popover p-1.5 shadow-floating text-xs space-y-0.5 z-30">
                <button
                  type="button"
                  onClick={() => {
                    setDdOpen(false);
                    toast.success("Duplicated preset");
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-muted flex items-center gap-2 cursor-pointer"
                >
                  <LiveIcon name="copy" size={14} className="text-muted-foreground" />
                  <span>Duplicate preset</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDdOpen(false);
                    toast.info("Opened contrast audit");
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-muted flex items-center gap-2 cursor-pointer"
                >
                  <LiveIcon name="eye" size={14} className="text-muted-foreground" />
                  <span>Audit contrast</span>
                </button>
                <div className="my-1 border-t border-border/60" />
                <button
                  type="button"
                  onClick={() => setDdOpen(false)}
                  className="w-full px-2.5 py-1.5 rounded-md hover:bg-red-500/10 text-red-600 flex items-center gap-2 cursor-pointer"
                >
                  <LiveIcon name="trash" size={14} />
                  <span>Archive</span>
                </button>
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #28 EMPTY */}
      {show("empty") && (
        <ComponentDocCard id="empty" name="Empty">
          <div className="py-3 text-center space-y-2.5">
            <div className="h-9 w-9 rounded-item bg-muted mx-auto flex items-center justify-center text-muted-foreground">
              <LiveIcon name="inbox" size={16} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-semibold text-foreground">
                No archived items
              </h4>
              <p className="text-[11px] text-muted-foreground">
                Create your first reusable block to populate this list.
              </p>
            </div>
            <Button size="xs" onClick={() => toast.success("Started creation flow")}>
              <LiveIcon name="plus" size={14} /> Create item
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #29 FIELD */}
      {show("field") && (
        <ComponentDocCard
          id="field"
          name="Field"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={fieldStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "focus", label: "Focus" },
                  { value: "invalid", label: "Invalid" },
                  { value: "disabled", label: "Disabled" },
                ]}
                onChange={(v) => setFieldStatus(v as typeof fieldStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5">
                <PlaygroundCheck label="Required" checked={fieldRequired} onChange={setFieldRequired} />
                <PlaygroundCheck
                  label="Invalid"
                  checked={fieldStatus === "invalid"}
                  onChange={(next) => setFieldStatus(next ? "invalid" : "default")}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={fieldStatus === "disabled"}
                  onChange={(next) => setFieldStatus(next ? "disabled" : "default")}
                />
              </div>
            </>
          }
        >
          <div
            className={cn(
              "space-y-1.5 text-xs w-full max-w-sm",
              fieldStatus === "disabled" && "opacity-45 pointer-events-none"
            )}
          >
            <label htmlFor="demo-field" className="font-medium text-foreground block">
              System slug {fieldRequired && <span className="text-red-500">*</span>}
            </label>
            <input
              id="demo-field"
              disabled={fieldStatus === "disabled"}
              defaultValue="des-design-system"
              aria-invalid={fieldStatus === "invalid"}
              className={cn(
                "w-full h-10 px-3.5 rounded-control border border-input bg-background font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring",
                fieldStatus === "focus" && "ring-2 ring-ring",
                fieldStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20"
              )}
            />
            {fieldStatus === "invalid" ? (
              <p className="text-[11px] text-red-950 dark:text-red-200">
                Slug must contain only lowercase letters, numbers, and hyphens.
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Used as the canonical identifier in <code className="font-mono">DESIGN.md</code>.
              </p>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #30 HOVER CARD */}
      {show("hover-card") && (
        <ComponentDocCard id="hover-card" name="Hover Card">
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
              @des/core
            </button>
            {hoverOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 rounded-card border border-border bg-popover p-3.5 shadow-floating text-xs space-y-1.5 z-30">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-mono font-bold text-[10px]">
                    Des
                  </div>
                  <div>
                    <div className="font-semibold">Des Design System</div>
                    <div className="text-[10px] text-muted-foreground">Updated Dec 2026</div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Configurable design system with native DESIGN.md export.
                </p>
              </div>
            )}
          </div>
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
              <div className="flex flex-wrap items-center gap-3.5">
                <PlaygroundCheck label="Label" checked={inputWithLabel} onChange={setInputWithLabel} />
                <PlaygroundCheck label="Helper text" checked={inputWithHelper} onChange={setInputWithHelper} />
                {inputVariant === "text" && (
                  <PlaygroundCheck label="Leading icon" checked={inputWithIcon} onChange={setInputWithIcon} />
                )}
                <PlaygroundCheck label="Inline button" checked={inputInlineButton} onChange={setInputInlineButton} />
                <PlaygroundCheck
                  label="Invalid"
                  checked={inputStatus === "invalid"}
                  onChange={(next) => setInputStatus(next ? "invalid" : "default")}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={inputStatus === "disabled"}
                  onChange={(next) => setInputStatus(next ? "disabled" : "default")}
                />
              </div>
            </>
          }
        >
          <div className="w-full max-w-md space-y-1.5">
            {inputWithLabel && (
              <label
                htmlFor={inputVariant === "color" ? "input-color-playground" : "input-playground"}
                className="text-xs font-medium text-foreground block"
              >
                {inputVariant === "color" ? "Brand color" : "Email"}
              </label>
            )}
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              {inputVariant === "color" ? (
                <ColorInputControl id="input-color-playground" status={inputStatus} />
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
                      className="text-muted-foreground absolute left-3 pointer-events-none"
                    />
                  )}
                  <input
                    id="input-playground"
                    type="email"
                    disabled={inputStatus === "disabled"}
                    aria-invalid={inputStatus === "invalid"}
                    placeholder="team@des.system"
                    style={{ borderWidth: "var(--control-border-width)" }}
                    className={cn(
                      "w-full h-9 pr-3 rounded-control border-solid border-foreground/15 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors",
                      config.borderMode === "none" || config.borderMode === "surfaces"
                        ? "bg-foreground/[0.045] dark:bg-white/[0.06]"
                        : config.borderMode === "all"
                        ? "bg-foreground/[0.03] dark:bg-white/[0.04]"
                        : "bg-background",
                      inputWithIcon ? "pl-9" : "pl-3",
                      inputStatus === "focus" && "border-primary ring-2 ring-primary/25",
                      inputStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20"
                    )}
                  />
                </div>
              )}
              {inputInlineButton && (
                <Button disabled={inputStatus === "disabled"}>
                  {inputVariant === "color" ? "Apply" : "Subscribe"}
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
                  : inputStatus === "invalid"
                  ? "Please enter a valid email address."
                  : "We will never share your email with anyone else."}
              </p>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #32 INPUT GROUP */}
      {show("input-group") && (
        <ComponentDocCard
          id="input-group"
          name="Input Group"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5">
              <PlaygroundCheck label="Invalid" checked={groupInvalid} onChange={setGroupInvalid} />
              <PlaygroundCheck label="Disabled" checked={groupDisabled} onChange={setGroupDisabled} />
            </div>
          }
        >
          <div
            className={cn(
              "space-y-2.5 text-xs w-full max-w-md",
              groupDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <div
              className={cn(
                "input-group-shell flex items-center h-10 rounded-control border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring",
                groupInvalid && "border-red-500 ring-2 ring-red-500/20"
              )}
            >
              <span className="px-3 h-full flex items-center bg-muted border-r border-border font-mono text-[11px] text-muted-foreground">
                https://
              </span>
              <input
                disabled={groupDisabled}
                defaultValue="des.system/tokens"
                className="flex-1 px-3 bg-transparent outline-none text-xs"
              />
              <button
                type="button"
                disabled={groupDisabled}
                onClick={() => toast.success("Copied URL")}
                className="px-2.5 h-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer flex items-center justify-center"
                aria-label="Copy URL"
              >
                <LiveIcon name="link" size={14} />
              </button>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #33 INPUT OTP */}
      {show("input-otp") && (
        <ComponentDocCard
          id="input-otp"
          name="Input OTP"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5">
              <PlaygroundCheck label="Invalid" checked={otpInvalid} onChange={setOtpInvalid} />
              <PlaygroundCheck label="Disabled" checked={otpDisabled} onChange={setOtpDisabled} />
            </div>
          }
        >
          <div
            className={cn(
              "flex items-center justify-center gap-1.5",
              otpDisabled && "opacity-45 pointer-events-none"
            )}
          >
            {otp.map((digit, i) => (
              <React.Fragment key={i}>
                {i === 3 && <span className="text-muted-foreground font-mono px-0.5">—</span>}
                <input
                  type="text"
                  disabled={otpDisabled}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                    setOtp((prev) => prev.map((d, idx) => (idx === i ? val : d)));
                  }}
                  aria-label={`Digit ${i + 1}`}
                  className={cn(
                    "h-10 w-9 text-center font-mono text-sm font-semibold rounded-item border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring",
                    otpInvalid && "border-red-500 ring-2 ring-red-500/20 text-red-950 dark:text-red-200"
                  )}
                />
              </React.Fragment>
            ))}
          </div>
        </ComponentDocCard>
      )}

      {/* #34 ITEM */}
      {show("item") && (
        <ComponentDocCard id="item" name="Item">
          <div className="divide-y divide-border/60 text-xs w-full max-w-md">
            {[
              { title: "DESIGN.md Exporter", sub: "Schema v2 ready for AI coding agents", badge: "Ready" },
              { title: "Typography Engine", sub: "Google Fonts + Fontshare ITF + Open Foundries", badge: "2,200+" },
            ].map((it) => (
              <div key={it.title} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-item bg-muted flex items-center justify-center shrink-0">
                    <LiveIcon name="folder" size={14} className="text-foreground" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">{it.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{it.sub}</div>
                  </div>
                </div>
                <Badge variant="secondary">{it.badge}</Badge>
              </div>
            ))}
          </div>
        </ComponentDocCard>
      )}
    </>
  );
};
