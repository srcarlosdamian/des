import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type DropdownVariant =
  | "basic"
  | "submenu"
  | "shortcuts"
  | "icons"
  | "checkboxes"
  | "radio"
  | "destructive"
  | "avatar"
  | "complex";

export const DropdownMenuShowcase: React.FC = () => {
  const [variant, setVariant] = useState<DropdownVariant>("basic");
  const [open, setOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [showIcons, setShowIcons] = useState(true);
  const [menuDisabled, setMenuDisabled] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(true);

  const [checks, setChecks] = useState({
    statusBar: true,
    activityBar: false,
    panel: false,
  });
  const [position, setPosition] = useState<"top" | "bottom" | "right">("bottom");

  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSubOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSubOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const effectiveIcons =
    variant === "icons" || variant === "complex" || variant === "destructive"
      ? true
      : variant === "basic" || variant === "checkboxes" || variant === "radio"
      ? false
      : showIcons;

  const effectiveShortcuts =
    variant === "shortcuts" || variant === "complex"
      ? true
      : variant === "basic" || variant === "checkboxes" || variant === "radio"
      ? false
      : showShortcuts;

  const fire = (msg: string) => {
    toast.success(msg);
    setOpen(false);
    setSubOpen(false);
  };

  const renderItem = (
    label: string,
    opts?: {
      icon?: string;
      shortcut?: string;
      destructive?: boolean;
      disabled?: boolean;
      onClick?: () => void;
    }
  ) => (
    <button
      key={label}
      type="button"
      disabled={opts?.disabled}
      onClick={opts?.onClick ?? (() => fire(label))}
      className={cn(
        "w-full px-2.5 py-1.5 rounded-control flex items-center justify-between gap-3 text-left transition-colors cursor-pointer",
        opts?.disabled && "opacity-45 pointer-events-none",
        opts?.destructive
          ? "text-red-600 dark:text-red-400 hover:bg-red-500/10"
          : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <span className="flex items-center gap-2 min-w-0">
        {effectiveIcons && opts?.icon && (
          <LiveIcon
            name={opts.icon}
            size={14}
            className={opts.destructive ? "" : "text-muted-foreground"}
          />
        )}
        <span className="truncate">{label}</span>
      </span>
      {effectiveShortcuts && opts?.shortcut && (
        <kbd className="font-mono text-[10px] text-muted-foreground shrink-0">
          {opts.shortcut}
        </kbd>
      )}
    </button>
  );

  return (
    <ComponentDocCard
      id="dropdown-menu"
      name="Dropdown Menu"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "basic", label: "Basic" },
              { value: "submenu", label: "Submenu" },
              { value: "shortcuts", label: "Shortcuts" },
              { value: "icons", label: "Icons" },
              { value: "checkboxes", label: "Checkboxes" },
              { value: "radio", label: "Radio Group" },
              { value: "destructive", label: "Destructive" },
              { value: "avatar", label: "Avatar" },
              { value: "complex", label: "Complex" },
            ]}
            onChange={(v) => {
              setVariant(v as DropdownVariant);
              setOpen(false);
              setSubOpen(false);
            }}
          />
          <div className="flex flex-wrap items-center gap-3.5 ml-auto">
            <PlaygroundCheck
              label="Icons"
              checked={effectiveIcons}
              onChange={setShowIcons}
            />
            <PlaygroundCheck
              label="Shortcuts"
              checked={effectiveShortcuts}
              onChange={setShowShortcuts}
            />
            <PlaygroundCheck
              label="Disabled"
              checked={menuDisabled}
              onChange={(next) => {
                setMenuDisabled(next);
                if (next) {
                  setOpen(false);
                  setSubOpen(false);
                }
              }}
            />
          </div>
        </>
      }
    >
      <div ref={wrapRef} className={cn("relative inline-block", menuDisabled && "opacity-45 pointer-events-none")}>
        {variant === "avatar" ? (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            style={{ borderWidth: "var(--control-border-width)" }}
            className="inline-flex items-center gap-2.5 h-10 pl-1.5 pr-3 rounded-full border-solid border-foreground/15 bg-card hover:bg-muted/70 transition-colors cursor-pointer"
          >
            <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold flex items-center justify-center">
              CD
            </span>
            <span className="text-left leading-tight">
              <span className="block text-xs font-medium text-foreground">
                Carlos D.
              </span>
              <span className="block text-[10px] text-muted-foreground">
                carlosdamian.com
              </span>
            </span>
            <LiveIcon name="chevrons-up-down" size={13} className="text-muted-foreground" />
          </button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setOpen((o) => !o)}
          >
            <span>Open</span>
            <LiveIcon
              name="chevron-down"
              size={13}
              className={cn("text-muted-foreground transition-transform", open && "rotate-180")}
            />
          </Button>
        )}

        {open && (
          <div
            style={{ borderWidth: "var(--panel-border-width)" }}
            className="absolute left-0 top-full mt-1.5 w-56 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-1.5 shadow-elevated text-xs space-y-0.5 z-50"
          >
            {variant === "checkboxes" && (
              <>
                <div className="px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                  Appearance
                </div>
                <div className="my-1 border-t border-border/60" />
                {(
                  [
                    { key: "statusBar", label: "Status Bar" },
                    { key: "activityBar", label: "Activity Bar" },
                    { key: "panel", label: "Panel" },
                  ] as const
                ).map((item) => {
                  const active = checks[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={active}
                      onClick={() =>
                        setChecks((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-control flex items-center justify-between hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
                    >
                      <span>{item.label}</span>
                      {active && (
                        <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                      )}
                    </button>
                  );
                })}
              </>
            )}

            {variant === "radio" && (
              <>
                <div className="px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                  Panel Position
                </div>
                <div className="my-1 border-t border-border/60" />
                {(["top", "bottom", "right"] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    role="menuitemradio"
                    aria-checked={position === pos}
                    onClick={() => setPosition(pos)}
                    className="w-full px-2.5 py-1.5 rounded-control flex items-center justify-between capitalize hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
                  >
                    <span>{pos}</span>
                    {position === pos && (
                      <LiveIcon name="check" size={13} className="text-foreground shrink-0" />
                    )}
                  </button>
                ))}
              </>
            )}

            {variant === "destructive" && (
              <>
                {renderItem("Edit", { icon: "edit" })}
                {renderItem("Duplicate", { icon: "copy" })}
                {renderItem("Share", { icon: "share" })}
                <div className="my-1 border-t border-border/60" />
                {renderItem("Delete", {
                  icon: "trash",
                  destructive: true,
                  onClick: () => {
                    toast.error("Deleted item");
                    setOpen(false);
                  },
                })}
              </>
            )}

            {(variant === "basic" ||
              variant === "shortcuts" ||
              variant === "icons" ||
              variant === "submenu" ||
              variant === "avatar" ||
              variant === "complex") && (
              <>
                <div className="px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                  {variant === "avatar" ? "carlos@des.system" : "My Account"}
                </div>
                <div className="my-1 border-t border-border/60" />
                {renderItem("Profile", { icon: "user", shortcut: "⇧⌘P" })}
                {renderItem("Billing", { icon: "credit-card", shortcut: "⌘B" })}
                {renderItem("Settings", { icon: "settings", shortcut: "⌘S" })}

                {(variant === "submenu" || variant === "complex") && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSubOpen((s) => !s)}
                      className="w-full px-2.5 py-1.5 rounded-control flex items-center justify-between hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        {effectiveIcons && (
                          <LiveIcon name="users" size={14} className="text-muted-foreground" />
                        )}
                        <span>Invite users</span>
                      </span>
                      <LiveIcon name="chevron-right" size={13} className="text-muted-foreground" />
                    </button>

                    {subOpen && (
                      <div
                        style={{ borderWidth: "var(--panel-border-width)" }}
                        className="absolute left-full top-0 ml-1 w-44 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-1.5 shadow-elevated space-y-0.5 z-40"
                      >
                        {renderItem("Email", { icon: "mail" })}
                        {renderItem("Message", { icon: "message-square" })}
                        <div className="my-1 border-t border-border/60" />
                        {renderItem("Copy invite link", { icon: "copy" })}
                      </div>
                    )}
                  </div>
                )}

                {variant === "complex" && (
                  <>
                    <div className="my-1 border-t border-border/60" />
                    <button
                      type="button"
                      onClick={() =>
                        setChecks((prev) => ({ ...prev, statusBar: !prev.statusBar }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-control flex items-center gap-2 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
                    >
                      <span className="w-3.5 inline-flex items-center justify-center">
                        {checks.statusBar && <LiveIcon name="check" size={12} />}
                      </span>
                      <span>Show Status Bar</span>
                    </button>
                  </>
                )}

                <div className="my-1 border-t border-border/60" />
                {renderItem("Support", { icon: "help-circle" })}
                {renderItem("API (coming soon)", { icon: "code", disabled: true })}
                <div className="my-1 border-t border-border/60" />
                {renderItem("Log out", {
                  icon: "log-out",
                  shortcut: "⇧⌘Q",
                  destructive: variant === "complex",
                })}
              </>
            )}
          </div>
        )}
      </div>
    </ComponentDocCard>
  );
};
