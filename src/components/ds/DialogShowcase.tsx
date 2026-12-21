import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type DialogVariant = "basic" | "share" | "scrollable";

export const DialogShowcase: React.FC = () => {
  const { config } = useDesignSystem();
  const [variant, setVariant] = useState<DialogVariant>("basic");
  const [showCloseButton, setShowCloseButton] = useState(true);
  const [open, setOpen] = useState(false);

  const shareUrl = "https://srcarlosdamian.github.io/des";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <ComponentDocCard
      id="dialog"
      name="Dialog"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "basic", label: "Basic" },
              { value: "share", label: "Share Link" },
              { value: "scrollable", label: "Scrollable" },
            ]}
            onChange={(v) => {
              setVariant(v as DialogVariant);
              setOpen(false);
            }}
          />
          <PlaygroundCheck
            label="Close button"
            checked={showCloseButton}
            onChange={setShowCloseButton}
            className="ml-auto"
          />
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          {variant === "basic"
            ? "Edit Profile"
            : variant === "share"
            ? "Share"
            : "Scrollable Content"}
        </Button>
      </div>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-black/45 ds-overlay flex items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{ borderWidth: "var(--panel-border-width)" }}
            className="w-full max-w-md rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 p-6 shadow-modal space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="ds-heading text-lg font-medium">
                  {variant === "basic"
                    ? "Edit profile"
                    : variant === "share"
                    ? "Share link"
                    : "Design Token Specification"}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {variant === "basic"
                    ? "Make changes to your workspace profile here. Click save when you're done."
                    : variant === "share"
                    ? "Anyone who has this link will be able to view this design system."
                    : "Review the active token contract before exporting."}
                </p>
              </div>
              {showCloseButton && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                >
                  <LiveIcon name="x" size={15} />
                </Button>
              )}
            </div>

            {variant === "basic" && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1.5">
                  <label htmlFor="dlg-name" className="font-medium block">
                    System name
                  </label>
                  <input
                    id="dlg-name"
                    defaultValue={config.systemName}
                    style={{
                      borderWidth: "var(--control-border-width)",
                      backgroundColor: "var(--input-bg)",
                    }}
                    className="w-full h-9 px-3 rounded-control border-solid border-foreground/15 text-xs text-foreground focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="dlg-username" className="font-medium block">
                    Namespace
                  </label>
                  <input
                    id="dlg-username"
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

            {variant === "share" && (
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  aria-label="Share URL"
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="flex-1 min-w-0 h-9 px-3 rounded-control border-solid border-foreground/15 font-mono text-[11px] text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Copy link"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    toast.success("Copied link to clipboard");
                  }}
                >
                  <LiveIcon name="copy" size={14} />
                </Button>
              </div>
            )}

            {variant === "scrollable" && (
              <div className="max-h-48 overflow-y-auto pr-2 space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Every component in Des reads directly from semantic CSS variables
                  including surface fills, border widths, control radii, and elevation
                  tokens.
                </p>
                <p>
                  Surface materials such as Frosted Glass and Liquid Crystal apply
                  real-time backdrop blur and specular rim lighting only to the
                  selected component scopes without breaking text contrast.
                </p>
                <p>
                  Typography scales, icon libraries, and stroke weights propagate
                  across atoms, molecules, and organisms consistently when switching
                  presets or customizing individual tokens.
                </p>
                <p>
                  Exported CSS variables, Tailwind presets, and JSON token manifests
                  stay synchronized with the active preview state.
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
              {variant === "share" ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setOpen(false)}
                >
                  Close
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setOpen(false);
                      toast.success(
                        variant === "basic" ? "Saved profile changes" : "Accepted specification"
                      );
                    }}
                  >
                    {variant === "basic" ? "Save changes" : "Continue"}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </ComponentDocCard>
  );
};
