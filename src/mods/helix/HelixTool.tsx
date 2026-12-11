import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Box,
  Move3d,
  Palette,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Type,
} from "lucide-react";
import { ModToolShell, type ModExportFormat, type ModToolSection } from "@/components/modular/ModToolShell";
import {
  ModButton,
  ModColorField,
  ModSection,
  ModSegmented,
  ModSelect,
  ModSlider,
  ModToggle,
} from "@/components/modular/ModControls";
import { cn } from "@/lib/utils";
import {
  DEFAULT_HELIX,
  HELIX_PRESETS,
  RANDOM_PALETTES,
  SYMBOL_LIBRARY,
  type HelixConfig,
  type HelixShape,
} from "./helixConfig";
import { HelixScene, type HelixSceneHandle } from "./HelixScene";

const STORAGE_KEY = "modular_mod2_helix";
const ARTBOARD = { width: 1080, height: 1350 };
const TOOL = { id: "mod-2", name: "Helix Type", slug: "/helix" };

const loadConfig = (): HelixConfig => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_HELIX, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_HELIX;
};

const download = (url: string, filename: string) => {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
};

export const HelixTool: React.FC = () => {
  const [config, setConfig] = useState<HelixConfig>(loadConfig);
  const [presetId, setPresetId] = useState("signal");
  const [playing, setPlaying] = useState(true);
  const sceneRef = useRef<HelixSceneHandle>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = "Helix Type — 3D Kinetic Typography Generator · Modular";
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  const set = <K extends keyof HelixConfig>(key: K, value: HelixConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: value }));

  const applyPreset = (id: string) => {
    const preset = HELIX_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    setConfig({ ...DEFAULT_HELIX, ...preset.config });
    sceneRef.current?.replayIn();
  };

  const shuffleAll = () => {
    const shapes: HelixShape[] = ["helix", "cone", "torus", "wave", "sphere"];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    setConfig((c) => ({
      ...c,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      turns: Math.round(rnd(3, 8)),
      radius: Number(rnd(1.6, 2.8).toFixed(1)),
      height: Number(rnd(5, 9).toFixed(1)),
      borderRadius: [0, 6, 16, 999][Math.floor(Math.random() * 4)],
      highlightEvery: Math.round(rnd(2, 4)),
      boxStyle: Math.random() > 0.75 ? "outline" : "solid",
      accents: RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)],
      tiltX: Math.round(rnd(-20, 30)),
      tiltZ: Math.round(rnd(-15, 15)),
    }));
    sceneRef.current?.replayIn();
  };

  const reset = () => {
    setPresetId("signal");
    setConfig(DEFAULT_HELIX);
    sceneRef.current?.resetCamera();
    sceneRef.current?.replayIn();
  };

  const insertSymbol = (sym: string) => {
    const el = textRef.current;
    const value = config.text;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const before = value.slice(0, start).replace(/\s*$/, "");
    const after = value.slice(end).replace(/^\s*/, "");
    const next = `${before}${before ? " " : ""}${sym}${after ? " " : ""}${after}`;
    set("text", next);
    requestAnimationFrame(() => {
      if (!el) return;
      const pos = (before ? before.length + 1 : 0) + sym.length;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  /* ---------------- Export formats ---------------- */
  const recordVideo = async (includeBackground: boolean) => {
    const canvas = sceneRef.current?.getCanvas();
    if (!canvas || typeof MediaRecorder === "undefined") {
      toast.error("Video recording is not supported in this browser.");
      return;
    }
    const stream = canvas.captureStream(60);
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) =>
      MediaRecorder.isTypeSupported(m)
    );
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
    const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
    sceneRef.current?.setSolidBackground(includeBackground);
    setPlaying(true);
    sceneRef.current?.replayIn();
    recorder.start();
    toast.info("Recording 8s loop…");
    await new Promise((r) => setTimeout(r, 8000));
    recorder.stop();
    await done;
    sceneRef.current?.setSolidBackground(false);
    const url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
    download(url, "helix-type-mod-2.webm");
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const exportFormats: ModExportFormat[] = [
    {
      id: "png",
      label: "PNG",
      resolution: `${ARTBOARD.width} × ${ARTBOARD.height} px`,
      note: "High-resolution still frame of the current view.",
      filename: "helix-type-mod-2.png",
      actionLabel: "Download PNG",
      supportsBackground: true,
      onDownload: ({ includeBackground }) => {
        const url = sceneRef.current?.snapshot(ARTBOARD.width, ARTBOARD.height, !includeBackground);
        if (url) download(url, "helix-type-mod-2.png");
      },
    },
    {
      id: "video",
      label: "Video",
      resolution: "WebM · 60 fps · 8 s",
      note: "Records the entrance + loop in real time. Turn background off for a transparent WebM (Chromium).",
      filename: "helix-type-mod-2.webm",
      actionLabel: "Record WebM",
      supportsBackground: true,
      onDownload: ({ includeBackground }) => recordVideo(includeBackground),
    },
    {
      id: "json",
      label: "Preset",
      resolution: "JSON",
      note: "Save every setting to reload or share this exact configuration later.",
      filename: "helix-type-preset.json",
      actionLabel: "Download Preset",
      onDownload: () => {
        const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        download(url, "helix-type-preset.json");
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      },
    },
  ];

  /* ---------------- Panels ---------------- */
  const sections: ModToolSection[] = [
    {
      id: "presets",
      label: "Presets",
      icon: Sparkles,
      eyebrow: "Helix Type",
      title: "Preset Gallery",
      content: (
        <>
          <ModSelect
            label="Effect Preset"
            value={presetId}
            options={HELIX_PRESETS.map((p) => ({ value: p.id, label: p.name }))}
            onChange={applyPreset}
          />
          <ModSelect
            label="3D Shape"
            value={config.shape}
            options={[
              { value: "helix", label: "Helix (Cylinder)" },
              { value: "cone", label: "Cone · Tornado" },
              { value: "torus", label: "Ring · Torus" },
              { value: "wave", label: "Sine Wave 3D" },
              { value: "sphere", label: "Type Sphere" },
            ]}
            onChange={(v) => set("shape", v as HelixShape)}
          />
          <ModSection card title="Playback">
            <div className="grid grid-cols-2 gap-2">
              <ModButton onClick={() => sceneRef.current?.replayIn()}>Replay In</ModButton>
              <ModButton onClick={() => sceneRef.current?.replayOut()}>Replay Out</ModButton>
            </div>
          </ModSection>
          <ModSection card title="Preset File">
            <div className="grid grid-cols-2 gap-2">
              <ModButton
                onClick={() => {
                  const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  download(url, "helix-type-preset.json");
                  setTimeout(() => URL.revokeObjectURL(url), 4000);
                }}
              >
                Save JSON
              </ModButton>
              <ModButton onClick={() => fileRef.current?.click()}>Load JSON</ModButton>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const parsed = JSON.parse(await file.text());
                  setConfig({ ...DEFAULT_HELIX, ...parsed });
                  toast.success("Preset loaded");
                } catch {
                  toast.error("Invalid preset file");
                }
                e.target.value = "";
              }}
            />
          </ModSection>
        </>
      ),
    },
    {
      id: "text",
      label: "Text",
      icon: Type,
      eyebrow: "Helix Type",
      title: "Text & Symbols",
      content: (
        <>
          <ModSection title="Loop Text" meta={`${config.text.length} chars`}>
            <textarea
              ref={textRef}
              value={config.text}
              onChange={(e) => set("text", e.target.value.toUpperCase())}
              rows={4}
              className="w-full px-3 py-2.5 rounded-[10px] bg-[#17191C] border-[1px] border-solid border-[#26282B] focus:border-[#4F555E] text-xs font-mono text-[#E3E5E8] leading-relaxed resize-none focus:outline-none"
            />
          </ModSection>
          <ModSection title="Quick-Insert Symbols">
            <div className="space-y-2.5">
              {SYMBOL_LIBRARY.map((group) => (
                <div key={group.group} className="space-y-1">
                  <span className="text-[10px] text-[#6E747D]">{group.group}</span>
                  <div className="grid grid-cols-8 gap-1">
                    {group.items.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => insertSymbol(sym)}
                        title={`Insert ${sym}`}
                        className="h-7 rounded-md bg-[#17191C] border-[1px] border-solid border-[#26282B] hover:border-[#4F555E] text-[12px] text-[#E3E5E8] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ModSection>
          <ModSection card title="Symbol Style">
            <ModToggle
              label="Symbol badges"
              hint="Colored blocks behind symbols"
              checked={config.symbolBadges}
              onChange={(v) => set("symbolBadges", v)}
            />
            <ModSlider
              label="Symbol scale"
              value={config.symbolScale}
              min={0.6}
              max={1.4}
              step={0.05}
              format={(v) => `${v.toFixed(2)}×`}
              onChange={(v) => set("symbolScale", v)}
            />
            <ModSlider
              label="Highlight every N words"
              value={config.highlightEvery}
              min={0}
              max={6}
              format={(v) => (v === 0 ? "Off" : `${v}`)}
              onChange={(v) => set("highlightEvery", v)}
            />
          </ModSection>
        </>
      ),
    },
    {
      id: "shape",
      label: "Shape",
      icon: Box,
      eyebrow: "Helix Type",
      title: "Geometry & Form",
      content: (
        <>
          <ModSelect
            label="3D Shape"
            value={config.shape}
            options={[
              { value: "helix", label: "Helix (Cylinder)" },
              { value: "cone", label: "Cone · Tornado" },
              { value: "torus", label: "Ring · Torus" },
              { value: "wave", label: "Sine Wave 3D" },
              { value: "sphere", label: "Type Sphere" },
            ]}
            onChange={(v) => set("shape", v as HelixShape)}
          />
          <ModSection card title="Dimensions">
            <ModSlider label="Length / Height" value={config.height} min={2} max={14} step={0.1} onChange={(v) => set("height", v)} />
            <ModSlider label="Radius / Width" value={config.radius} min={0.8} max={4} step={0.05} onChange={(v) => set("radius", v)} />
            <ModSlider label="Turns" value={config.turns} min={1} max={14} step={0.5} onChange={(v) => set("turns", v)} />
            <ModSlider
              label="Type size"
              value={config.fontSize}
              min={0.2}
              max={1.2}
              step={0.01}
              format={(v) => v.toFixed(2)}
              onChange={(v) => set("fontSize", v)}
            />
          </ModSection>
        </>
      ),
    },
    {
      id: "style",
      label: "Boxes",
      icon: Square,
      eyebrow: "Helix Type",
      title: "Containers & Borders",
      content: (
        <>
          <ModSection title="Box Style">
            <ModSegmented
              value={config.boxStyle}
              options={[
                { value: "solid", label: "Solid" },
                { value: "outline", label: "Outline" },
              ]}
              onChange={(v) => set("boxStyle", v as HelixConfig["boxStyle"])}
            />
          </ModSection>
          <ModSection card>
            <ModSlider
              label="Border radius"
              value={config.borderRadius}
              min={0}
              max={999}
              format={(v) => (v >= 999 ? "Pill" : `${v}px`)}
              onChange={(v) => set("borderRadius", v)}
            />
            <ModSlider
              label="Inner padding"
              value={config.padding}
              min={0.05}
              max={0.5}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("padding", v)}
            />
          </ModSection>
        </>
      ),
    },
    {
      id: "color",
      label: "Color",
      icon: Palette,
      eyebrow: "Helix Type",
      title: "Colors & Depth",
      content: (
        <>
          <ModSection title="Base">
            <ModColorField label="Background" value={config.background} onChange={(v) => set("background", v)} />
            <ModColorField label="Text" value={config.textColor} onChange={(v) => set("textColor", v)} />
          </ModSection>
          <ModSection
            title="Accents"
            meta={
              <button
                type="button"
                onClick={() =>
                  set("accents", RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)])
                }
                className="inline-flex items-center gap-1 text-[#9EA4AD] hover:text-[#E3E5E8] cursor-pointer"
              >
                <Shuffle size={11} /> Random
              </button>
            }
          >
            {config.accents.map((c, i) => (
              <ModColorField
                key={i}
                label={`Accent ${i + 1}`}
                value={c}
                onChange={(v) => {
                  const next = [...config.accents] as HelixConfig["accents"];
                  next[i] = v;
                  set("accents", next);
                }}
              />
            ))}
          </ModSection>
          <ModSection card title="Depth">
            <ModSlider
              label="Back-face fade"
              value={config.depthFade}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => set("depthFade", v)}
            />
          </ModSection>
        </>
      ),
    },
    {
      id: "motion",
      label: "Motion",
      icon: Move3d,
      eyebrow: "Helix Type",
      title: "Camera & Motion",
      content: (
        <>
          <ModSection card title="Tilt">
            <ModSlider label="Tilt X" value={config.tiltX} min={-90} max={90} unit="°" onChange={(v) => set("tiltX", v)} />
            <ModSlider label="Tilt Z" value={config.tiltZ} min={-90} max={90} unit="°" onChange={(v) => set("tiltZ", v)} />
          </ModSection>
          <ModSection card title="Speed">
            <ModSlider
              label="Rotation speed"
              value={config.rotationSpeed}
              min={-2}
              max={2}
              step={0.01}
              format={(v) => v.toFixed(2)}
              onChange={(v) => set("rotationSpeed", v)}
            />
            <ModSlider
              label="Text scroll speed"
              value={config.scrollSpeed}
              min={-0.3}
              max={0.3}
              step={0.005}
              format={(v) => v.toFixed(3)}
              onChange={(v) => set("scrollSpeed", v)}
            />
          </ModSection>
          <ModSection card title="Playback">
            <div className="grid grid-cols-2 gap-2">
              <ModButton onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</ModButton>
              <ModButton onClick={() => sceneRef.current?.resetCamera()}>
                <RotateCcw size={12} /> Camera
              </ModButton>
              <ModButton onClick={() => sceneRef.current?.replayIn()}>Replay In</ModButton>
              <ModButton onClick={() => sceneRef.current?.replayOut()}>Replay Out</ModButton>
            </div>
            <p className={cn("text-[10px] text-[#6E747D] leading-relaxed")}>
              Drag on the canvas to orbit 360°, scroll to zoom, right-drag to pan.
            </p>
          </ModSection>
        </>
      ),
    },
  ];

  return (
    <ModToolShell
      toolId={TOOL.id}
      toolName={TOOL.name}
      slug={TOOL.slug}
      sections={sections}
      artboardSize={ARTBOARD}
      artboard={<HelixScene ref={sceneRef} config={config} playing={playing} artboard={ARTBOARD} />}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      exportFormats={exportFormats}
      onShuffle={shuffleAll}
      onReset={reset}
    />
  );
};
