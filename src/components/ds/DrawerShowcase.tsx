import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type DrawerVariant = "goal" | "scrollable" | "sides" | "form";
type DrawerSide = "bottom" | "top" | "left" | "right";

const GOAL_BARS = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349];

export const DrawerShowcase: React.FC = () => {
  const [variant, setVariant] = useState<DrawerVariant>("goal");
  const [side, setSide] = useState<DrawerSide>("bottom");
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState(350);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const overlayAlignClass =
    side === "bottom"
      ? "items-end justify-center"
      : side === "top"
      ? "items-start justify-center"
      : side === "left"
      ? "items-stretch justify-start"
      : "items-stretch justify-end";

  const panelShapeClass =
    side === "bottom"
      ? "w-full max-w-lg rounded-t-card border-t border-x max-h-[85dvh] flex flex-col"
      : side === "top"
      ? "w-full max-w-lg rounded-b-card border-b border-x max-h-[85dvh] flex flex-col"
      : side === "left"
      ? "h-full w-full max-w-sm rounded-r-card border-r flex flex-col"
      : "h-full w-full max-w-sm rounded-l-card border-l flex flex-col";

  const borderStyle: React.CSSProperties =
    side === "bottom"
      ? {
          borderTopWidth: "var(--panel-border-width)",
          borderLeftWidth: "var(--panel-border-width)",
          borderRightWidth: "var(--panel-border-width)",
        }
      : side === "top"
      ? {
          borderBottomWidth: "var(--panel-border-width)",
          borderLeftWidth: "var(--panel-border-width)",
          borderRightWidth: "var(--panel-border-width)",
        }
      : side === "left"
      ? { borderRightWidth: "var(--panel-border-width)" }
      : { borderLeftWidth: "var(--panel-border-width)" };

  return (
    <ComponentDocCard
      id="drawer"
      name="Drawer"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "goal", label: "Basic · Goal" },
              { value: "scrollable", label: "Scrollable Content" },
              { value: "sides", label: "Sides (Top / Right / Bottom / Left)" },
              { value: "form", label: "Responsive Form" },
            ]}
            onChange={(v) => {
              setVariant(v as DrawerVariant);
              setOpen(false);
            }}
          />
          {variant !== "sides" && (
            <PlaygroundSelect
              label="Side"
              value={side}
              options={[
                { value: "bottom", label: "Bottom" },
                { value: "top", label: "Top" },
                { value: "left", label: "Left" },
                { value: "right", label: "Right" },
              ]}
              onChange={(v) => {
                setSide(v as DrawerSide);
                setOpen(false);
              }}
            />
          )}
        </>
      }
    >
      {variant === "sides" ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {(["top", "right", "bottom", "left"] as const).map((dir) => (
            <Button
              key={dir}
              size="sm"
              variant="outline"
              className="capitalize"
              onClick={() => {
                setSide(dir);
                setOpen(true);
              }}
            >
              {dir}
            </Button>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            {variant === "scrollable"
              ? "Scrollable Content"
              : variant === "form"
              ? "Edit Profile"
              : "Open Drawer"}
          </Button>
        </div>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={cn(
              "fixed inset-0 z-[70] bg-black/45 ds-overlay flex",
              overlayAlignClass
            )}
            onClick={() => setOpen(false)}
          >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={borderStyle}
            className={cn(
              "bg-popover text-popover-foreground border-solid border-foreground/15 p-6 gap-4 shadow-modal",
              panelShapeClass
            )}
          >
            {side === "bottom" && (
              <div className="w-10 h-1.5 rounded-full bg-muted-foreground/25 mx-auto shrink-0" />
            )}

            <div className="space-y-1 shrink-0">
              <h4 className="ds-heading text-lg font-medium">
                {variant === "goal"
                  ? "Move Goal"
                  : variant === "form"
                  ? "Edit profile"
                  : "Move Goal"}
              </h4>
              <p className="text-xs text-muted-foreground">
                {variant === "goal"
                  ? "Set your daily activity goal."
                  : variant === "form"
                  ? "Make changes to your profile here. Click save when you're done."
                  : "Set your daily activity goal."}
              </p>
            </div>

            {variant === "goal" && (
              <div className="space-y-4 py-1">
                <div className="flex items-center justify-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className="rounded-full"
                    aria-label="Decrease goal"
                    disabled={goal <= 200}
                    onClick={() => setGoal((g) => Math.max(200, g - 10))}
                  >
                    <LiveIcon name="minus" size={14} />
                  </Button>
                  <div className="text-center min-w-[120px]">
                    <div className="text-4xl font-bold tracking-tight tabular-nums text-foreground">
                      {goal}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Calories/day
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className="rounded-full"
                    aria-label="Increase goal"
                    disabled={goal >= 400}
                    onClick={() => setGoal((g) => Math.min(400, g + 10))}
                  >
                    <LiveIcon name="plus" size={14} />
                  </Button>
                </div>

                <div className="h-20 flex items-end justify-between gap-1.5 px-2">
                  {GOAL_BARS.map((val, idx) => {
                    const pct = Math.min(
                      100,
                      Math.max(20, Math.round((val / 400) * (goal / 350) * 100))
                    );
                    return (
                      <div
                        key={idx}
                        style={{ height: `${pct}%` }}
                        className="flex-1 rounded-t-sm bg-primary/80 transition-all"
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {(variant === "scrollable" || variant === "sides") && (
              <div className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-3 text-xs text-muted-foreground leading-relaxed max-h-60">
                {Array.from({ length: 6 }, (_, i) => (
                  <p key={i}>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                    eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                    enim ad minim veniam, quis nostrud exercitation ullamco laboris
                    nisi ut aliquip ex ea commodo consequat.
                  </p>
                ))}
              </div>
            )}

            {variant === "form" && (
              <div className="space-y-3 text-xs flex-1">
                <div className="space-y-1.5">
                  <label htmlFor="drawer-name" className="font-medium block">
                    Name
                  </label>
                  <input
                    id="drawer-name"
                    type="text"
                    defaultValue="Des Studio"
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-xs text-foreground focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="drawer-username" className="font-medium block">
                    Username
                  </label>
                  <input
                    id="drawer-username"
                    type="text"
                    defaultValue="@des-system"
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 font-mono text-[11px] text-foreground focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1 mt-auto shrink-0">
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  setOpen(false);
                  toast.success(
                    variant === "goal"
                      ? `Goal set to ${goal} cal/day`
                      : variant === "form"
                      ? "Saved profile changes"
                      : "Submitted"
                  );
                }}
              >
                {variant === "form" ? "Save changes" : "Submit"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
            </div>

            {side === "top" && (
              <div className="w-10 h-1.5 rounded-full bg-muted-foreground/25 mx-auto shrink-0" />
            )}
          </div>
        </div>,
        document.body
      )}
    </ComponentDocCard>
  );
};
