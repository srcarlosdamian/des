import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type DrawerVariant = "goal" | "scrollable" | "form";
type DrawerSide = "bottom" | "top" | "left" | "right";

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
      ? "w-full max-w-lg rounded-t-card border-t border-x"
      : side === "top"
      ? "w-full max-w-lg rounded-b-card border-b border-x"
      : side === "left"
      ? "h-full w-full max-w-sm rounded-r-card border-r flex flex-col"
      : "h-full w-full max-w-sm rounded-l-card border-l flex flex-col";

  const borderStyle: React.CSSProperties =
    side === "bottom"
      ? { borderTopWidth: "var(--border-width)", borderLeftWidth: "var(--border-width)", borderRightWidth: "var(--border-width)" }
      : side === "top"
      ? { borderBottomWidth: "var(--border-width)", borderLeftWidth: "var(--border-width)", borderRightWidth: "var(--border-width)" }
      : side === "left"
      ? { borderRightWidth: "var(--border-width)" }
      : { borderLeftWidth: "var(--border-width)" };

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
              { value: "scrollable", label: "Scrollable" },
              { value: "form", label: "Form" },
            ]}
            onChange={(v) => {
              setVariant(v as DrawerVariant);
              setOpen(false);
            }}
          />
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
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          Open Drawer
        </Button>
      </div>

      {open && (
        <div
          className={cn(
            "fixed inset-0 z-50 bg-black/45 ds-overlay flex",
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
              "bg-popover text-popover-foreground border-solid border-foreground/15 p-6 space-y-4 shadow-modal",
              panelShapeClass
            )}
          >
            {side === "bottom" && (
              <div className="w-10 h-1.5 rounded-full bg-muted-foreground/25 mx-auto shrink-0" />
            )}

            <div className="space-y-1">
              <h4 className="ds-heading text-lg font-medium">
                {variant === "goal"
                  ? "Move Goal"
                  : variant === "scrollable"
                  ? "Release Notes"
                  : "Edit Profile"}
              </h4>
              <p className="text-xs text-muted-foreground">
                {variant === "goal"
                  ? "Set your daily activity goal."
                  : variant === "scrollable"
                  ? "Review the latest design system updates."
                  : "Make changes to your workspace profile here."}
              </p>
            </div>

            {variant === "goal" && (
              <div className="py-2 flex items-center justify-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Decrease goal"
                  disabled={goal <= 200}
                  onClick={() => setGoal((g) => Math.max(200, g - 10))}
                >
                  <LiveIcon name="minus" size={14} />
                </Button>
                <div className="text-center min-w-[110px]">
                  <div className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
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
                  aria-label="Increase goal"
                  disabled={goal >= 400}
                  onClick={() => setGoal((g) => Math.min(400, g + 10))}
                >
                  <LiveIcon name="plus" size={14} />
                </Button>
              </div>
            )}

            {variant === "scrollable" && (
              <div className="max-h-48 overflow-y-auto pr-2 space-y-3 text-xs text-muted-foreground leading-relaxed flex-1">
                <p>
                  All surface, border, and elevation tokens are synchronized across
                  buttons, inputs, popovers, and drawers without duplicating CSS
                  overrides.
                </p>
                <p>
                  Side-anchored drawers support bottom, top, left, and right
                  directions while respecting active glass and shadow scopes.
                </p>
                <p>
                  Keyboard navigation and Escape dismissal are enabled by default
                  alongside backdrop click-to-close behavior.
                </p>
                <p>
                  Exported CSS and JSON tokens remain aligned with every live
                  change made in the studio inspector.
                </p>
              </div>
            )}

            {variant === "form" && (
              <div className="space-y-3 text-xs flex-1">
                <div className="space-y-1.5">
                  <label htmlFor="drawer-email" className="font-medium block">
                    Email
                  </label>
                  <input
                    id="drawer-email"
                    type="email"
                    defaultValue="team@des.system"
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-xs text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="drawer-role" className="font-medium block">
                    Workspace handle
                  </label>
                  <input
                    id="drawer-role"
                    type="text"
                    defaultValue="@des-core"
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 font-mono text-[11px] text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1 mt-auto">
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
                      : "Confirmed"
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
        </div>
      )}
    </ComponentDocCard>
  );
};
