import React, { useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Button,
  type ButtonProps,
  type SimulatedControlState,
} from "@/components/ui/button";
import {
  useDesignSystem,
  type ButtonFillStyle,
} from "@/context/DesignSystemContext";
import { copyToClipboard } from "@/lib/utils";
import {
  Badge,
  ComponentDocCard,
  PlaygroundCheck,
  PlaygroundSelect,
} from "./DSShared";
import { LiveIcon } from "./LiveIcon";

export const CatalogPart1: React.FC<{ visibleIds: Set<string> }> = ({ visibleIds }) => {
  const show = (id: string) => visibleIds.has(id);
  const { config, scales, updateConfig } = useDesignSystem();

  const [openAcc, setOpenAcc] = useState<string | null>("item-1");
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [alertDialogStatus, setAlertDialogStatus] = useState<"default" | "destructive">("destructive");
  const [alertDialogIcon, setAlertDialogIcon] = useState(true);
  const [aspectRatio, setAspectRatio] = useState<
    "21/9" | "16/9" | "3/2" | "4/3" | "1/1" | "4/5" | "3/4" | "9/16"
  >("16/9");
  const [attachStatus, setAttachStatus] = useState<
    "idle" | "uploading" | "processing" | "uploaded" | "error"
  >("uploaded");
  const [attachSize, setAttachSize] = useState<"default" | "sm" | "xs">("default");
  const [attachWithImage, setAttachWithImage] = useState(false);
  const [attachWithDesc, setAttachWithDesc] = useState(true);
  const [attachRemovable, setAttachRemovable] = useState(true);
  const [avatarTone, setAvatarTone] = useState<"neutral" | "primary" | "secondary">("primary");
  const [avatarSize, setAvatarSize] = useState<"sm" | "default" | "lg">("default");
  const [avatarGroup, setAvatarGroup] = useState(false);
  const [avatarBadge, setAvatarBadge] = useState(false);
  const [breadcrumbExpanded, setBreadcrumbExpanded] = useState(false);
  const [breadcrumbSep, setBreadcrumbSep] = useState<"chevron" | "slash" | "dot">("chevron");
  const [breadcrumbIcons, setBreadcrumbIcons] = useState(false);
  const [bubbleTone, setBubbleTone] = useState<"soft" | "contrast">("soft");
  const [bubbleLiked, setBubbleLiked] = useState(false);
  const [bubbleDirection, setBubbleDirection] = useState<"both" | "incoming" | "outgoing">("both");
  const [bubbleStatus, setBubbleStatus] = useState<"sent" | "sending" | "error">("sent");
  const [bubbleReactions, setBubbleReactions] = useState(true);
  const [bubbleLinks, setBubbleLinks] = useState(true);
  const [bubbleGroup, setBubbleGroup] = useState(true);

  // Interactive playground states (Part 1)
  const [alertIcon, setAlertIcon] = useState(true);
  const [alertDismissible, setAlertDismissible] = useState(false);
  const [alertStatus, setAlertStatus] = useState<
    "default" | "success" | "warning" | "destructive"
  >("default");
  const [badgeDot, setBadgeDot] = useState(true);
  const [badgeIcon, setBadgeIcon] = useState(false);
  const [badgeTrailingIcon, setBadgeTrailingIcon] = useState(false);
  const [badgeLoading, setBadgeLoading] = useState(false);
  const [badgeDisabled, setBadgeDisabled] = useState(false);

  const [btnState, setBtnState] = useState<SimulatedControlState>("default");
  const [btnSize, setBtnSize] = useState<"xs" | "sm" | "default" | "lg">("default");
  const [btnLeadingIcon, setBtnLeadingIcon] = useState(true);
  const [btnTrailingIcon, setBtnTrailingIcon] = useState(false);

  const [btnGroupIcons, setBtnGroupIcons] = useState(false);
  const [btnGroupDisabled, setBtnGroupDisabled] = useState(false);
  const [btnGroupType, setBtnGroupType] = useState<"default" | "split" | "nested" | "input">("default");
  const [btnGroupOrientation, setBtnGroupOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [btnGroupSize, setBtnGroupSize] = useState<"sm" | "default" | "lg">("default");
  const [calMode, setCalMode] = useState<"single" | "range" | "presets" | "time">("single");
  const [calHeader, setCalHeader] = useState<"split" | "centered">("split");
  const [calDropdowns, setCalDropdowns] = useState(true);
  const [calWeekNums, setCalWeekNums] = useState(false);
  const [calBooked, setCalBooked] = useState(false);
  const [calMonth, setCalMonth] = useState(11);
  const [calYear, setCalYear] = useState(2026);
  const [cardType, setCardType] = useState<"basic" | "login" | "list" | "media">("basic");
  const [cardSize, setCardSize] = useState<"sm" | "default" | "lg">("default");
  const [cardHeader, setCardHeader] = useState(true);
  const [cardFooter, setCardFooter] = useState(true);
  const [checkboxDisabled, setCheckboxDisabled] = useState(false);
  const [checkboxStatus, setCheckboxStatus] = useState<"default" | "invalid">("default");
  const [checkboxGroup, setCheckboxGroup] = useState(true);
  const [checkboxDesc, setCheckboxDesc] = useState(false);
  const [checkboxRadius, setCheckboxRadius] = useState<"system" | "0px" | "4px" | "9999px">("system");
  const [btnGroupAlign, setBtnGroupAlign] = useState<"left" | "center" | "right">("left");
  const [selectedDay, setSelectedDay] = useState<number>(18);
  const [slideIdx, setSlideIdx] = useState(0);
  const [chartType, setChartType] = useState<"area" | "bar" | "line" | "step">("area");
  const [chartLegend, setChartLegend] = useState(true);
  const [chartStacked, setChartStacked] = useState(false);
  const [chartTooltip, setChartTooltip] = useState(true);
  const [chartHoverIdx, setChartHoverIdx] = useState<number | null>(null);
  const [checks, setChecks] = useState({ terms: true, sync: false, ai: true });
  const [copiedCode, setCopiedCode] = useState(false);
  const [codeVariant, setCodeVariant] = useState<
    "basic" | "header" | "terminal" | "html" | "actions"
  >("header");
  const [codeLineNumbers, setCodeLineNumbers] = useState(true);
  const [codeCopyBtn, setCodeCopyBtn] = useState(true);

  const codeSample = `import { Button } from "@/components/ui/button"

export function QuickActions() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="default">Save changes</Button>
      <Button variant="tonal">Preview</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  )
}`;

  return (
    <>
      {/* #01 ACCORDION */}
      {show("accordion") && (
        <ComponentDocCard id="accordion" name="Accordion">
          <div className="divide-y divide-border w-full max-w-md">
            {[
              {
                id: "item-1",
                q: "Is it accessible?",
                a: "Yes. It adheres to the WAI-ARIA disclosure design pattern with clean hairline dividers.",
              },
              {
                id: "item-2",
                q: "Does it react to live tokens?",
                a: "Every color, font, border radius, and elevation updates immediately as you adjust settings.",
              },
              {
                id: "item-3",
                q: "Can I export this specification?",
                a: "Yes. Open the bottom-right Export tab to download or copy DESIGN.md, HTML, CSS, or JSON tokens.",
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
                    <LiveIcon
                      name="chevron-down"
                      size={16}
                      className={`text-muted-foreground transition-transform duration-200 ${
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
          id="alert"
          name="Alert"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={alertStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "success", label: "Success" },
                  { value: "warning", label: "Warning" },
                  { value: "destructive", label: "Destructive" },
                ]}
                onChange={(v) => setAlertStatus(v as typeof alertStatus)}
              />
              <div className="flex flex-wrap items-center gap-4 ml-auto">
                <PlaygroundCheck
                  label="Icon"
                  checked={alertIcon}
                  onChange={setAlertIcon}
                />
                <PlaygroundCheck
                  label="Dismissible"
                  checked={alertDismissible}
                  onChange={setAlertDismissible}
                />
              </div>
            </>
          }
        >
          {(() => {
            const meta = {
              default: {
                box: "bg-muted border-foreground/15 text-foreground",
                icon: "info" as const,
                iconClass: "text-muted-foreground",
                title: "Heads up!",
                desc: "All 11 chromatic stops (50–950) are active across the workspace.",
                descClass: "text-muted-foreground",
              },
              success: {
                box: "bg-emerald-500/10 border-[length:var(--border-width)] border-solid border-emerald-500/25 text-emerald-700 dark:text-emerald-300",
                icon: "check-circle" as const,
                iconClass: "",
                title: "Tokens synced",
                desc: "Your design tokens were exported and verified successfully.",
                descClass: "opacity-85",
              },
              warning: {
                box: "bg-amber-500/10 border-[length:var(--border-width)] border-solid border-amber-500/25 text-amber-700 dark:text-amber-300",
                icon: "alert" as const,
                iconClass: "",
                title: "Contrast warning",
                desc: "Some secondary text pairs are close to the WCAG AA threshold.",
                descClass: "opacity-85",
              },
              destructive: {
                box: "bg-red-500/10 border-[length:var(--border-width)] border-solid border-red-500/25 text-red-950 dark:text-red-200",
                icon: "alert" as const,
                iconClass: "",
                title: "Destructive warning",
                desc: "Verify your production API credentials before deploying.",
                descClass: "opacity-85",
              },
            }[alertStatus];

            return (
              <div className="w-full max-w-lg text-xs">
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className={`flex items-start gap-2.5 p-3 rounded-box border-solid ${meta.box}`}
                >
                  {alertIcon && (
                    <LiveIcon name={meta.icon} size={16} className={`mt-0.5 shrink-0 ${meta.iconClass}`} />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{meta.title}</div>
                    <p className={meta.descClass}>{meta.desc}</p>
                  </div>
                  {alertDismissible && (
                    <button
                      type="button"
                      onClick={() => toast.info("Dismissed alert")}
                      className="opacity-70 hover:opacity-100 cursor-pointer p-0.5"
                      aria-label="Dismiss"
                    >
                      <LiveIcon name="x" size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #03 ALERT DIALOG */}
      {show("alert-dialog") && (
        <ComponentDocCard
          id="alert-dialog"
          name="Alert Dialog"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={alertDialogStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "destructive", label: "Destructive" },
                ]}
                onChange={(v) => setAlertDialogStatus(v as typeof alertDialogStatus)}
              />
              <div className="flex flex-wrap items-center gap-4 ml-auto">
                <PlaygroundCheck
                  label="Icon"
                  checked={alertDialogIcon}
                  onChange={setAlertDialogIcon}
                />
              </div>
            </>
          }
        >
          <Button
            variant={alertDialogStatus === "destructive" ? "destructive" : "outline"}
            size="sm"
            onClick={() => setAlertDialogOpen(true)}
          >
            {alertDialogStatus === "destructive" ? "Delete workspace" : "Show dialog"}
          </Button>

          {alertDialogOpen &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                className="fixed inset-0 z-[70] bg-black/45 ds-overlay flex items-center justify-center p-4"
                role="alertdialog"
                aria-modal="true"
                tabIndex={-1}
                ref={(el) => el?.focus()}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setAlertDialogOpen(false);
                }}
                onClick={() => setAlertDialogOpen(false)}
              >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{ borderWidth: "var(--border-width)" }}
                className="w-full max-w-md rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 p-6 shadow-modal space-y-4"
              >
                <div className="space-y-1.5">
                  {alertDialogIcon && (
                    <div
                      className={
                        alertDialogStatus === "destructive"
                          ? "inline-flex h-9 w-9 items-center justify-center rounded-item bg-red-500/10 text-red-600 mb-1"
                          : "inline-flex h-9 w-9 items-center justify-center rounded-item bg-muted text-muted-foreground mb-1"
                      }
                    >
                      <LiveIcon
                        name={alertDialogStatus === "destructive" ? "alert-triangle" : "info"}
                        size={16}
                      />
                    </div>
                  )}
                  <h4 className="ds-heading text-lg font-semibold">
                    {alertDialogStatus === "destructive"
                      ? "Are you absolutely sure?"
                      : "Confirm changes"}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {alertDialogStatus === "destructive" ? (
                      <>
                        This action cannot be undone. This will permanently delete the{" "}
                        <strong>Des Core</strong> workspace and remove all associated records.
                      </>
                    ) : (
                      <>
                        Your updated design tokens will be applied across all active components
                        in <strong>Des Core</strong>.
                      </>
                    )}
                  </p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAlertDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant={alertDialogStatus === "destructive" ? "destructive" : "default"}
                    size="sm"
                    onClick={() => {
                      setAlertDialogOpen(false);
                      toast.success("Confirmed action");
                    }}
                  >
                    {alertDialogStatus === "destructive" ? "Delete" : "Continue"}
                  </Button>
                </div>
              </div>
            </div>,
            document.body
          )}
        </ComponentDocCard>
      )}

      {/* #04 ASPECT RATIO */}
      {show("aspect-ratio") && (
        <ComponentDocCard
          id="aspect-ratio"
          name="Aspect Ratio"
          toolbar={
            <PlaygroundSelect
              label="Ratio"
              value={aspectRatio}
              options={[
                { value: "21/9", label: "21 : 9 · Ultrawide" },
                { value: "16/9", label: "16 : 9 · Video" },
                { value: "3/2", label: "3 : 2 · Photo" },
                { value: "4/3", label: "4 : 3 · Classic" },
                { value: "1/1", label: "1 : 1 · Square" },
                { value: "4/5", label: "4 : 5 · Portrait" },
                { value: "3/4", label: "3 : 4 · Vertical" },
                { value: "9/16", label: "9 : 16 · Story" },
              ]}
              onChange={(v) => setAspectRatio(v as typeof aspectRatio)}
            />
          }
        >
          <div className="w-full max-w-xs flex items-center justify-center">
            <div
              style={{ aspectRatio, borderWidth: "var(--border-width)" }}
              className="w-full max-h-56 rounded-box bg-muted border-solid border-border/70 flex items-center justify-center font-mono text-xs font-medium text-foreground transition-all"
            >
              {aspectRatio.replace("/", " : ")}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #05 ATTACHMENT */}
      {show("attachment") && (
        <ComponentDocCard
          id="attachment"
          name="Attachment"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={attachStatus}
                options={[
                  { value: "idle", label: "Empty · Trigger" },
                  { value: "uploading", label: "Uploading" },
                  { value: "processing", label: "Processing" },
                  { value: "uploaded", label: "Uploaded" },
                  { value: "error", label: "Error · Retry" },
                ]}
                onChange={(v) => setAttachStatus(v as typeof attachStatus)}
              />
              <PlaygroundSelect
                label="Size"
                value={attachSize}
                options={[
                  { value: "default", label: "Default" },
                  { value: "sm", label: "sm" },
                  { value: "xs", label: "xs" },
                ]}
                onChange={(v) => setAttachSize(v as typeof attachSize)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Image"
                  checked={attachWithImage}
                  onChange={(next) => {
                    setAttachWithImage(next);
                    if (next && attachStatus === "idle") {
                      setAttachStatus("uploaded");
                    }
                  }}
                />
                <PlaygroundCheck
                  label="Description"
                  checked={attachWithDesc}
                  onChange={setAttachWithDesc}
                />
                <PlaygroundCheck
                  label="Removable"
                  checked={attachRemovable}
                  onChange={setAttachRemovable}
                />
              </div>
            </>
          }
        >
          {attachStatus === "idle" ? (
            <button
              type="button"
              onClick={() => setAttachStatus("uploading")}
              style={{ borderWidth: "var(--border-width)" }}
              className={cn(
                "inline-flex items-center gap-2 rounded-box bg-muted border-dashed border-foreground/20 text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer",
                attachSize === "xs"
                  ? "px-2.5 py-1 text-[11px]"
                  : attachSize === "sm"
                  ? "px-3 py-1.5 text-xs"
                  : "px-3.5 py-2 text-xs"
              )}
            >
              <LiveIcon name="paperclip" size={attachSize === "xs" ? 12 : 14} />
              <span>Attach file</span>
            </button>
          ) : (
            <div
              style={{ borderWidth: "var(--border-width)" }}
              className={cn(
                "group inline-flex items-center rounded-box border-solid transition-colors w-full max-w-xs",
                attachStatus === "error"
                  ? "bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200"
                  : "bg-muted border-foreground/15 text-foreground",
                attachSize === "xs"
                  ? "gap-2 px-2 py-1 text-[11px]"
                  : attachSize === "sm"
                  ? "gap-2 px-2.5 py-1.5 text-xs"
                  : "gap-2.5 p-2.5 text-xs"
              )}
            >
              <div
                className={cn(
                  "rounded bg-foreground/[0.07] dark:bg-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden",
                  attachSize === "xs"
                    ? "h-6 w-6"
                    : attachSize === "sm"
                    ? "h-7 w-7"
                    : "h-9 w-9"
                )}
              >
                {attachStatus === "uploading" || attachStatus === "processing" ? (
                  <LiveIcon
                    name="loader"
                    size={attachSize === "xs" ? 12 : 15}
                    className="animate-spin text-primary"
                  />
                ) : attachStatus === "error" ? (
                  <LiveIcon
                    name="alert-triangle"
                    size={attachSize === "xs" ? 12 : 15}
                    className="text-red-500"
                  />
                ) : attachWithImage ? (
                  <svg
                    viewBox="0 0 32 32"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern
                        id="png-checker"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                      >
                        <rect width="8" height="8" fill="#e5e5e5" />
                        <rect width="4" height="4" fill="#ffffff" />
                        <rect x="4" y="4" width="4" height="4" fill="#ffffff" />
                      </pattern>
                    </defs>
                    <rect width="32" height="32" fill="url(#png-checker)" />
                  </svg>
                ) : (
                  <LiveIcon name="file" size={attachSize === "xs" ? 12 : 15} />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">
                  {attachWithImage ? "hero-preview.webp" : "DESIGN.md"}
                </div>
                {attachWithDesc && (
                  <div className="font-mono text-[10px] opacity-75 truncate">
                    {attachStatus === "uploading"
                      ? "Uploading · 64%"
                      : attachStatus === "processing"
                      ? "Processing..."
                      : attachStatus === "error"
                      ? "Upload failed · Tap retry"
                      : attachWithImage
                      ? "240 KB · Image"
                      : "18 KB · Markdown"}
                  </div>
                )}
                {attachStatus === "uploading" && (
                  <div className="mt-1 h-1 w-full rounded-full bg-background overflow-hidden">
                    <div className="h-full w-2/3 bg-primary rounded-full" />
                  </div>
                )}
              </div>

              {attachStatus === "error" ? (
                <button
                  type="button"
                  onClick={() => setAttachStatus("uploading")}
                  className="text-xs font-medium px-2 py-0.5 rounded bg-background/70 hover:bg-background cursor-pointer shrink-0"
                >
                  Retry
                </button>
              ) : (
                attachRemovable && (
                  <button
                    type="button"
                    onClick={() => setAttachStatus("idle")}
                    className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5 shrink-0"
                    aria-label="Remove attachment"
                  >
                    <LiveIcon name="x" size={13} />
                  </button>
                )
              )}
            </div>
          )}
        </ComponentDocCard>
      )}

      {/* #06 AVATAR */}
      {show("avatar") && (
        <ComponentDocCard
          id="avatar"
          name="Avatar"
          toolbar={
            <>
              <PlaygroundSelect
                label="Tone"
                value={avatarTone}
                options={[
                  { value: "neutral", label: "Neutral" },
                  { value: "primary", label: "Primary" },
                  ...(config.colorCount >= 2
                    ? [{ value: "secondary", label: "Secondary" }]
                    : []),
                ]}
                onChange={(v) => setAvatarTone(v as typeof avatarTone)}
              />
              <PlaygroundSelect
                label="Size"
                value={avatarSize}
                options={[
                  { value: "sm", label: "sm" },
                  { value: "default", label: "Default" },
                  { value: "lg", label: "lg" },
                ]}
                onChange={(v) => setAvatarSize(v as typeof avatarSize)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Group"
                  checked={avatarGroup}
                  onChange={setAvatarGroup}
                />
                <PlaygroundCheck
                  label="Status dot"
                  checked={avatarBadge}
                  onChange={setAvatarBadge}
                />
              </div>
            </>
          }
        >
          {(() => {
            const sizeCls =
              avatarSize === "sm"
                ? "h-7 w-7 text-[10px]"
                : avatarSize === "lg"
                ? "h-11 w-11 text-sm"
                : "h-9 w-9 text-xs";
            const toneCls =
              avatarTone === "primary"
                ? "bg-primary text-primary-foreground"
                : avatarTone === "secondary"
                ? "bg-secondary text-secondary-foreground"
                : "bg-accent text-foreground";

            if (avatarGroup) {
              return (
                <div className="flex -space-x-2">
                  {["DS", "DC", "DL", "+4"].map((init, idx) => (
                    <div key={init} className="relative inline-flex">
                      <div
                        className={cn(
                          sizeCls,
                          "rounded-full ring-2 ring-background flex items-center justify-center font-medium",
                          idx === 0
                            ? toneCls
                            : idx === 3
                            ? "bg-muted text-muted-foreground font-mono"
                            : "bg-accent text-foreground"
                        )}
                      >
                        {init}
                      </div>
                      {avatarBadge && idx < 3 && (
                        <span
                          className={cn(
                            "absolute bottom-0 right-0 z-10 rounded-full bg-emerald-500 ring-2 ring-background",
                            avatarSize === "sm"
                              ? "h-2 w-2"
                              : avatarSize === "lg"
                              ? "h-3 w-3"
                              : "h-2.5 w-2.5"
                          )}
                        />
                      )}
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div className="relative inline-flex">
                <div
                  className={cn(
                    sizeCls,
                    toneCls,
                    "rounded-full flex items-center justify-center font-semibold"
                  )}
                >
                  DS
                </div>
                {avatarBadge && (
                  <span
                    className={cn(
                      "absolute bottom-0 right-0 rounded-full bg-emerald-500 ring-2 ring-background",
                      avatarSize === "sm"
                        ? "h-2 w-2"
                        : avatarSize === "lg"
                        ? "h-3 w-3"
                        : "h-2.5 w-2.5"
                    )}
                  />
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #07 BADGE */}
      {show("badge") && (
        <ComponentDocCard
          id="badge"
          name="Badge"
          toolbar={
            <div className="flex flex-wrap items-center gap-3.5 ml-auto">
              <PlaygroundCheck
                label="Dot"
                checked={badgeDot}
                onChange={setBadgeDot}
              />
              <PlaygroundCheck
                label="Leading icon"
                checked={badgeIcon}
                onChange={setBadgeIcon}
              />
              <PlaygroundCheck
                label="Trailing icon"
                checked={badgeTrailingIcon}
                onChange={setBadgeTrailingIcon}
              />
              <PlaygroundCheck
                label="Loading"
                checked={badgeLoading}
                onChange={setBadgeLoading}
              />
              <PlaygroundCheck
                label="Disabled"
                checked={badgeDisabled}
                onChange={setBadgeDisabled}
              />
            </div>
          }
        >
          {(() => {
            const renderBadgeContent = (label: string, dotCls: string) => (
              <>
                {badgeLoading && (
                  <LiveIcon name="loader" size={11} className="animate-spin" />
                )}
                {!badgeLoading && badgeDot && (
                  <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                )}
                {!badgeLoading && badgeIcon && <LiveIcon name="sparkles" size={11} />}
                <span>{label}</span>
                {badgeTrailingIcon && <LiveIcon name="arrow-right" size={11} />}
              </>
            );

            const pLight = scales.primaryForegroundHex !== "#FFFFFF";
            const sLight = scales.secondaryForegroundHex !== "#FFFFFF";
            const tLight = scales.tertiaryForegroundHex !== "#FFFFFF";
            const rows: {
              role: string;
              items: { label: string; cls: string; dot: string }[];
            }[] = [
              {
                role: "Primary",
                items: [
                  { label: "Solid", cls: "bg-primary text-primary-foreground", dot: "bg-primary-foreground" },
                  {
                    label: "Soft",
                    cls: pLight
                      ? "bg-primary/20 text-primary-900 dark:text-primary-200"
                      : "bg-primary/15 text-primary-700 dark:text-primary-300",
                    dot: pLight ? "bg-primary-700 dark:bg-primary-300" : "bg-primary",
                  },
                  {
                    label: "Outline",
                    cls: pLight
                      ? "border-solid border-[length:var(--badge-border-width)] border-primary-700/40 dark:border-primary-300/40 bg-transparent text-primary-900 dark:text-primary-200"
                      : "border-solid border-[length:var(--badge-border-width)] border-primary/50 bg-transparent text-primary-700 dark:text-primary-300",
                    dot: pLight ? "bg-primary-700 dark:bg-primary-300" : "bg-primary",
                  },
                ],
              },
              ...(config.colorCount >= 2
                ? [
                    {
                      role: "Secondary",
                      items: [
                        { label: "Solid", cls: "bg-secondary text-secondary-foreground", dot: "bg-secondary-foreground" },
                        {
                          label: "Soft",
                          cls: sLight
                            ? "bg-secondary/25 text-secondary-900 dark:text-secondary-200"
                            : "bg-secondary/15 text-secondary-700 dark:text-secondary-300",
                          dot: sLight ? "bg-secondary-700 dark:bg-secondary-300" : "bg-secondary",
                        },
                        {
                          label: "Outline",
                          cls: sLight
                            ? "border-solid border-[length:var(--badge-border-width)] border-secondary-700/40 dark:border-secondary-300/40 bg-transparent text-secondary-900 dark:text-secondary-200"
                            : "border-solid border-[length:var(--badge-border-width)] border-secondary/50 bg-transparent text-secondary-700 dark:text-secondary-300",
                          dot: sLight ? "bg-secondary-700 dark:bg-secondary-300" : "bg-secondary",
                        },
                      ],
                    },
                  ]
                : []),
              ...(config.colorCount === 3
                ? [
                    {
                      role: "Tertiary",
                      items: [
                        { label: "Solid", cls: "bg-tertiary text-tertiary-foreground", dot: "bg-tertiary-foreground" },
                        {
                          label: "Soft",
                          cls: tLight
                            ? "bg-tertiary/25 text-tertiary-900 dark:text-tertiary-200"
                            : "bg-tertiary/15 text-tertiary-700 dark:text-tertiary-300",
                          dot: tLight ? "bg-tertiary-700 dark:bg-tertiary-300" : "bg-tertiary",
                        },
                        {
                          label: "Outline",
                          cls: tLight
                            ? "border-solid border-[length:var(--badge-border-width)] border-tertiary-700/40 dark:border-tertiary-300/40 bg-transparent text-tertiary-900 dark:text-tertiary-200"
                            : "border-solid border-[length:var(--badge-border-width)] border-tertiary/50 bg-transparent text-tertiary-700 dark:text-tertiary-300",
                          dot: tLight ? "bg-tertiary-700 dark:bg-tertiary-300" : "bg-tertiary",
                        },
                      ],
                    },
                  ]
                : []),
              {
                role: "Neutral",
                items: [
                  { label: "Solid", cls: "bg-foreground text-background", dot: "bg-background" },
                  { label: "Soft", cls: "bg-foreground/[0.08] text-foreground", dot: "bg-foreground/60" },
                  { label: "Outline", cls: "border-solid border-[length:var(--badge-border-width)] border-foreground/25 bg-transparent text-foreground", dot: "bg-foreground/60" },
                ],
              },
              {
                role: "Status",
                items: [
                  { label: "Success", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-solid border-[length:var(--badge-border-width)] border-emerald-500/30", dot: "bg-emerald-500" },
                  { label: "Warning", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-solid border-[length:var(--badge-border-width)] border-amber-500/30", dot: "bg-amber-500" },
                  { label: "Destructive", cls: "bg-red-500/15 text-red-700 dark:text-red-300 border-solid border-[length:var(--badge-border-width)] border-red-500/30", dot: "bg-red-500" },
                  { label: "Info", cls: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-solid border-[length:var(--badge-border-width)] border-blue-500/30", dot: "bg-blue-500" },
                ],
              },
            ];

            return (
              <div
                className={cn(
                  "space-y-3 w-full max-w-xl transition-opacity",
                  badgeDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {rows.map((row) => (
                  <div key={row.role} className="flex items-center gap-3">
                    <span className="w-20 shrink-0 text-[11px] font-mono text-muted-foreground">
                      {row.role}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {row.items.map((item) => (
                        <span
                          key={`${row.role}-${item.label}`}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium leading-5",
                            item.cls
                          )}
                        >
                          {renderBadgeContent(item.label, item.dot)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #08 BREADCRUMB */}
      {show("breadcrumb") && (
        <ComponentDocCard
          id="breadcrumb"
          name="Breadcrumb"
          toolbar={
            <>
              <PlaygroundSelect
                label="Separator"
                value={breadcrumbSep}
                options={[
                  { value: "chevron", label: "Chevron (>)" },
                  { value: "slash", label: "Slash (/)" },
                  { value: "dot", label: "Dot (·)" },
                ]}
                onChange={(v) => setBreadcrumbSep(v as typeof breadcrumbSep)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Collapsed"
                  checked={!breadcrumbExpanded}
                  onChange={(next) => setBreadcrumbExpanded(!next)}
                />
                <PlaygroundCheck
                  label="Icons"
                  checked={breadcrumbIcons}
                  onChange={setBreadcrumbIcons}
                />
              </div>
            </>
          }
        >
          {(() => {
            const sepEl =
              breadcrumbSep === "slash" ? (
                <span className="text-muted-foreground/45 font-mono text-[11px]">/</span>
              ) : breadcrumbSep === "dot" ? (
                <span className="text-muted-foreground/45 text-xs">·</span>
              ) : (
                <LiveIcon
                  name="chevron-right"
                  size={12}
                  className="text-muted-foreground/45"
                />
              );

            return (
              <div className="space-y-4">
                <nav aria-label="Breadcrumb">
                  <ol className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <li className="inline-flex items-center gap-1.5">
                      {breadcrumbIcons && <LiveIcon name="home" size={12} />}
                      <button
                        type="button"
                        onClick={() => toast.info("Navigated to Des")}
                        className="hover:text-foreground transition-colors cursor-pointer"
                      >
                        Des
                      </button>
                    </li>

                    <li aria-hidden="true" className="inline-flex items-center">
                      {sepEl}
                    </li>

                    {!breadcrumbExpanded ? (
                      <>
                        <li className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => setBreadcrumbExpanded(true)}
                            title="Show full path"
                            aria-label="Show full path"
                            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          >
                            <LiveIcon name="more-horizontal" size={14} />
                          </button>
                        </li>
                        <li aria-hidden="true" className="inline-flex items-center">
                          {sepEl}
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="inline-flex items-center gap-1.5">
                          {breadcrumbIcons && <LiveIcon name="folder" size={12} />}
                          <button
                            type="button"
                            onClick={() => setBreadcrumbExpanded(false)}
                            className="hover:text-foreground transition-colors cursor-pointer"
                          >
                            Design System
                          </button>
                        </li>
                        <li aria-hidden="true" className="inline-flex items-center">
                          {sepEl}
                        </li>
                      </>
                    )}

                    <li className="inline-flex items-center gap-1.5">
                      {breadcrumbIcons && <LiveIcon name="folder" size={12} />}
                      <button
                        type="button"
                        onClick={() => toast.info("Navigated to Components")}
                        className="hover:text-foreground transition-colors cursor-pointer"
                      >
                        Components
                      </button>
                    </li>

                    <li aria-hidden="true" className="inline-flex items-center">
                      {sepEl}
                    </li>

                    <li className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      {breadcrumbIcons && <LiveIcon name="file" size={12} />}
                      <span>Breadcrumb</span>
                    </li>
                  </ol>
                </nav>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #09 BUBBLE */}
      {show("bubble") && (
        <ComponentDocCard
          id="bubble"
          name="Bubble"
          toolbar={
            <>
              <PlaygroundSelect
                label="Direction"
                value={bubbleDirection}
                options={[
                  { value: "both", label: "Both" },
                  { value: "incoming", label: "Incoming" },
                  { value: "outgoing", label: "Outgoing" },
                ]}
                onChange={(v) => setBubbleDirection(v as typeof bubbleDirection)}
              />
              <PlaygroundSelect
                label="Status"
                value={bubbleStatus}
                options={[
                  { value: "sent", label: "Sent" },
                  { value: "sending", label: "Sending" },
                  { value: "error", label: "Error" },
                ]}
                onChange={(v) => setBubbleStatus(v as typeof bubbleStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Reactions"
                  checked={bubbleReactions}
                  onChange={setBubbleReactions}
                />
                <PlaygroundCheck
                  label="Links"
                  checked={bubbleLinks}
                  onChange={setBubbleLinks}
                />
                <PlaygroundCheck
                  label="Group"
                  checked={bubbleGroup}
                  onChange={setBubbleGroup}
                />
              </div>
            </>
          }
        >
          {(() => {
            const isOut = bubbleDirection === "outgoing";
            const isBoth = bubbleDirection === "both";
            const incomingSurface =
              "bg-foreground/[0.045] dark:bg-white/[0.06] border-solid border-foreground/20 text-foreground";
            const outgoingSurface =
              bubbleStatus === "error"
                ? "bg-red-500/10 border-solid border-red-500/35 text-foreground"
                : "bg-foreground/[0.09] dark:bg-white/[0.12] border-solid border-foreground/20 text-foreground";
            const bubbleSurface =
              bubbleStatus === "error"
                ? outgoingSurface
                : isOut
                ? outgoingSurface
                : incomingSurface;

            return (
              <div className="w-full max-w-md text-[13px] leading-[1.5] space-y-3">
                {isBoth && (
                  <div className="flex flex-col gap-1 items-start">
                    <div
                      style={{
                        borderWidth: "var(--border-width)",
                        borderBottomLeftRadius: "calc(var(--radius-card) * 0.3)",
                      }}
                      className={cn(
                        "max-w-[85%] rounded-card px-4 py-2.5 transition-colors",
                        incomingSurface
                      )}
                    >
                      Hey! Can you share the updated tokens from{" "}
                      {bubbleLinks ? (
                        <a
                          href="#tokens"
                          onClick={(e) => {
                            e.preventDefault();
                            toast.info("Opened DESIGN.md");
                          }}
                          className="underline decoration-primary/60 underline-offset-2 text-primary hover:opacity-80 transition-opacity"
                        >
                          DESIGN.md
                        </a>
                      ) : (
                        <code className="font-mono text-[11.5px] px-1.5 py-0.5 rounded-md bg-foreground/[0.07] dark:bg-white/[0.08]">
                          DESIGN.md
                        </code>
                      )}
                      ?
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground px-1">
                      16:44
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    "flex flex-col gap-1",
                    isOut || isBoth ? "items-end" : "items-start"
                  )}
                >
                  <div
                    style={{
                      borderWidth: "var(--border-width)",
                      ...(isOut || isBoth
                        ? { borderBottomRightRadius: "calc(var(--radius-card) * 0.3)" }
                        : { borderBottomLeftRadius: "calc(var(--radius-card) * 0.3)" }),
                    }}
                    className={cn(
                      "max-w-[85%] rounded-card px-4 py-2.5 transition-colors",
                      isBoth ? outgoingSurface : bubbleSurface
                    )}
                  >
                    Updated the layout surfaces using{" "}
                    {bubbleLinks ? (
                      <a
                        href="#tokens"
                        onClick={(e) => {
                          e.preventDefault();
                          toast.info("Opened DESIGN.md");
                        }}
                        className="underline decoration-primary/60 underline-offset-2 text-primary hover:opacity-80 transition-opacity"
                      >
                        DESIGN.md
                      </a>
                    ) : (
                      <code className="font-mono text-[11.5px] px-1.5 py-0.5 rounded-md bg-foreground/[0.07] dark:bg-white/[0.08]">
                        DESIGN.md
                      </code>
                    )}{" "}
                    with soft neutral fills.
                  </div>

                  {bubbleGroup && (
                    <div
                      style={{
                        borderWidth: "var(--border-width)",
                        ...(isOut || isBoth
                          ? { borderTopRightRadius: "calc(var(--radius-card) * 0.3)" }
                          : { borderTopLeftRadius: "calc(var(--radius-card) * 0.3)" }),
                      }}
                      className={cn(
                        "max-w-[78%] rounded-card px-4 py-2 transition-colors",
                        isBoth ? outgoingSurface : bubbleSurface
                      )}
                    >
                      Ready to export whenever you need it.
                    </div>
                  )}

                  {bubbleReactions && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setBubbleLiked((v) => !v)}
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] transition-colors cursor-pointer",
                          bubbleLiked
                            ? "bg-primary/15 text-primary border-solid border-[length:var(--border-width)] border-primary/30"
                            : "bg-muted hover:bg-accent text-foreground"
                        )}
                      >
                        <span>👍</span>
                        <span className="font-mono text-[10px]">{bubbleLiked ? 3 : 2}</span>
                      </button>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-muted text-foreground">
                        <span>❤️</span>
                        <span className="font-mono text-[10px]">1</span>
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 px-1 pt-0.5 text-[10px] font-mono text-muted-foreground/80">
                    <span>16:45</span>
                    {bubbleStatus === "sent" && (
                      <span className="inline-flex items-center gap-0.5 text-primary">
                        <LiveIcon name="check" size={11} />
                        <span>Sent</span>
                      </span>
                    )}
                    {bubbleStatus === "sending" && (
                      <span className="inline-flex items-center gap-1">
                        <LiveIcon name="loader" size={10} className="animate-spin" />
                        <span>Sending...</span>
                      </span>
                    )}
                    {bubbleStatus === "error" && (
                      <button
                        type="button"
                        onClick={() => setBubbleStatus("sending")}
                        className="inline-flex items-center gap-1 text-red-900 dark:text-red-300 hover:underline cursor-pointer"
                      >
                        <LiveIcon name="alert-triangle" size={10} />
                        <span>Failed · Retry</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #10 BUTTON */}
      {show("button") && (
        <ComponentDocCard
          id="button"
          name="Button"
          toolbar={
            <>
              <div className="flex flex-wrap items-center gap-3">
                <PlaygroundSelect
                  label="Status"
                  value={btnState}
                  options={[
                    { value: "default", label: "Default" },
                    { value: "hover", label: "Hover" },
                    { value: "pressed", label: "Pressed" },
                    { value: "focus", label: "Focus" },
                    { value: "loading", label: "Loading" },
                    { value: "disabled", label: "Disabled" },
                  ]}
                  onChange={(v) => setBtnState(v as SimulatedControlState)}
                />
                <PlaygroundSelect
                  label="Size"
                  value={btnSize}
                  options={[
                    { value: "xs", label: "XS · 28px" },
                    { value: "sm", label: "SM · 32px" },
                    { value: "default", label: "Default · 36px" },
                    { value: "lg", label: "LG · 40px" },
                  ]}
                  onChange={(v) => setBtnSize(v as typeof btnSize)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3.5">
                <PlaygroundCheck
                  label="Leading icon"
                  checked={btnLeadingIcon}
                  onChange={setBtnLeadingIcon}
                />
                <PlaygroundCheck
                  label="Trailing icon"
                  checked={btnTrailingIcon}
                  onChange={setBtnTrailingIcon}
                />
                <PlaygroundCheck
                  label="Loading"
                  checked={btnState === "loading"}
                  onChange={(on) => setBtnState(on ? "loading" : "default")}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={btnState === "disabled"}
                  onChange={(on) => setBtnState(on ? "disabled" : "default")}
                />
              </div>
            </>
          }
        >
          <div className="w-full max-w-2xl space-y-6">
            {/* Ordered Color Roles Matrix */}
            <div className="space-y-3">
              {(
                [
                  {
                    role: "Primary",
                    icon: "sparkles",
                    items: [
                      { label: "Solid", variant: "default" as ButtonProps["variant"] },
                      { label: "Soft", variant: "tonal" as ButtonProps["variant"] },
                      { label: "Outline", variant: "outline-primary" as ButtonProps["variant"] },
                      { label: "Ghost", variant: "ghost-primary" as ButtonProps["variant"] },
                      { label: "Link", variant: "link" as ButtonProps["variant"], isLink: true },
                    ],
                    iconOnlyVariant: "tonal" as ButtonProps["variant"],
                  },
                  ...(config.colorCount >= 2
                    ? [
                        {
                          role: "Secondary",
                          icon: "layers",
                          items: [
                            { label: "Solid", variant: "secondary" as ButtonProps["variant"] },
                            { label: "Soft", variant: "soft" as ButtonProps["variant"] },
                            { label: "Outline", variant: "outline-secondary" as ButtonProps["variant"] },
                            { label: "Ghost", variant: "ghost-secondary" as ButtonProps["variant"] },
                            { label: "Link", variant: "link-secondary" as ButtonProps["variant"], isLink: true },
                          ],
                          iconOnlyVariant: "soft" as ButtonProps["variant"],
                        },
                      ]
                    : []),
                  ...(config.colorCount === 3
                    ? [
                        {
                          role: "Tertiary",
                          icon: "compass",
                          items: [
                            { label: "Solid", variant: "tertiary" as ButtonProps["variant"] },
                            { label: "Soft", variant: "tertiary-soft" as ButtonProps["variant"] },
                            { label: "Outline", variant: "outline-tertiary" as ButtonProps["variant"] },
                            { label: "Ghost", variant: "ghost-tertiary" as ButtonProps["variant"] },
                            { label: "Link", variant: "link-tertiary" as ButtonProps["variant"], isLink: true },
                          ],
                          iconOnlyVariant: "tertiary-soft" as ButtonProps["variant"],
                        },
                      ]
                    : []),
                  {
                    role: "Neutral",
                    icon: "plus",
                    items: [
                      { label: "Solid", variant: "surface" as ButtonProps["variant"] },
                      { label: "Soft", variant: "subtle" as ButtonProps["variant"] },
                      { label: "Outline", variant: "outline" as ButtonProps["variant"] },
                      { label: "Ghost", variant: "ghost" as ButtonProps["variant"] },
                      { label: "Link", variant: "link-neutral" as ButtonProps["variant"], isLink: true },
                    ],
                    iconOnlyVariant: "subtle" as ButtonProps["variant"],
                  },
                  {
                    role: "Destructive",
                    icon: "trash",
                    items: [
                      { label: "Solid", variant: "destructive" as ButtonProps["variant"] },
                      { label: "Soft", variant: "destructive-soft" as ButtonProps["variant"] },
                      { label: "Outline", variant: "destructive-outline" as ButtonProps["variant"] },
                      { label: "Ghost", variant: "destructive-ghost" as ButtonProps["variant"] },
                      { label: "Link", variant: "link-destructive" as ButtonProps["variant"], isLink: true },
                    ],
                    iconOnlyVariant: "destructive-soft" as ButtonProps["variant"],
                  },
                ]
              ).map((group) => (
                <div
                  key={group.role}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4"
                >
                  <span className="w-24 shrink-0 text-xs font-medium text-muted-foreground">
                    {group.role}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {group.items.map((item) => (
                      <Button
                        key={item.label}
                        size={btnSize}
                        variant={item.variant}
                        simulatedState={btnState}
                      >
                        {btnState === "loading" ? (
                          <LiveIcon name="loader" size={14} className="animate-spin" />
                        ) : (
                          btnLeadingIcon &&
                          !item.isLink && <LiveIcon name={group.icon} size={14} />
                        )}
                        <span>{item.label}</span>
                        {btnTrailingIcon && !item.isLink && (
                          <LiveIcon
                            name="chevron-right"
                            size={12}
                            className="opacity-70"
                          />
                        )}
                      </Button>
                    ))}

                    <Button
                      size={
                        btnSize === "xs"
                          ? "icon-xs"
                          : btnSize === "sm"
                          ? "icon-sm"
                          : btnSize === "lg"
                          ? "icon-lg"
                          : "icon"
                      }
                      variant={group.iconOnlyVariant}
                      simulatedState={btnState}
                      aria-label={`${group.role} icon action`}
                      title={`${group.role} icon-only`}
                    >
                      <LiveIcon
                        name={btnState === "loading" ? "loader" : group.icon}
                        size={15}
                        className={btnState === "loading" ? "animate-spin" : ""}
                      />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ComponentDocCard>
      )}

      {/* #12 CALENDAR */}
      {show("calendar") && (
        <ComponentDocCard
          id="calendar"
          name="Calendar"
          toolbar={
            <>
              <PlaygroundSelect
                label="Mode"
                value={calMode}
                options={[
                  { value: "single", label: "Single" },
                  { value: "range", label: "Range" },
                  { value: "presets", label: "Presets" },
                  { value: "time", label: "With time" },
                ]}
                onChange={(v) => setCalMode(v as typeof calMode)}
              />
              <PlaygroundSelect
                label="Header"
                value={calHeader}
                options={[
                  { value: "split", label: "Split" },
                  { value: "centered", label: "Centered" },
                ]}
                onChange={(v) => setCalHeader(v as typeof calHeader)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Month/Year"
                  checked={calDropdowns}
                  onChange={setCalDropdowns}
                />
                <PlaygroundCheck
                  label="Weeks"
                  checked={calWeekNums}
                  onChange={setCalWeekNums}
                />
                <PlaygroundCheck
                  label="Booked"
                  checked={calBooked}
                  onChange={setCalBooked}
                />
              </div>
            </>
          }
        >
          {(() => {
            const months = [
              "January", "February", "March", "April", "May", "June",
              "July", "August", "September", "October", "November", "December",
            ];
            const bookedDays = new Set([5, 6, 14, 24]);

            return (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="rounded-card bg-card border-solid border-foreground/15 p-3.5 text-xs flex flex-col sm:flex-row gap-3 w-fit mx-auto"
              >
                {calMode === "presets" && (
                  <div className="flex sm:flex-col gap-1 sm:pr-3 sm:border-r border-border/60 text-[11px]">
                    {[
                      { label: "Today", day: 10 },
                      { label: "In 3 days", day: 13 },
                      { label: "In a week", day: 17 },
                      { label: "End of month", day: 28 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setSelectedDay(p.day)}
                        className={cn(
                          "px-2.5 py-1 rounded-control text-left transition-colors cursor-pointer whitespace-nowrap",
                          selectedDay === p.day
                            ? "bg-primary/15 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="w-[240px] space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    {calHeader === "centered" && (
                      <button
                        type="button"
                        onClick={() => setCalMonth((m) => (m === 0 ? 11 : m - 1))}
                        className="h-6 w-6 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                        aria-label="Previous month"
                      >
                        <LiveIcon name="chevron-left" size={14} />
                      </button>
                    )}

                    {calDropdowns ? (
                      <div className="flex items-center gap-1">
                        <select
                          value={calMonth}
                          onChange={(e) => setCalMonth(Number(e.target.value))}
                          className="bg-transparent font-semibold text-foreground text-xs focus:outline-none cursor-pointer"
                          aria-label="Month"
                        >
                          {months.map((m, i) => (
                            <option key={m} value={i} className="bg-popover text-popover-foreground">
                              {m}
                            </option>
                          ))}
                        </select>
                        <select
                          value={calYear}
                          onChange={(e) => setCalYear(Number(e.target.value))}
                          className="bg-transparent font-semibold text-foreground text-xs focus:outline-none cursor-pointer"
                          aria-label="Year"
                        >
                          {[2024, 2025, 2026, 2027, 2028].map((y) => (
                            <option key={y} value={y} className="bg-popover text-popover-foreground">
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="font-semibold text-foreground">
                        {months[calMonth]} {calYear}
                      </span>
                    )}

                    {calHeader === "centered" ? (
                      <button
                        type="button"
                        onClick={() => setCalMonth((m) => (m === 11 ? 0 : m + 1))}
                        className="h-6 w-6 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                        aria-label="Next month"
                      >
                        <LiveIcon name="chevron-right" size={14} />
                      </button>
                    ) : (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setCalMonth((m) => (m === 0 ? 11 : m - 1))}
                          className="h-6 w-6 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                          aria-label="Previous month"
                        >
                          <LiveIcon name="chevron-left" size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalMonth((m) => (m === 11 ? 0 : m + 1))}
                          className="h-6 w-6 rounded hover:bg-muted flex items-center justify-center cursor-pointer"
                          aria-label="Next month"
                        >
                          <LiveIcon name="chevron-right" size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={cn(
                      "grid text-center text-[10px] font-mono text-muted-foreground",
                      calWeekNums ? "grid-cols-8" : "grid-cols-7"
                    )}
                  >
                    {calWeekNums && <span className="opacity-60">Wk</span>}
                    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>

                  <div className="space-y-1">
                    {[0, 1, 2, 3].map((weekIdx) => (
                      <div
                        key={weekIdx}
                        className={cn(
                          "grid gap-1 text-center font-mono text-[11px] tabular-nums",
                          calWeekNums ? "grid-cols-8" : "grid-cols-7"
                        )}
                      >
                        {calWeekNums && (
                          <span className="h-7 flex items-center justify-center text-[10px] text-muted-foreground/60">
                            {49 + weekIdx}
                          </span>
                        )}
                        {Array.from({ length: 7 }, (_, i) => weekIdx * 7 + i + 1).map((day) => {
                          const isBooked = calBooked && bookedDays.has(day);
                          const active = selectedDay === day;
                          const inRange =
                            calMode === "range" && day > Math.min(selectedDay, 22) && day <= Math.max(selectedDay, 22);
                          const rangeEnd = calMode === "range" && day === 22;

                          return (
                            <button
                              key={day}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setSelectedDay(day)}
                              className={cn(
                                "h-7 rounded-md transition-colors",
                                isBooked
                                  ? "text-muted-foreground/35 line-through cursor-not-allowed"
                                  : active || rangeEnd
                                  ? "bg-primary text-primary-foreground font-semibold cursor-pointer"
                                  : inRange
                                  ? "bg-primary-soft text-foreground cursor-pointer"
                                  : "hover:bg-muted text-foreground cursor-pointer"
                              )}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {calMode === "time" && (
                    <div className="pt-2 border-t border-border/60 grid grid-cols-2 gap-2 text-[11px]">
                      <div className="space-y-1">
                        <span className="text-muted-foreground block">Start time</span>
                        <input
                          type="time"
                          defaultValue="09:00"
                          style={{ borderWidth: "var(--control-border-width)" }}
                          className="w-full h-7 px-2 rounded-control border-solid border-foreground/15 bg-foreground/[0.04] dark:bg-white/[0.06] text-foreground font-mono text-[11px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block">End time</span>
                        <input
                          type="time"
                          defaultValue="17:30"
                          style={{ borderWidth: "var(--control-border-width)" }}
                          className="w-full h-7 px-2 rounded-control border-solid border-foreground/15 bg-foreground/[0.04] dark:bg-white/[0.06] text-foreground font-mono text-[11px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #13 CARD */}
      {show("card") && (
        <ComponentDocCard
          id="card"
          name="Card"
          toolbar={
            <>
              <PlaygroundSelect
                label="Type"
                value={cardType}
                options={[
                  { value: "basic", label: "Basic" },
                  { value: "login", label: "Login" },
                  { value: "list", label: "List" },
                  { value: "media", label: "Media · Image" },
                ]}
                onChange={(v) => setCardType(v as typeof cardType)}
              />
              <PlaygroundSelect
                label="Size"
                value={cardSize}
                options={[
                  { value: "sm", label: "sm" },
                  { value: "default", label: "Default" },
                  { value: "lg", label: "lg" },
                ]}
                onChange={(v) => setCardSize(v as typeof cardSize)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Header"
                  checked={cardHeader}
                  onChange={setCardHeader}
                />
                <PlaygroundCheck
                  label="Footer"
                  checked={cardFooter}
                  onChange={setCardFooter}
                />
              </div>
            </>
          }
        >
          {(() => {
            const padCls =
              cardSize === "sm"
                ? "p-3.5 gap-2.5"
                : cardSize === "lg"
                ? "p-6 gap-5"
                : "p-5 gap-4";

            return (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className={cn(
                  "w-full max-w-sm rounded-card bg-card border-solid border-foreground/15 shadow-card flex flex-col overflow-hidden",
                  cardType !== "media" && padCls
                )}
              >
                {cardType === "media" && (
                  <div className="h-32 w-full bg-muted flex items-center justify-center">
                    <LiveIcon name="image" size={24} className="text-muted-foreground/60" />
                  </div>
                )}

                <div className={cn("flex flex-col", cardType === "media" ? padCls : "gap-4")}>
                  {cardHeader && (
                    <div className="space-y-1">
                      <h4 className="ds-heading text-sm font-semibold text-foreground">
                        {cardType === "login"
                          ? "Sign in to Des"
                          : cardType === "list"
                          ? "Workspace tokens"
                          : cardType === "media"
                          ? "Design System v2"
                          : "Create project"}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {cardType === "login"
                          ? "Enter your email below to access your studio."
                          : cardType === "list"
                          ? "Active scales and typography presets."
                          : cardType === "media"
                          ? "Explore 59 components across matte and glass surfaces."
                          : "Deploy your new design system in one click."}
                      </p>
                    </div>
                  )}

                  {cardType === "basic" && (
                    <div className="rounded-control bg-muted p-3 text-xs text-muted-foreground">
                      Includes 50–950 chromatic stops, border rules, and live export.
                    </div>
                  )}

                  {cardType === "login" && (
                    <div className="space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <label className="font-medium text-foreground block">Email</label>
                        <input
                          type="email"
                          placeholder="team@des.system"
                          style={{ borderWidth: "var(--control-border-width)" }}
                          className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 bg-foreground/[0.04] dark:bg-white/[0.06] text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-medium text-foreground block">Password</label>
                        <input
                          type="password"
                          defaultValue="••••••••"
                          style={{ borderWidth: "var(--control-border-width)" }}
                          className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 bg-foreground/[0.04] dark:bg-white/[0.06] text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                        />
                      </div>
                    </div>
                  )}

                  {cardType === "list" && (
                    <div className="divide-y divide-border/60 text-xs">
                      {[
                        { label: "Primary scale", val: "11 stops", icon: "palette" },
                        { label: "Typography", val: "Sora · Archivo", icon: "type" },
                        { label: "Surface mode", val: "Matte", icon: "layers" },
                      ].map((row) => (
                        <div key={row.label} className="py-2 flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 text-foreground">
                            <LiveIcon name={row.icon} size={13} className="text-muted-foreground" />
                            <span>{row.label}</span>
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {row.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {cardFooter && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      {cardType === "login" ? (
                        <Button size="sm" className="w-full" onClick={() => toast.success("Signed in")}>
                          Sign in
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" size="sm" onClick={() => toast.info("Cancelled")}>
                            Cancel
                          </Button>
                          <Button size="sm" onClick={() => toast.success("Saved")}>
                            {cardType === "media" ? "Explore" : "Continue"}
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #15 CHART */}
      {show("chart") && (
        <ComponentDocCard
          id="chart"
          name="Chart"
          toolbar={
            <>
              <PlaygroundSelect
                label="Type"
                value={chartType}
                options={[
                  { value: "area", label: "Area" },
                  { value: "bar", label: "Bar" },
                  { value: "line", label: "Line" },
                  { value: "step", label: "Step" },
                ]}
                onChange={(v) => setChartType(v as typeof chartType)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Legend"
                  checked={chartLegend}
                  onChange={setChartLegend}
                />
                <PlaygroundCheck
                  label="Stacked"
                  checked={chartStacked}
                  onChange={setChartStacked}
                />
                <PlaygroundCheck
                  label="Tooltip"
                  checked={chartTooltip}
                  onChange={setChartTooltip}
                />
              </div>
            </>
          }
        >
          {(() => {
            const bars = [
              { m: "Jan", p: 38, s: 24 },
              { m: "Feb", p: 52, s: 30 },
              { m: "Mar", p: 64, s: 32 },
              { m: "Apr", p: 58, s: 28 },
              { m: "May", p: 82, s: 18 },
              { m: "Jun", p: 72, s: 26 },
            ];

            return (
              <div className="space-y-3 w-full max-w-md relative">
                {chartType === "bar" ? (
                  <div
                    className="h-28 flex items-end gap-2.5 pt-2 px-1"
                    onMouseLeave={() => setChartHoverIdx(null)}
                  >
                    {bars.map((d, idx) => (
                      <div
                        key={d.m}
                        onMouseEnter={() => setChartHoverIdx(idx)}
                        className="flex-1 flex flex-col items-center gap-1 h-full justify-end relative cursor-pointer"
                      >
                        {chartTooltip && chartHoverIdx === idx && (
                          <div
                            style={{ borderWidth: "var(--border-width)" }}
                            className="absolute -top-7 left-1/2 -translate-x-1/2 z-10 px-2 py-0.5 rounded-control bg-popover text-popover-foreground border-solid border-foreground/15 text-[10px] font-mono whitespace-nowrap shadow-sm"
                          >
                            {d.m}
                          </div>
                        )}
                        <div
                          className={cn(
                            "w-full flex flex-1",
                            chartStacked ? "flex-col-reverse gap-0.5 justify-start" : "items-end gap-1"
                          )}
                        >
                          <div
                            className={cn(
                              "w-full bg-primary transition-all",
                              chartStacked ? "rounded-b" : "rounded-t"
                            )}
                            style={{ height: `${chartStacked ? Math.min(d.p, 65) : d.p}%` }}
                          />
                          <div
                            className={cn(
                              "w-full transition-all",
                              config.colorCount >= 2
                                ? "bg-secondary"
                                : "bg-foreground/25",
                              chartStacked ? "rounded-t" : "rounded-t"
                            )}
                            style={{ height: `${d.s}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {d.m}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="relative">
                    <svg viewBox="0 0 300 96" className="w-full h-28 overflow-visible">
                      {chartType === "area" && (
                        <path
                          d="M0,74 L55,58 L115,62 L175,38 L235,44 L300,18 L300,96 L0,96 Z"
                          fill="hsl(var(--primary) / 0.14)"
                        />
                      )}
                      <path
                        d={
                          chartType === "step"
                            ? "M0,74 H55 V58 H115 V62 H175 V38 H235 V44 H300 V18"
                            : "M0,74 L55,58 L115,62 L175,38 L235,44 L300,18"
                        }
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={
                          chartType === "step"
                            ? "M0,82 H55 V72 H115 V68 H175 V58 H235 V48 H300 V36"
                            : "M0,82 L55,72 L115,68 L175,58 L235,48 L300,36"
                        }
                        fill="none"
                        stroke={
                          config.colorCount >= 2
                            ? "hsl(var(--secondary))"
                            : "hsl(var(--foreground) / 0.35)"
                        }
                        strokeWidth="1.75"
                        strokeDasharray="4 3"
                      />
                      {chartTooltip && (
                        <circle
                          cx="175"
                          cy="38"
                          r="3.5"
                          fill="hsl(var(--primary))"
                          stroke="hsl(var(--background))"
                          strokeWidth="1.5"
                        />
                      )}
                    </svg>
                    {chartTooltip && (
                      <div
                        style={{ borderWidth: "var(--border-width)" }}
                        className="absolute top-2 left-[58%] -translate-x-1/2 px-2 py-0.5 rounded-control bg-popover text-popover-foreground border-solid border-foreground/15 text-[10px] font-mono shadow-sm pointer-events-none"
                      >
                        Apr
                      </div>
                    )}
                  </div>
                )}

                {chartLegend && (
                  <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-primary" />
                      <span>Primary</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          config.colorCount >= 2
                            ? "bg-secondary"
                            : "bg-foreground/30"
                        )}
                      />
                      <span>{config.colorCount >= 2 ? "Secondary" : "Neutral"}</span>
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #16 CHECKBOX */}
      {show("checkbox") && (
        <ComponentDocCard
          id="checkbox"
          name="Checkbox"
          toolbar={
            <>
              <PlaygroundSelect
                label="Status"
                value={checkboxStatus}
                options={[
                  { value: "default", label: "Default" },
                  { value: "invalid", label: "Invalid · Error" },
                ]}
                onChange={(v) => setCheckboxStatus(v as typeof checkboxStatus)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Group"
                  checked={checkboxGroup}
                  onChange={setCheckboxGroup}
                />
                <PlaygroundCheck
                  label="Description"
                  checked={checkboxDesc}
                  onChange={setCheckboxDesc}
                />
                <PlaygroundCheck
                  label="Disabled"
                  checked={checkboxDisabled}
                  onChange={setCheckboxDisabled}
                />
              </div>
            </>
          }
        >
          {(() => {
            const items = [
              {
                key: "terms" as const,
                label: "Include 50–950 HSL scales in export",
                desc: "Generates full chromatic ramps for primary, secondary, and neutral.",
              },
              {
                key: "sync" as const,
                label: "Enable dark mode by default",
                desc: "Uses your active surface depth range on initial load.",
              },
              {
                key: "ai" as const,
                label: "Enforce strict token rules in DESIGN.md",
                desc: "Validates contrast and border rules before exporting.",
              },
            ];
            const visible = checkboxGroup ? items : [items[0]];
            const isInvalid = checkboxStatus === "invalid";

            return (
              <div
                className={cn(
                  "space-y-3 text-xs w-full max-w-sm transition-opacity",
                  checkboxDisabled && "opacity-45 pointer-events-none"
                )}
              >
                {visible.map((item) => {
                  const checked = checks[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-invalid={isInvalid}
                      disabled={checkboxDisabled}
                      onClick={() =>
                        setChecks((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                      }
                      className="flex items-start gap-2.5 cursor-pointer select-none py-0.5 text-left w-full"
                    >
                      <span
                        style={{
                          borderRadius: `${Math.min(config.controlRadiusPx, 6)}px`,
                        }}
                        className={cn(
                          "h-4 w-4 mt-0.5 shrink-0 flex items-center justify-center transition-all",
                          isInvalid
                            ? checked
                              ? "bg-red-500 text-white ring-1 ring-inset ring-red-600"
                              : "bg-red-500/10 ring-1 ring-inset ring-red-500"
                            : checked
                            ? "bg-primary text-primary-foreground ring-1 ring-inset ring-foreground/15 dark:ring-white/20"
                            : config.borderMode === "none"
                            ? "bg-accent ring-1 ring-inset ring-foreground/20 dark:ring-white/25"
                            : "bg-background ring-1 ring-inset ring-foreground/25 dark:ring-white/25"
                        )}
                      >
                        {checked && <LiveIcon name="check" size={12} scaleWithSystem={false} />}
                      </span>
                      <span className="space-y-0.5">
                        <span
                          className={cn(
                            "block font-medium",
                            isInvalid ? "text-red-950 dark:text-red-200" : checked ? "text-foreground" : "text-muted-foreground"
                          )}
                        >
                          {item.label}
                        </span>
                        {checkboxDesc && (
                          <span
                            className={cn(
                              "block text-[11px] leading-snug",
                              isInvalid
                                ? "text-red-950/80 dark:text-red-200/80"
                                : "text-muted-foreground"
                            )}
                          >
                            {item.desc}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
                {isInvalid && (
                  <p className="text-[11px] font-medium text-red-600 dark:text-red-400 pt-0.5">
                    Required selection — please confirm before continuing.
                  </p>
                )}
              </div>
            );
          })()}
        </ComponentDocCard>
      )}

      {/* #17 CODE BLOCK */}
      {show("code-block") && (
        <ComponentDocCard
          id="code-block"
          name="Code Block"
          toolbar={
            <>
              <PlaygroundSelect
                label="Variant"
                value={codeVariant}
                options={[
                  { value: "basic", label: "Basic" },
                  { value: "header", label: "Header" },
                  { value: "terminal", label: "Terminal" },
                  { value: "html", label: "HTML" },
                  { value: "actions", label: "Actions" },
                ]}
                onChange={(v) => setCodeVariant(v as typeof codeVariant)}
              />
              <div className="flex flex-wrap items-center gap-3.5 ml-auto">
                <PlaygroundCheck
                  label="Line numbers"
                  checked={codeLineNumbers}
                  onChange={setCodeLineNumbers}
                />
                <PlaygroundCheck
                  label="Copy button"
                  checked={codeCopyBtn}
                  onChange={setCodeCopyBtn}
                />
              </div>
            </>
          }
        >
          {(() => {
            const snippet =
              codeVariant === "terminal"
                ? `npx des-ui@latest add button\nnpx des-ui@latest add badge`
                : codeVariant === "html"
                ? `<div class="card">\n  <h3 class="title">Design Tokens</h3>\n  <button class="btn-primary">Export</button>\n</div>`
                : codeSample;

            const headerTitle =
              codeVariant === "terminal"
                ? "Terminal"
                : codeVariant === "html"
                ? "index.html"
                : "components/quick-actions.tsx";

            const lines = snippet.split("\n");

            const CopyTrigger = (
              <Button
                variant="ghost"
                size="xs"
                onClick={async () => {
                  await copyToClipboard(snippet);
                  setCopiedCode(true);
                  toast.success("Copied snippet");
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                aria-label="Copy code"
              >
                {copiedCode ? (
                  <LiveIcon name="check" size={12} className="text-emerald-600" />
                ) : (
                  <LiveIcon name="copy" size={12} />
                )}
                <span>{copiedCode ? "Copied" : "Copy"}</span>
              </Button>
            );

            return (
              <div
                style={{ borderWidth: "var(--border-width)" }}
                className="relative w-full max-w-lg rounded-box border-solid border-border overflow-hidden bg-muted text-foreground"
              >
                {codeVariant !== "basic" && (
                  <div className="h-9 px-3 bg-foreground/[0.03] dark:bg-white/[0.03] border-b border-border/50 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <LiveIcon
                        name={codeVariant === "terminal" ? "terminal" : "file"}
                        size={12}
                        scaleWithSystem={false}
                      />
                      <span>{headerTitle}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {codeVariant === "actions" && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => toast.info("Formatted snippet")}
                        >
                          <LiveIcon name="sparkles" size={11} scaleWithSystem={false} />
                          <span>Format</span>
                        </Button>
                      )}
                      {codeCopyBtn && CopyTrigger}
                    </div>
                  </div>
                )}

                {codeVariant === "basic" && codeCopyBtn && (
                  <div className="absolute top-2 right-2 z-10">
                    {CopyTrigger}
                  </div>
                )}

                <div className="p-3 text-[11.5px] font-mono leading-relaxed overflow-x-auto">
                  {lines.map((line, i) => (
                    <div key={i} className="flex items-start gap-3">
                      {codeLineNumbers && (
                        <span className="w-5 text-right select-none text-muted-foreground/50 shrink-0">
                          {codeVariant === "terminal" ? "$" : i + 1}
                        </span>
                      )}
                      <span className="whitespace-pre">{line || " "}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </ComponentDocCard>
      )}
    </>
  );
};
