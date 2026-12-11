import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Info,
  Maximize2,
  Minus,
  PanelLeftClose,
  Pause,
  Play,
  Plus,
  Share2,
  Shuffle,
  X,
  type LucideIcon,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { cn } from "@/lib/utils";
import { MOD_BODY_FONT, MOD_DISPLAY_FONT, useModularSkin } from "./useModularSkin";
import { ModToggle } from "./ModControls";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface ModToolSection {
  id: string;
  label: string; // short rail label
  icon: LucideIcon;
  eyebrow: string; // small uppercase header (e.g. tool name)
  title: string; // panel title
  content: React.ReactNode;
}

export interface ModExportFormat {
  id: string;
  label: string;
  resolution: string;
  note: string;
  filename: string;
  actionLabel: string;
  /** Show the "Include Background" toggle for this format. */
  supportsBackground?: boolean;
  onDownload: (opts: { includeBackground: boolean }) => void | Promise<void>;
}

interface ModToolShellProps {
  toolId: string; // e.g. "mod-2"
  toolName: string; // e.g. "Helix Type"
  slug: string; // e.g. "/helix"
  sections: ModToolSection[];
  artboardSize: { width: number; height: number };
  artboard: React.ReactNode;
  playing: boolean;
  onTogglePlay: () => void;
  exportFormats: ModExportFormat[];
  onShuffle?: () => void;
  onReset?: () => void;
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export const ModToolShell: React.FC<ModToolShellProps> = ({
  toolId,
  toolName,
  slug,
  sections,
  artboardSize,
  artboard,
  playing,
  onTogglePlay,
  exportFormats,
  onShuffle,
  onReset,
}) => {
  useModularSkin();

  const [activeSection, setActiveSection] = useState<string>(sections[0]?.id ?? "");
  const [panelOpen, setPanelOpen] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [zoom, setZoom] = useState(0.5);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const fitToScreen = useCallback(() => {
    const el = workspaceRef.current;
    if (!el) return;
    const pad = 96;
    const z = Math.min(
      (el.clientWidth - pad) / artboardSize.width,
      (el.clientHeight - pad - 40) / artboardSize.height
    );
    setZoom(Math.max(0.1, Math.min(2, z)));
  }, [artboardSize.width, artboardSize.height]);

  useLayoutEffect(() => {
    fitToScreen();
  }, [fitToScreen, panelOpen]);

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fitToScreen());
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitToScreen]);

  const handleRailClick = (id: string) => {
    if (id === activeSection) setPanelOpen((o) => !o);
    else {
      setActiveSection(id);
      setPanelOpen(true);
    }
  };

  const copyLink = () => {
    const url = `${window.location.origin}${slug}`;
    navigator.clipboard?.writeText(url);
    toast.success(`Link copied: ${url}`);
  };

  const section = sections.find((s) => s.id === activeSection);

  return (
    <div
      style={{ fontFamily: MOD_BODY_FONT }}
      className="h-dvh w-full flex flex-col bg-[#17191C] text-[#E3E5E8] antialiased overflow-hidden"
    >
      <Toaster theme="dark" position="bottom-right" />

      {/* Top bar */}
      <header className="h-11 shrink-0 flex items-center justify-between px-3 bg-[#17191C] border-b-[1px] border-solid border-[#26282B]">
        <div className="flex items-center gap-2 pl-12">
          <span className="h-7 px-3 rounded-lg bg-[#26282B]/60 text-xs font-semibold text-[#E3E5E8] inline-flex items-center gap-2">
            {toolName}
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#17191C] text-[#9EA4AD]">
              Free
            </span>
          </span>
          <span className="hidden sm:inline font-mono text-[10px] text-[#6E747D]">{toolId}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyLink}
            className="h-7 px-2.5 rounded-lg text-xs font-medium text-[#E3E5E8] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Share2 size={13} />
            Share
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="h-7 px-3 rounded-lg text-xs font-semibold bg-[#F5F5F5] text-[#171717] hover:opacity-90 inline-flex items-center gap-1.5 transition-opacity cursor-pointer"
          >
            <Download size={13} />
            Export
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0 relative">
        {/* Logo button overlaps top bar like Abstro */}
        <a
          href="/"
          title="Back to Modular"
          aria-label="Back to Modular"
          className="absolute -top-[38px] left-2.5 z-20 h-8 w-8 rounded-[10px] bg-[#F5F5F5] text-[#171717] flex items-center justify-center hover:opacity-90 transition-opacity"
        >
          <span style={{ fontFamily: MOD_DISPLAY_FONT }} className="text-[15px] font-black leading-none">
            M
          </span>
        </a>

        {/* Icon rail */}
        <nav className="w-[52px] shrink-0 bg-[#0E0F11] border-r-[1px] border-solid border-[#26282B] flex flex-col items-center py-2 gap-1">
          {sections.map((s) => {
            const active = s.id === activeSection && panelOpen;
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleRailClick(s.id)}
                title={s.title}
                className={cn(
                  "w-11 py-1.5 rounded-[10px] flex flex-col items-center gap-1 transition-colors cursor-pointer",
                  active
                    ? "bg-[#26282B] text-[#E3E5E8] border-[1px] border-solid border-[#4F555E]"
                    : "text-[#6E747D] hover:text-[#E3E5E8] hover:bg-[#26282B]/50 border-[1px] border-solid border-transparent"
                )}
              >
                <Icon size={14} strokeWidth={1.75} />
                <span className="text-[9px] leading-none truncate max-w-[40px]">{s.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Side panel */}
        {panelOpen && section && (
          <aside className="w-[268px] shrink-0 bg-[#1F2124] border-r-[1px] border-solid border-[#26282B] flex flex-col min-h-0">
            <div className="px-4 pt-3.5 pb-3 flex items-start justify-between shrink-0">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.08em] text-[#6E747D]">
                  {section.eyebrow}
                </span>
                <span className="block text-[13px] font-semibold text-[#E3E5E8]">{section.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Collapse panel"
                className="h-7 w-7 rounded-lg text-[#9EA4AD] hover:text-[#E3E5E8] hover:bg-[#26282B]/60 flex items-center justify-center cursor-pointer"
              >
                <PanelLeftClose size={14} />
              </button>
            </div>

            {section.id === sections[0]?.id && (onShuffle || onReset) && (
              <div className="px-4 pb-3 shrink-0">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#17191C] border-[1px] border-solid border-[#26282B]">
                  {onShuffle && (
                    <button
                      type="button"
                      onClick={onShuffle}
                      className="flex-1 h-8 rounded-lg bg-[#26282B] text-[#E3E5E8] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#2E3034] transition-colors cursor-pointer"
                    >
                      <Shuffle size={13} />
                      Shuffle All
                    </button>
                  )}
                  {onReset && (
                    <button
                      type="button"
                      onClick={onReset}
                      className="px-3 h-8 rounded-lg text-xs font-medium text-[#9EA4AD] hover:text-[#E3E5E8] transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="mod-scroll flex-1 overflow-y-auto px-4 pb-6 space-y-5">{section.content}</div>
          </aside>
        )}

        {/* Workspace */}
        <main
          ref={workspaceRef}
          className="flex-1 relative overflow-hidden"
          style={{
            backgroundColor: "#F2F3F5",
            backgroundImage: "radial-gradient(#D5D8DD 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center pb-10">
            <div
              className="relative shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)] overflow-hidden"
              style={{
                width: artboardSize.width * zoom,
                height: artboardSize.height * zoom,
              }}
            >
              {artboard}
            </div>
          </div>

          {/* Floating bottom bar */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 h-9 px-1.5 rounded-xl bg-[#17191C] border-[1px] border-solid border-[#26282B] shadow-xl flex items-center gap-0.5 text-[#9EA4AD]">
            <BarButton label={playing ? "Pause" : "Play"} onClick={onTogglePlay}>
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </BarButton>
            <span className="w-px h-4 bg-[#26282B] mx-1" />
            <BarButton label="Zoom out" onClick={() => setZoom((z) => Math.max(0.1, z - 0.1))}>
              <Minus size={13} />
            </BarButton>
            <span className="w-11 text-center font-mono text-[10px] text-[#E3E5E8] tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <BarButton label="Zoom in" onClick={() => setZoom((z) => Math.min(2, z + 0.1))}>
              <Plus size={13} />
            </BarButton>
            <BarButton label="Fit to screen" onClick={fitToScreen}>
              <Maximize2 size={13} />
            </BarButton>
          </div>
        </main>
      </div>

      {exportOpen && (
        <ExportModal
          formats={exportFormats}
          onClose={() => setExportOpen(false)}
          onCopyLink={copyLink}
        />
      )}
    </div>
  );
};

const BarButton: React.FC<{ label: string; onClick: () => void; children: React.ReactNode }> = ({
  label,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className="h-7 w-7 rounded-lg flex items-center justify-center hover:text-[#E3E5E8] hover:bg-[#26282B] transition-colors cursor-pointer"
  >
    {children}
  </button>
);

/* ------------------------------------------------------------------ */
/* Export modal (Abstro "Export Graphic" pattern)                       */
/* ------------------------------------------------------------------ */

const ExportModal: React.FC<{
  formats: ModExportFormat[];
  onClose: () => void;
  onCopyLink: () => void;
}> = ({ formats, onClose }) => {
  const [formatId, setFormatId] = useState(formats[0]?.id ?? "");
  const [includeBackground, setIncludeBackground] = useState(true);
  const [busy, setBusy] = useState(false);
  const fmt = formats.find((f) => f.id === formatId) ?? formats[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!fmt) return null;

  const run = async () => {
    setBusy(true);
    try {
      await fmt.onDownload({ includeBackground });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-2xl bg-[#17191C] border-[1px] border-solid border-[#383B40] shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 style={{ fontFamily: MOD_DISPLAY_FONT }} className="text-lg font-semibold text-[#E3E5E8]">
              Export Graphic
            </h3>
            <p className="text-xs text-[#9EA4AD] leading-relaxed">
              Select format, scale resolution, and download production-ready assets.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-7 w-7 rounded-lg text-[#9EA4AD] hover:text-[#E3E5E8] hover:bg-[#26282B] flex items-center justify-center cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="space-y-2">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9EA4AD]">
            Format
          </span>
          <div className="flex p-1 rounded-xl bg-[#121417] border-[1px] border-solid border-[#26282B]">
            {formats.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormatId(f.id)}
                className={cn(
                  "flex-1 h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                  f.id === fmt.id
                    ? "bg-[#26282B] text-[#E3E5E8] font-semibold border-[1px] border-solid border-[#4F555E]"
                    : "text-[#9EA4AD] hover:text-[#E3E5E8] border-[1px] border-solid border-transparent"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#1F2124] border-[1px] border-solid border-[#26282B] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-[0.06em] text-[10px] text-[#E3E5E8]">
              Resolution
            </span>
            <span className="text-[#9EA4AD]">{fmt.resolution}</span>
          </div>
          <p className="flex items-start gap-1.5 text-[11px] text-[#9EA4AD]">
            <Info size={12} className="mt-0.5 shrink-0" />
            {fmt.note}
          </p>
        </div>

        {fmt.supportsBackground && (
          <div className="rounded-xl bg-[#1F2124] border-[1px] border-solid border-[#26282B] p-3.5">
            <ModToggle
              label="Include Background"
              hint="Solid canvas background"
              checked={includeBackground}
              onChange={setIncludeBackground}
            />
          </div>
        )}

        <div className="rounded-xl bg-[#1F2124] border-[1px] border-solid border-[#26282B] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
          <span className="text-[#9EA4AD]">File:</span>
          <span className="font-mono text-[11px] text-[#E3E5E8] truncate">{fmt.filename}</span>
        </div>

        <button
          type="button"
          onClick={run}
          disabled={busy}
          className="w-full h-11 rounded-xl bg-[#F5F5F5] text-[#171717] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
        >
          {busy ? <Check size={15} className="animate-pulse" /> : <Download size={15} />}
          {busy ? "Preparing…" : fmt.actionLabel}
        </button>
      </div>
    </div>
  );
};

export { Copy as ModCopyIcon };
