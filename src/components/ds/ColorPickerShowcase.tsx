import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { LiveIcon } from "./LiveIcon";

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const s1 = s / 100;
  const v1 = v / 100;
  const c = v1 * s1;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v1 - c;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function hexToHsv(hex: string): [number, number, number] | null {
  const clean = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return [Math.round(h), Math.round(s), Math.round(v)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const r1 = r / 255,
    g1 = g / 255,
    b1 = b / 255;
  const max = Math.max(r1, g1, b1),
    min = Math.min(r1, g1, b1);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r1) h = (g1 - b1) / d + (g1 < b1 ? 6 : 0);
    else if (max === g1) h = (b1 - r1) / d + 2;
    else h = (r1 - g1) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export interface ColorInputControlProps {
  id?: string;
  status?: "default" | "focus" | "invalid" | "disabled";
  className?: string;
}

export const ColorInputControl: React.FC<ColorInputControlProps> = ({
  id = "input-color-playground",
  status = "default",
  className,
}) => {
  const { config, scales } = useDesignSystem();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<"hex" | "rgb" | "hsl">("hex");
  const [hue, setHue] = useState(252);
  const [sat, setSat] = useState(62);
  const [val, setVal] = useState(92);
  const [alpha, setAlpha] = useState(100);
  const [draftHex, setDraftHex] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const [r, g, b] = hsvToRgb(hue, sat, val);
  const hex = rgbToHex(r, g, b);
  const [hslH, hslS, hslL] = rgbToHsl(r, g, b);

  const formattedValue =
    format === "hex"
      ? alpha < 100
        ? `${hex}${Math.round((alpha / 100) * 255)
            .toString(16)
            .padStart(2, "0")
            .toUpperCase()}`
        : hex
      : format === "rgb"
      ? alpha < 100
        ? `rgba(${r}, ${g}, ${b}, ${(alpha / 100).toFixed(2)})`
        : `rgb(${r}, ${g}, ${b})`
      : alpha < 100
      ? `hsla(${hslH}, ${hslS}%, ${hslL}%, ${(alpha / 100).toFixed(2)})`
      : `hsl(${hslH}, ${hslS}%, ${hslL}%)`;

  const applyHex = (nextHex: string) => {
    const parsed = hexToHsv(nextHex);
    if (!parsed) return false;
    setHue(parsed[0]);
    setSat(parsed[1]);
    setVal(parsed[2]);
    return true;
  };

  const updateFromPointer = useCallback((clientX: number, clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setSat(Math.round(x * 100));
    setVal(Math.round((1 - y) * 100));
    setDraftHex(null);
  }, []);

  const handleAreaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleAreaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handleEyedropper = async () => {
    const win = window as unknown as {
      EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
    };
    if (!win.EyeDropper) {
      toast.info("EyeDropper API is supported in Chromium browsers");
      return;
    }
    try {
      const result = await new win.EyeDropper().open();
      applyHex(result.sRGBHex);
      setDraftHex(null);
      toast.success(`Picked ${result.sRGBHex.toUpperCase()}`);
    } catch {
      // user cancelled
    }
  };

  const swatches = [
    scales.primaryActiveHex,
    scales.secondaryActiveHex,
    scales.tertiaryActiveHex,
    "#EF4444",
    "#F59E0B",
    "#10B981",
    "#3B82F6",
    "#171717",
  ];

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex-1",
        status === "disabled" && "opacity-45 pointer-events-none",
        className
      )}
    >
      <div
        style={{ borderWidth: "var(--control-border-width)" }}
        className={cn(
          "w-full h-9 px-2.5 rounded-control border-solid border-foreground/15 flex items-center gap-2 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25",
          config.borderMode === "none" || config.borderMode === "surfaces"
            ? "bg-foreground/[0.045] dark:bg-white/[0.06]"
            : config.borderMode === "all"
            ? "bg-foreground/[0.03] dark:bg-white/[0.04]"
            : "bg-background",
          status === "focus" && "border-primary ring-2 ring-primary/25",
          status === "invalid" && "border-red-500 ring-2 ring-red-500/20"
        )}
      >
        <button
          type="button"
          disabled={status === "disabled"}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle color picker"
          aria-expanded={open}
          className="h-5 w-5 shrink-0 rounded-sm ring-1 ring-inset ring-foreground/20 hover:scale-105 transition-transform cursor-pointer relative overflow-hidden bg-[repeating-conic-gradient(#80808033_0%_25%,transparent_0%_50%)] bg-[length:6px_6px]"
        >
          <span
            className="absolute inset-0 block"
            style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha / 100})` }}
          />
        </button>

        <input
          id={id}
          type="text"
          disabled={status === "disabled"}
          aria-invalid={status === "invalid"}
          value={draftHex ?? formattedValue}
          onChange={(e) => {
            const next = e.target.value;
            setDraftHex(next);
            if (format === "hex" && applyHex(next)) {
              setDraftHex(null);
            }
          }}
          onBlur={() => setDraftHex(null)}
          placeholder="#6366F1"
          className="flex-1 min-w-0 bg-transparent text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none"
        />

        <button
          type="button"
          disabled={status === "disabled"}
          onClick={() => setFormat((f) => (f === "hex" ? "rgb" : f === "rgb" ? "hsl" : "hex"))}
          title="Switch color format"
          className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
        >
          {format}
        </button>

        <button
          type="button"
          disabled={status === "disabled"}
          onClick={() => setOpen((o) => !o)}
          aria-label="Open color popover"
          className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
        >
          <LiveIcon
            name="chevron-down"
            size={13}
            className={cn("transition-transform", open && "rotate-180")}
          />
        </button>
      </div>

      {open && (
        <div
          style={{ borderWidth: "var(--border-width)" }}
          className="absolute left-0 top-full mt-1.5 z-30 w-[252px] rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 shadow-elevated p-3 space-y-3"
        >
          {/* 2D Saturation / Brightness Spectrum */}
          <div
            ref={areaRef}
            onPointerDown={handleAreaPointerDown}
            onPointerMove={handleAreaPointerMove}
            style={{ backgroundColor: `hsl(${hue}, 100%, 50%)` }}
            className="relative h-32 w-full rounded-control overflow-hidden cursor-crosshair select-none touch-none"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
            <div
              style={{
                left: `${sat}%`,
                top: `${100 - val}%`,
                backgroundColor: hex,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white shadow-md pointer-events-none"
            />
          </div>

          {/* Sliders + Eyedropper */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleEyedropper}
              title="Pick color from screen"
              aria-label="Pick color from screen"
              className="h-7 w-7 shrink-0 rounded-control bg-muted hover:bg-accent text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <LiveIcon name="sliders" size={13} />
            </button>

            <div className="flex-1 space-y-2">
              <input
                type="range"
                min={0}
                max={360}
                value={hue}
                onChange={(e) => {
                  setHue(Number(e.target.value));
                  setDraftHex(null);
                }}
                aria-label="Hue"
                style={{
                  background:
                    "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
                }}
                className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-white"
              />

              <div className="relative h-2.5 w-full rounded-full overflow-hidden bg-[repeating-conic-gradient(#80808033_0%_25%,transparent_0%_50%)] bg-[length:8px_8px]">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={alpha}
                  onChange={(e) => {
                    setAlpha(Number(e.target.value));
                    setDraftHex(null);
                  }}
                  aria-label="Alpha"
                  style={{
                    background: `linear-gradient(to right, transparent, ${hex})`,
                  }}
                  className="w-full h-full appearance-none cursor-pointer accent-white block"
                />
              </div>
            </div>
          </div>

          {/* Value + Copy */}
          <div className="flex items-center gap-1.5">
            <div
              className="h-7 w-7 shrink-0 rounded-control border border-foreground/15"
              style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha / 100})` }}
            />
            <input
              type="text"
              readOnly
              value={formattedValue}
              className="flex-1 min-w-0 h-7 px-2 rounded-control bg-muted text-foreground font-mono text-[11px] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(formattedValue);
                toast.success(`Copied ${formattedValue}`);
              }}
              title="Copy color"
              aria-label="Copy color"
              className="h-7 w-7 shrink-0 rounded-control bg-muted hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
            >
              <LiveIcon name="copy" size={12} />
            </button>
          </div>

          {/* Swatches */}
          <div className="grid grid-cols-8 gap-1.5 pt-1 border-t border-border/60">
            {swatches.map((sw, idx) => (
              <button
                key={`${sw}-${idx}`}
                type="button"
                onClick={() => {
                  applyHex(sw);
                  setDraftHex(null);
                }}
                style={{ backgroundColor: sw }}
                className="h-5 w-full rounded-sm ring-1 ring-inset ring-foreground/15 hover:scale-110 transition-transform cursor-pointer"
                title={sw}
                aria-label={`Select swatch ${sw}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
