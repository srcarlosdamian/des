import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

export const CatalogPart4: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sliderVal, setSliderVal] = useState(72);
  const [switchStates, setSwitchStates] = useState({ zeroShadow: true, autoDark: false });
  const [tabVal, setTabVal] = useState<"preview" | "tokens" | "usage">("preview");
  const [boldOn, setBoldOn] = useState(true);
  const [alignVal, setAlignVal] = useState<"left" | "center" | "right">("left");
  const [tipVisible, setTipVisible] = useState(false);
  const [traceExpanded, setTraceExpanded] = useState(true);
  const [sliderDisabled, setSliderDisabled] = useState(false);
  const [switchDisabled, setSwitchDisabled] = useState(false);
  const [tabsWithIcons, setTabsWithIcons] = useState(true);
  const [tabsDisabled, setTabsDisabled] = useState(false);
  const [textareaStatus, setTextareaStatus] = useState<"default" | "focus" | "invalid" | "disabled">("default");
  const [toggleDisabled, setToggleDisabled] = useState(false);
  const [toggleGroupDisabled, setToggleGroupDisabled] = useState(false);

  return (
    <>
      {/* #51 SEPARATOR */}
      {show("separator") && (
        <ComponentDocCard id="separator" name="Separator">
          <div className="space-y-3 text-xs w-full max-w-sm">
            <div>
              <div className="font-semibold text-foreground">Des System Primitives</div>
              <div className="text-muted-foreground">Clean token architecture for AI workflows.</div>
            </div>
            <div className="h-px w-full bg-border" />
            <div className="flex items-center gap-3 h-4 text-[11px] font-mono text-muted-foreground">
              <span>Tokens</span>
              <span className="h-full w-px bg-border" />
              <span>Components</span>
              <span className="h-full w-px bg-border" />
              <span>DESIGN.md</span>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #52 SHEET */}
      {show("sheet") && (
        <ComponentDocCard id="sheet" name="Sheet">
          <Button size="sm" variant="outline" onClick={() => setSheetOpen(true)}>
            <LiveIcon name="panel-right" size={16} /> Open Sheet
          </Button>

          {sheetOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end"
              onClick={() => setSheetOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm h-full bg-popover border-l border-border p-6 flex flex-col justify-between shadow-modal"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <h4 className="ds-heading text-lg font-medium">
                      Property Inspector
                    </h4>
                      <button
                        type="button"
                        onClick={() => setSheetOpen(false)}
                        aria-label="Close"
                        className="h-7 w-7 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                      >
                        <LiveIcon name="x" size={16} />
                      </button>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Side-docked overlay ideal for detailed editors, filters, and activity logs without leaving the current page.
                  </p>
                </div>
                <Button onClick={() => setSheetOpen(false)}>Save & Close</Button>
              </div>
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #53 SIDEBAR */}
      {show("sidebar") && (
        <ComponentDocCard id="sidebar" name="Sidebar">
          <div className="rounded-box bg-sidebar p-3 space-y-1 text-xs w-full max-w-[240px]">
            <span className="font-mono text-[10px] text-muted-foreground block px-2 pb-1">
              Des Workspace
            </span>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-primary-soft text-foreground font-medium">
              <LiveIcon name="grid" size={14} />
              <span>Overview</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground">
              <LiveIcon name="layers" size={14} />
              <span>Des Tokens</span>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-muted-foreground hover:text-foreground">
              <LiveIcon name="settings" size={14} />
              <span>Settings</span>
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #54 SKELETON */}
      {show("skeleton") && (
        <ComponentDocCard id="skeleton" name="Skeleton">
          <div className="flex items-center gap-3 w-full max-w-sm">
            <div className="h-10 w-10 rounded-full bg-accent animate-pulse shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-3/5 rounded bg-accent animate-pulse" />
              <div className="h-3 w-2/5 rounded bg-muted animate-pulse" />
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #55 SLIDER */}
      {show("slider") && (
        <ComponentDocCard
          id="slider"
          name="Slider"
          toolbar={
            <PlaygroundCheck label="Disabled" checked={sliderDisabled} onChange={setSliderDisabled} />
          }
        >
          <div
            className={cn(
              "space-y-2 text-xs w-full max-w-sm",
              sliderDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <div className="flex justify-between">
              <span className="font-medium">Output level</span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {sliderVal}%
              </span>
            </div>
            <input
              type="range"
              disabled={sliderDisabled}
              min={0}
              max={100}
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              aria-label="Output level"
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>
        </ComponentDocCard>
      )}

      {/* #56 SPINNER */}
      {show("spinner") && (
        <ComponentDocCard id="spinner" name="Spinner">
          <div className="flex flex-wrap items-center gap-4">
            <LiveIcon name="loader" size={16} className="animate-spin text-muted-foreground" />
            <LiveIcon name="loader" size={20} className="animate-spin text-primary-600" />
            <Button size="sm" disabled>
              <LiveIcon name="loader" size={14} className="animate-spin" />
              Compiling…
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #57 SWITCH */}
      {show("switch") && (
        <ComponentDocCard
          id="switch"
          name="Switch"
          toolbar={
            <PlaygroundCheck label="Disabled" checked={switchDisabled} onChange={setSwitchDisabled} />
          }
        >
          <div
            className={cn(
              "space-y-3 text-xs w-full max-w-xs",
              switchDisabled && "opacity-45 pointer-events-none"
            )}
          >
            {[
              { key: "zeroShadow" as const, label: "Flat Zero-Shadow Mode" },
              { key: "autoDark" as const, label: "Sync theme with OS preference" },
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
                      on ? "bg-primary" : "bg-accent"
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-background shadow-control transition-transform ${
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
        <ComponentDocCard id="table" name="Table">
          <table className="w-full max-w-lg text-xs text-left">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-2 font-medium">Token</th>
                <th className="pb-2 font-medium">Primary usage</th>
                <th className="pb-2 font-medium text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              <tr>
                <td className="py-2 font-mono text-[11px]">--radius</td>
                <td className="py-2">Buttons, Inputs, Selects</td>
                <td className="py-2 text-right font-mono">var(--radius)</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-[11px]">--radius-card</td>
                <td className="py-2">Cards, Dialogs, Popovers</td>
                <td className="py-2 text-right font-mono">var(--radius-card)</td>
              </tr>
            </tbody>
          </table>
        </ComponentDocCard>
      )}

      {/* #59 TABS */}
      {show("tabs") && (
        <ComponentDocCard
          id="tabs"
          name="Tabs"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5">
              <PlaygroundCheck label="Icons" checked={tabsWithIcons} onChange={setTabsWithIcons} />
              <PlaygroundCheck label="Disabled" checked={tabsDisabled} onChange={setTabsDisabled} />
            </div>
          }
        >
          <div
            className={cn(
              "space-y-3 text-xs w-full max-w-md",
              tabsDisabled && "opacity-45 pointer-events-none"
            )}
          >
            <div className="inline-flex p-1 rounded-item bg-muted gap-1">
              {(
                [
                  { id: "preview", label: "Preview", icon: "eye" },
                  { id: "tokens", label: "Tokens", icon: "layers" },
                  { id: "usage", label: "Spec", icon: "terminal" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={tabsDisabled}
                  onClick={() => setTabVal(t.id)}
                  className={`px-3 py-1 rounded-sm font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    tabVal === t.id
                      ? "bg-background text-foreground shadow-control"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tabsWithIcons && <LiveIcon name={t.icon} size={13} />}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
            <div className="p-3 rounded-box bg-muted/50 text-muted-foreground">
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
              <div className="flex flex-wrap items-center gap-3.5">
                <PlaygroundCheck
                  label="Invalid"
                  checked={textareaStatus === "invalid"}
                  onChange={(next) => setTextareaStatus(next ? "invalid" : "default")}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={textareaStatus === "disabled"}
                  onChange={(next) => setTextareaStatus(next ? "disabled" : "default")}
                />
              </div>
            </>
          }
        >
          <textarea
            disabled={textareaStatus === "disabled"}
            aria-invalid={textareaStatus === "invalid"}
            defaultValue="Build a clean project overview screen using flat bg-muted cards and compact primary actions."
            className={cn(
              "w-full max-w-md min-h-[84px] px-3.5 py-2.5 rounded-box border border-input bg-background text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring",
              textareaStatus === "focus" && "ring-2 ring-ring",
              textareaStatus === "invalid" && "border-red-500 ring-2 ring-red-500/20",
              textareaStatus === "disabled" && "opacity-45 pointer-events-none"
            )}
          />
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
              Success Toast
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
              With Description
            </Button>
            <Button
              size="xs"
              variant="outline"
              onClick={() => toast.error("Low contrast warning")}
            >
              Error Toast
            </Button>
          </div>
        </ComponentDocCard>
      )}

      {/* #62 TOGGLE */}
      {show("toggle") && (
        <ComponentDocCard
          id="toggle"
          name="Toggle"
          toolbar={
            <PlaygroundCheck label="Disabled" checked={toggleDisabled} onChange={setToggleDisabled} />
          }
        >
          <div className={cn("flex items-center gap-2", toggleDisabled && "opacity-45 pointer-events-none")}>
            <button
              type="button"
              disabled={toggleDisabled}
              aria-pressed={boldOn}
              onClick={() => setBoldOn((b) => !b)}
              className={`h-9 px-3 rounded-control border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                boldOn
                  ? "bg-primary-soft border-primary/40 text-foreground"
                  : "bg-background border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <LiveIcon name="bold" size={14} />
              <span>Bold ({boldOn ? "On" : "Off"})</span>
            </button>
          </div>
        </ComponentDocCard>
      )}

      {/* #63 TOGGLE GROUP */}
      {show("toggle-group") && (
        <ComponentDocCard
          id="toggle-group"
          name="Toggle Group"
          toolbar={
            <PlaygroundCheck
              label="Disabled"
              checked={toggleGroupDisabled}
              onChange={setToggleGroupDisabled}
            />
          }
        >
          <div
            className={cn(
              "inline-flex p-1 rounded-item border border-border bg-muted/50 gap-1",
              toggleGroupDisabled && "opacity-45 pointer-events-none"
            )}
          >
            {[
              { id: "left" as const, icon: "align-left", label: "Align left" },
              { id: "center" as const, icon: "align-center", label: "Align center" },
              { id: "right" as const, icon: "align-right", label: "Align right" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={toggleGroupDisabled}
                aria-label={item.label}
                onClick={() => setAlignVal(item.id)}
                className={`h-7 w-8 rounded flex items-center justify-center cursor-pointer transition-all ${
                  alignVal === item.id
                    ? "bg-background text-foreground shadow-control"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LiveIcon name={item.icon} size={14} />
              </button>
            ))}
          </div>
        </ComponentDocCard>
      )}

      {/* #64 TOOLTIP */}
      {show("tooltip") && (
        <ComponentDocCard id="tooltip" name="Tooltip">
          <div className="relative inline-flex items-center justify-center py-2">
            <button
              type="button"
              onMouseEnter={() => setTipVisible(true)}
              onMouseLeave={() => setTipVisible(false)}
              onFocus={() => setTipVisible(true)}
              onBlur={() => setTipVisible(false)}
              className="h-9 px-3.5 rounded-control bg-muted hover:bg-accent text-xs font-medium cursor-pointer"
            >
              Hover to preview tooltip
            </button>
            {tipVisible && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground text-background px-2.5 py-1 text-[11px] font-medium shadow-raised">
                Quick action · ⌘T
              </div>
            )}
          </div>
        </ComponentDocCard>
      )}

      {/* #65 TRACE */}
      {show("trace") && (
        <ComponentDocCard id="trace" name="Trace">
          <div className="w-full max-w-md rounded-box border border-border bg-muted/50 p-3 space-y-2 text-xs">
            <button
              type="button"
              onClick={() => setTraceExpanded((e) => !e)}
              className="w-full flex items-center justify-between font-medium cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <LiveIcon name="cpu" size={14} className="text-primary-600" />
                <span>Agent Execution · 3 steps completed</span>
              </span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                820ms
              </span>
            </button>

            {traceExpanded && (
              <div className="pl-4 border-l border-border space-y-1.5 pt-1 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <LiveIcon name="check-circle" size={12} className="text-emerald-600" />
                    read_file("DESIGN.md")
                  </span>
                  <span className="text-muted-foreground">45ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <LiveIcon name="check-circle" size={12} className="text-emerald-600" />
                    apply_tokens("primary-50..950")
                  </span>
                  <span className="text-muted-foreground">210ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-foreground">
                    <LiveIcon name="terminal" size={12} className="text-primary-600" />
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
