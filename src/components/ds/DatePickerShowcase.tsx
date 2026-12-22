import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type DatePickerVariant = "basic" | "range" | "dob" | "input" | "time" | "natural";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDateDisplay(d: Date): string {
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function parseNaturalDate(text: string): Date | null {
  const q = text.trim().toLowerCase();
  if (!q) return null;
  const base = new Date(2026, 11, 12);
  if (q === "today" || q === "hoy") return base;
  if (q === "tomorrow" || q === "mañana") {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1);
  }
  if (q === "next week" || q === "in 1 week") {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7);
  }
  const inDays = q.match(/^in\s+(\d+)\s+days?$/);
  if (inDays) {
    return new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + Number(inDays[1])
    );
  }
  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  return null;
}

export const DatePickerShowcase: React.FC = () => {
  const [variant, setVariant] = useState<DatePickerVariant>("basic");
  const [disabled, setDisabled] = useState(false);
  const [open, setOpen] = useState(false);

  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December (0-indexed)

  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 11, 9));
  const [rangeStart, setRangeStart] = useState<Date>(new Date(2026, 11, 9));
  const [rangeEnd, setRangeEnd] = useState<Date | null>(new Date(2026, 11, 16));

  const [inputText, setInputText] = useState("Dec 09, 2026");
  const [timeValue, setTimeValue] = useState("10:30");
  const [naturalText, setNaturalText] = useState("In 2 days");

  const containerRef = useRef<HTMLDivElement>(null);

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

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleDaySelect = (day: number) => {
    const picked = new Date(viewYear, viewMonth, day);
    if (variant === "range") {
      if (!rangeStart || (rangeStart && rangeEnd)) {
        setRangeStart(picked);
        setRangeEnd(null);
      } else if (picked < rangeStart) {
        setRangeEnd(rangeStart);
        setRangeStart(picked);
      } else {
        setRangeEnd(picked);
        setOpen(false);
      }
      return;
    }

    setSelectedDate(picked);
    setInputText(formatDateDisplay(picked));
    if (variant === "natural") {
      setNaturalText(formatDateDisplay(picked));
    }
    setOpen(false);
  };

  const renderCalendarPopover = () => (
    <div
      style={{ borderWidth: "var(--border-width)" }}
      className="absolute left-0 top-full mt-1.5 w-64 rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground shadow-elevated p-3 z-30 space-y-2.5"
    >
      {variant === "dob" ? (
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <select
              aria-label="Month"
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className="w-full h-7 ps-2.5 pe-6 rounded-control border-solid border-foreground/15 text-xs text-foreground appearance-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>
            <LiveIcon
              name="chevron-down"
              size={12}
              scaleWithSystem={false}
              className="text-muted-foreground absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          </div>
          <div className="relative w-20">
            <select
              aria-label="Year"
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className="w-full h-7 ps-2.5 pe-6 rounded-control border-solid border-foreground/15 text-xs font-mono text-foreground appearance-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {Array.from({ length: 45 }, (_, i) => 2026 - i).map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <LiveIcon
              name="chevron-down"
              size={12}
              scaleWithSystem={false}
              className="text-muted-foreground absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs font-medium">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
          >
            <LiveIcon name="chevron-left" size={13} />
          </Button>
          <span>
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
          >
            <LiveIcon name="chevron-right" size={13} />
          </Button>
        </div>
      )}

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-muted-foreground">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const cellDate = new Date(viewYear, viewMonth, day);
          const isRange = variant === "range";
          const isEdge = isRange
            ? sameDay(cellDate, rangeStart) ||
              (rangeEnd ? sameDay(cellDate, rangeEnd) : false)
            : sameDay(cellDate, selectedDate);
          const inRange =
            isRange &&
            rangeEnd &&
            cellDate > rangeStart &&
            cellDate < rangeEnd;

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDaySelect(day)}
              className={cn(
                "h-7 w-7 rounded-item font-mono text-[11px] flex items-center justify-center transition-colors cursor-pointer",
                isEdge
                  ? "bg-primary text-primary-foreground font-semibold"
                  : inRange
                  ? "bg-primary/15 text-foreground"
                  : "hover:bg-muted text-foreground"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );

  const naturalResolved = parseNaturalDate(naturalText);

  return (
    <ComponentDocCard
      id="date-picker"
      name="Date Picker"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "basic", label: "Basic" },
              { value: "range", label: "Range" },
              { value: "dob", label: "Date of Birth" },
              { value: "input", label: "Input" },
              { value: "time", label: "Time" },
              { value: "natural", label: "Natural Language" },
            ]}
            onChange={(v) => {
              setVariant(v as DatePickerVariant);
              setOpen(false);
            }}
          />
          <PlaygroundCheck
            label="Disabled"
            checked={disabled}
            onChange={(next) => {
              setDisabled(next);
              if (next) setOpen(false);
            }}
            className="ml-auto"
          />
        </>
      }
    >
      <div
        ref={containerRef}
        className={cn(
          "relative w-full max-w-sm flex flex-col gap-1.5",
          disabled && "opacity-45 pointer-events-none"
        )}
      >
        {(variant === "dob" || variant === "input" || variant === "natural") && (
          <label className="text-xs font-medium text-foreground">
            {variant === "dob"
              ? "Date of birth"
              : variant === "natural"
              ? "Schedule Date"
              : "Subscription Date"}
          </label>
        )}

        {variant === "time" ? (
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[160px] space-y-1.5">
              <label className="text-xs font-medium text-foreground block">
                Date
              </label>
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => setOpen((o) => !o)}
                className="ds-field-control w-full justify-between font-normal"
              >
                <span className="inline-flex items-center gap-2">
                  <LiveIcon name="calendar" size={14} className="text-muted-foreground" />
                  <span>{formatDateDisplay(selectedDate)}</span>
                </span>
                <LiveIcon name="chevron-down" size={13} className="text-muted-foreground" />
              </Button>
              {open && !disabled && renderCalendarPopover()}
            </div>

            <div className="w-32 space-y-1.5">
              <label className="text-xs font-medium text-foreground block">
                Time
              </label>
              <input
                type="time"
                disabled={disabled}
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                style={{
                  borderWidth: "var(--control-border-width)",
                  backgroundColor: "var(--input-bg)",
                }}
                className="ds-field-control w-full h-9 px-2.5 rounded-control border-solid border-foreground/15 text-xs font-mono text-foreground focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        ) : variant === "input" || variant === "natural" ? (
          <div className="relative">
            <div
              style={{
                borderWidth: "var(--control-border-width)",
                backgroundColor: "var(--input-bg)",
              }}
              className="ds-field-control w-full h-9 pl-3 pr-1.5 rounded-control border-solid border-foreground/15 flex items-center gap-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25 transition-colors"
            >
              <input
                type="text"
                disabled={disabled}
                value={variant === "natural" ? naturalText : inputText}
                onChange={(e) => {
                  const val = e.target.value;
                  if (variant === "natural") {
                    setNaturalText(val);
                    const parsed = parseNaturalDate(val);
                    if (parsed) {
                      setSelectedDate(parsed);
                      setViewYear(parsed.getFullYear());
                      setViewMonth(parsed.getMonth());
                    }
                  } else {
                    setInputText(val);
                    const parsed = new Date(val);
                    if (!Number.isNaN(parsed.getTime())) {
                      setSelectedDate(parsed);
                      setViewYear(parsed.getFullYear());
                      setViewMonth(parsed.getMonth());
                    }
                  }
                }}
                placeholder={variant === "natural" ? "Tomorrow or next week" : "June 01, 2026"}
                className="flex-1 min-w-0 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                disabled={disabled}
                aria-label="Select date"
                onClick={() => setOpen((o) => !o)}
              >
                <LiveIcon name="calendar" size={14} className="text-muted-foreground" />
              </Button>
            </div>
            {variant === "natural" && (
              <p className="text-[11px] text-muted-foreground mt-1.5">
                {naturalResolved
                  ? `Your post will be published on ${formatDateDisplay(naturalResolved)}.`
                  : 'Try "Tomorrow", "In 2 days", or "Next week".'}
              </p>
            )}
            {open && !disabled && renderCalendarPopover()}
          </div>
        ) : (
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={() => setOpen((o) => !o)}
              className="ds-field-control w-full max-w-[260px] justify-between font-normal"
            >
              <span className="inline-flex items-center gap-2">
                <LiveIcon name="calendar" size={14} className="text-muted-foreground" />
                <span>
                  {variant === "range"
                    ? rangeEnd
                      ? `${formatDateDisplay(rangeStart)} – ${formatDateDisplay(rangeEnd)}`
                      : `${formatDateDisplay(rangeStart)} – ...`
                    : formatDateDisplay(selectedDate)}
                </span>
              </span>
              <LiveIcon
                name="chevron-down"
                size={13}
                className={cn("text-muted-foreground transition-transform", open && "rotate-180")}
              />
            </Button>
            {open && !disabled && renderCalendarPopover()}
          </div>
        )}
      </div>
    </ComponentDocCard>
  );
};
