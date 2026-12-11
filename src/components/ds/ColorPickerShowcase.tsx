import React, { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const s1 = s / 100;
  const v1 = v / 100;
  const c = v1 * s1;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v1 - c;
  let r = 0, g = 0, b = 0;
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

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const r1 = r / 255, g1 = g / 255, b1 = b / 255;
  const max = Math.max(r1, g1, b1), min = Math.min(r1, g1, b1);
  let h = 0, s = 0;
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

export const ColorPickerShowcase: React.FC = () => {
  const { scales } = useDesignSystem();
  const [variant, setVariant] = useState<"popover" | "inline" | "swatch">("inline");
  const [format, setFormat] = useState<"hex" | "rgb" | "hsl">("hex");
  const [showAlpha, setShowAlpha] = useState(true);
  const [showSwatches, setShowSwatches] = useState(true);
  const [showEyedropper, setShowEyedropper] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const [hue, setHue] = useState(252);
  const [sat, setSat] = useState(62);
  const [val, setVal] = useState(92);
  const [alpha, setAlpha] = useState(100);

  const areaRef = useRef<HTMLDivElement>(null);

  const [r, g, b] = hsvToRgb(hue, sat, val);
  const hex = rgbToHex(r, g, b);
  const [hslH, hslS, hslL] = rgbToHsl(r, g, b);

  const formattedValue =
    format === "hex"
      ? showAlpha && alpha < 100
        ? `${hex}${Math.round((alpha / 100) * 255)
            .toString(16)
            .padStart(2, "0")
            .toUpperCase()}`
        : hex
      : format === "rgb"
      ? showAlpha && alpha < 100
        ? `rgba(${r}, ${g}, ${b}, ${(alpha / 100).toFixed(2)})`
        : `rgb(${r}, ${g}, ${b})`
      : showAlpha && alpha < 100
      ? `hsla(${hslH}, ${hslS}%, ${hslL}%, ${(alpha / 100).toFixed(2)})`
      : `hsl(${hslH}, ${hslS}%, ${hslL}%)`;

  const updateFromPointer = useCallback((clientX: number, clientY: number) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setSat(Math.round(x * 100));
    setVal(Math.round((1 - y) * 100));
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

  const pickerPanel = (
    <div
      style={{ borderWidth: "var(--border-width)" }}
      className="w-[248px] rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 shadow-elevated p-3 space-y-3"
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
        {showEyedropper && (
          <button
            type="button"
            onClick={handleEyedropper}
            title="Pick color from screen"
            aria-label="Pick color from screen"
            className="h-7 w-7 shrink-0 rounded-control bg-muted hover:bg-accent text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <LiveIcon name="sliders" size={13} />
          </button>
        )}

        <div className="flex-1 space-y-2">
          {/* Hue slider */}
          <input
            type="range"
            min={0}
            max={360}
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
            aria-label="Hue"
            style={{
              background:
                "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
            }}
            className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-white"
          />

          {/* Alpha slider */}
          {showAlpha && (
            <div className="relative h-2.5 w-full rounded-full overflow-hidden bg-[repeating-conic-gradient(#80808033_0%_25%,transparent_0%_50%)] bg-[length:8px_8px]">
              <input
                type="range"
                min={0}
                max={100}
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
                aria-label="Alpha"
                style={{
                  background: `linear-gradient(to right, transparent, ${hex})`,
                }}
                className="w-full h-full appearance-none cursor-pointer accent-white block"
              />
            </div>
          )}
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
      {showSwatches && (
        <div className="grid grid-cols-8 gap-1.5 pt-1 border-t border-border/60">
          {swatches.map((sw, idx) => (
            <button
              key={`${sw}-${idx}`}
              type="button"
              onClick={() => toast.info(`Selected ${sw}`)}
              style={{ backgroundColor: sw }}
              className="h-5 w-full rounded-sm ring-1 ring-inset ring-foreground/15 hover:scale-110 transition-transform cursor-pointer"
              title={sw}
              aria-label={`Select swatch ${sw}`}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <ComponentDocCard
      id="color-picker"
      name="Color Picker"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "inline", label: "Inline" },
              { value: "popover", label: "Input · Popover" },
              { value: "swatch", label: "Swatch · Popover" },
            ]}
            onChange={(v) => {
              setVariant(v as typeof variant);
              setPopoverOpen(false);
            }}
          />
          <PlaygroundSelect
            label="Format"
            value={format}
            options={[
              { value: "hex", label: "HEX" },
              { value: "rgb", label: "RGB" },
              { value: "hsl", label: "HSL" },
            ]}
            onChange={(v) => setFormat(v as typeof format)}
          />
          <div className="flex flex-wrap items-center gap-3.5 ml-auto">
            <PlaygroundCheck label="Alpha" checked={showAlpha} onChange={setShowAlpha} />
            <PlaygroundCheck label="Swatches" checked={showSwatches} onChange={setShowSwatches} />
            <PlaygroundCheck
              label="Eyedropper"
              checked={showEyedropper}
              onChange={setShowEyedropper}
            />
          </div>
        </>
      }
    >
      {variant === "inline" ? (
        pickerPanel
      ) : (
        <div className="relative flex flex-col items-center">
          {variant === "popover" ? (
            <button
              type="button"
              onClick={() => setPopoverOpen((o) => !o)}
              style={{ borderWidth: "var(--control-border-width)" }}
              className="h-9 px-3 rounded-control border-solid border-foreground/15 bg-foreground/[0.045] dark:bg-white/[0.06] inline-flex items-center gap-2.5 text-xs font-mono text-foreground hover:bg-accent/60 transition-colors cursor-pointer"
            >
              <span
                className="h-4 w-4 rounded-sm ring-1 ring-inset ring-foreground/20 shrink-0"
                style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha / 100})` }}
              />
              <span>{formattedValue}</span>
              <LiveIcon
                name="chevron-down"
                size={12}
                className={cn("text-muted-foreground transition-transform", popoverOpen && "rotate-180")}
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPopoverOpen((o) => !o)}
              aria-label="Open color picker"
              className="h-9 w-9 rounded-full ring-2 ring-offset-2 ring-offset-background ring-foreground/20 hover:scale-105 transition-transform cursor-pointer"
              style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha / 100})` }}
            />
          )}

          {popoverOpen && <div className="mt-2 z-20">{pickerPanel}</div>}
        </div>
      )}
    </ComponentDocCard>
  );
};
