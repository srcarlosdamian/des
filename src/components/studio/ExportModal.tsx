import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import {
  buildExportArtifact,
  type ExportFormat,
  type ExportScope,
} from "@/lib/exporters";
import { copyToClipboard, downloadTextFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LiveIcon } from "@/components/ds/LiveIcon";
import { tr, trFormat } from "@/lib/i18n";

interface ExportModalProps {
  open: boolean;
  initialFormat: ExportFormat;
  initialScope: ExportScope;
  includedComponentIds?: string[];
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  initialFormat,
  initialScope,
  includedComponentIds,
  onClose,
}) => {
  const { config, resolvedMode, scales } = useDesignSystem();
  const lang = config.language;
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [scope, setScope] = useState<ExportScope>(initialScope);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    setFormat(initialFormat);
    setScope(initialScope);
  }, [initialFormat, initialScope, open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const artifact = useMemo(
    () =>
      open
        ? buildExportArtifact(config, scales, format, scope, includedComponentIds, resolvedMode)
        : null,
    [open, config, scales, format, scope, includedComponentIds, resolvedMode]
  );

  if (!open || !artifact) return null;

  const handleCopy = async () => {
    await copyToClipboard(artifact.content);
    setCopied(true);
    toast.success(trFormat(lang, "Copied {name}", { name: artifact.filename }));
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    downloadTextFile(artifact.filename, artifact.content, artifact.mimeType);
    toast.success(trFormat(lang, "Downloaded {name}", { name: artifact.filename }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 bg-black/35 ds-overlay flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-card bg-popover text-popover-foreground border border-border shadow-modal overflow-hidden flex flex-col max-h-[84vh]"
      >
        <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 id="export-modal-title" className="ds-heading text-base font-medium">
              {tr(lang, "Preview")}
            </h3>
            <span className="font-mono text-[11px] text-muted-foreground">
              {format === "cursor" ? ".cursor/rules/design-system.mdc" : artifact.filename}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, "Close")}
            className="h-7 w-7 rounded-item hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <LiveIcon name="x" size={16} scaleWithSystem={false} />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-muted/60 border-b border-border/50 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex max-w-full overflow-x-auto p-1 rounded-item bg-muted gap-1">
            {(
              [
                { id: "md", label: "DESIGN.md", icon: "file" },
                { id: "cursor", label: "Cursor", icon: "sparkles" },
                { id: "claude", label: "CLAUDE.md", icon: "cpu" },
                { id: "agents", label: "AGENTS.md", icon: "terminal" },
                { id: "prompt", label: "Prompt", icon: "message-square" },
                { id: "html", label: "HTML", icon: "file-code" },
                { id: "css", label: "CSS", icon: "code" },
                { id: "json", label: "JSON", icon: "terminal" },
                { id: "figma", label: "Figma", icon: "layers" },
                { id: "uid", label: ".uid", icon: "download" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFormat(item.id)}
                className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-sm text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  format === item.id
                    ? "bg-background text-foreground shadow-control"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LiveIcon name={item.icon} size={13} scaleWithSystem={false} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button size="xs" variant="surface" onClick={handleDownload}>
              <LiveIcon name="download" size={14} scaleWithSystem={false} />
              <span>{tr(lang, "Download")}</span>
            </Button>
            <Button size="xs" variant="default" onClick={handleCopy}>
              <LiveIcon
                name={copied ? "check" : "copy"}
                size={14}
                scaleWithSystem={false}
              />
              <span>{tr(lang, copied ? "Copied" : "Copy")}</span>
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-muted/40 p-4">
          <pre className="font-mono text-[11px] text-foreground leading-relaxed whitespace-pre-wrap break-words">
            <code>{artifact.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
