import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* Shared Modular control primitives (dark-only Abstro skin). */

export const ModSection: React.FC<{
  title?: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
  card?: boolean;
}> = ({ title, meta, children, card }) => (
  <section
    className={cn(
      "space-y-3",
      card && "rounded-xl bg-[#17191C] border-[1px] border-solid border-[#26282B] p-3"
    )}
  >
    {title && (
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9EA4AD]">
          {title}
        </h4>
        {meta && <span className="text-[10px] text-[#6E747D] font-mono">{meta}</span>}
      </div>
    )}
    {children}
  </section>
);

export const ModSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = "", format, onChange }) => {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-[11px]">
        <span className="text-[#D3D5D9]">{label}</span>
        <span className="font-mono text-[#E3E5E8] tabular-nums">
          {format ? format(value) : `${value}${unit}`}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #E3E5E8 0%, #E3E5E8 ${pct}%, #26282B ${pct}%, #26282B 100%)`,
        }}
        className="mod-range w-full h-1 rounded-full appearance-none cursor-pointer"
      />
    </label>
  );
};

export const ModSelect: React.FC<{
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}> = ({ label, value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);
  const current = options.find((o) => o.value === value);
  return (
    <div className="space-y-1.5" ref={ref}>
      {label && (
        <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9EA4AD]">
          {label}
        </span>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full h-9 px-3 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] text-xs text-[#E3E5E8] font-medium flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="truncate">{current?.label ?? value}</span>
          <ChevronDown
            size={14}
            className={cn("text-[#9EA4AD] transition-transform", open && "rotate-180")}
          />
        </button>
        {open && (
          <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border-[1px] border-solid border-[#26282B] bg-[#17191C] shadow-xl p-1.5 z-50 space-y-0.5 max-h-64 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full px-2.5 py-1.5 rounded-lg text-xs text-left flex items-center justify-between transition-colors cursor-pointer",
                  opt.value === value
                    ? "bg-[#26282B] text-[#E3E5E8] font-semibold"
                    : "text-[#9EA4AD] hover:bg-[#26282B]/60 hover:text-[#E3E5E8]"
                )}
              >
                <span>{opt.label}</span>
                {opt.value === value && <Check size={12} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ModToggle: React.FC<{
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}> = ({ label, hint, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
  >
    <span>
      <span className="block text-[11px] text-[#D3D5D9]">{label}</span>
      {hint && <span className="block text-[10px] text-[#6E747D]">{hint}</span>}
    </span>
    <span
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors",
        checked ? "bg-[#E3E5E8]" : "bg-[#26282B]"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-4 w-4 rounded-full transition-all",
          checked ? "left-[18px] bg-[#17191C]" : "left-0.5 bg-[#9EA4AD]"
        )}
      />
    </span>
  </button>
);

export const ModSegmented: React.FC<{
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}> = ({ value, options, onChange }) => (
  <div className="flex p-0.5 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B]">
    {options.map((opt) => (
      <button
        key={opt.value}
        type="button"
        onClick={() => onChange(opt.value)}
        className={cn(
          "flex-1 h-7 rounded-lg text-[11px] font-medium transition-colors cursor-pointer",
          opt.value === value
            ? "bg-[#26282B] text-[#E3E5E8] font-semibold"
            : "text-[#9EA4AD] hover:text-[#E3E5E8]"
        )}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const ModColorField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => (
  <div className="space-y-1.5">
    <span className="flex items-center justify-between text-[11px]">
      <span className="text-[#D3D5D9]">{label}</span>
      <span className="font-mono text-[10px] text-[#6E747D] uppercase">{value}</span>
    </span>
    <div className="flex items-center gap-2">
      <label
        className="relative h-9 w-9 shrink-0 rounded-[10px] border-[1px] border-solid border-[#26282B] overflow-hidden cursor-pointer"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="absolute inset-0 opacity-0 cursor-pointer"
          aria-label={label}
        />
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          const v = e.target.value.trim();
          if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v.toUpperCase());
        }}
        className="flex-1 min-w-0 h-9 px-3 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B] focus:border-[#4F555E] text-xs font-mono text-[#E3E5E8] uppercase focus:outline-none"
      />
    </div>
  </div>
);

export const ModButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" }
> = ({ variant = "outline", className, children, ...props }) => (
  <button
    type="button"
    {...props}
    className={cn(
      "h-9 px-3.5 rounded-[10px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
      variant === "primary" && "bg-[#F5F5F5] text-[#171717] hover:opacity-90",
      variant === "outline" &&
        "bg-[#17191C] text-[#E3E5E8] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E]",
      variant === "ghost" && "text-[#9EA4AD] hover:text-[#E3E5E8] hover:bg-[#26282B]/60",
      className
    )}
  >
    {children}
  </button>
);
