import React, { useMemo, useState } from "react";
import { Check, Copy, Download, FileCode2, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { useDesignSystem } from "@/context/DesignSystemContext";
import {
  generateDesignMd,
  generateStandaloneHtml,
  slugifySystemName,
} from "@/lib/exporters";
import { copyToClipboard, downloadTextFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ExportModalProps {
  open: boolean;
  initialTab: "md" | "html";
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  initialTab,
  onClose,
}) => {
  const { config, scales } = useDesignSystem();
  const [tab, setTab] = useState<"md" | "html">(initialTab);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  const mdContent = useMemo(
    () => (open ? generateDesignMd(config, scales) : ""),
    [open, config, scales]
  );

  const htmlContent = useMemo(
    () => (open ? generateStandaloneHtml(config, scales) : ""),
    [open, config, scales]
  );

  if (!open) return null;

  const activeContent = tab === "md" ? mdContent : htmlContent;
  const slug = slugifySystemName(config.systemName);
  const filename = tab === "md" ? "DESIGN.md" : `${slug}-design-system.html`;

  const handleCopy = async () => {
    await copyToClipboard(activeContent);
    setCopied(true);
    toast.success(`${filename} copiado al portapapeles`);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    downloadTextFile(
      filename,
      activeContent,
      tab === "md" ? "text/markdown;charset=utf-8" : "text/html;charset=utf-8"
    );
    toast.success(`Descargado: ${filename}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-card bg-popover text-popover-foreground border border-border shadow-ds-modal overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
          <div>
            <h3 className="ds-heading text-lg font-semibold">
              Exportar Sistema de Diseño ({config.systemName})
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Descarga <code className="font-mono">DESIGN.md</code> para colocarlo en la raíz de tus proyectos al hacer Vibe Coding, o exporta la guía visual en <code className="font-mono">.html</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg hover:bg-shell flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Format Switcher Bar */}
        <div className="px-6 py-3 bg-shell/60 border-b border-border/70 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-lg bg-background border border-border/70 gap-1">
            <button
              type="button"
              onClick={() => setTab("md")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === "md"
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>DESIGN.md (Vibe Coding IA)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("html")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                tab === "html"
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>HTML Standalone (.html)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleCopy}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copiado" : "Copiar código"}</span>
            </Button>
            <Button size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              <span>Descargar {filename}</span>
            </Button>
          </div>
        </div>

        {/* Live Preview Code Viewer */}
        <div className="flex-1 overflow-y-auto bg-neutral-950 text-neutral-100 p-5">
          <pre className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words">
            <code>{activeContent}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
