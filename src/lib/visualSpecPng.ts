import type { ComputedScales, DesignSystemConfig } from "@/context/DesignSystemContext";
import { resolveModePrimary } from "@/lib/colorEngine";
import { resolveExportGeometry, resolveExportSurfaces } from "@/lib/exporters";

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stroke: string,
  lineWidth: number
) {
  if (lineWidth <= 0) return;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "des-system"
  );
}

export async function renderVisualSpecPng(
  config: DesignSystemConfig,
  scales: ComputedScales
): Promise<{ blob: Blob; filename: string }> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font readiness errors
    }
  }

  const W = 1600;
  const H = 1080;
  const DPR = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.scale(DPR, DPR);

  const surfaces = resolveExportSurfaces(config, scales);
  const geomLight = resolveExportGeometry(config, "light");
  const geomDark = resolveExportGeometry(config, "dark");

  const displayFont = `'${config.displayFont}', system-ui, sans-serif`;
  const bodyFont = `'${config.bodyFont}', system-ui, sans-serif`;
  const monoFont = `'${config.monoFont}', ui-monospace, monospace`;

  const ctrlR = config.controlRadiusPx >= 999 ? 18 : Math.min(config.controlRadiusPx, 16);
  const btnR =
    (config.buttonRadiusPx ?? config.controlRadiusPx) >= 999
      ? 999
      : Math.min(config.buttonRadiusPx ?? config.controlRadiusPx, 18);
  const cardR = Math.min(config.cardRadiusPx, 24);
  const ctrlH =
    config.controlHeightPx ??
    (config.density === "compact" ? 32 : config.density === "spacious" ? 40 : 36);
  const labelsUpper = config.textCase === "labels-upper" || config.textCase === "ui-upper";
  const uiUpper = config.textCase === "ui-upper";

  const drawLabel = (text: string, x: number, y: number, upper = false) => {
    ctx.fillText(upper ? text.toUpperCase() : text, x, y);
  };

  // Outer neutral studio backdrop
  ctx.fillStyle = "#111113";
  ctx.fillRect(0, 0, W, H);

  // Top Spec Header
  ctx.fillStyle = "#FAFAFA";
  ctx.font = `600 22px ${displayFont}`;
  ctx.fillText(`${config.systemName} — Visual Design Spec (Light + Dark)`, 40, 44);

  ctx.fillStyle = "#A1A1AA";
  ctx.font = `400 13px ${monoFont}`;
  const metaLine = [
    `Fonts: ${config.displayFont} (${config.headingWeight}) / ${config.bodyFont} (${config.baseFontSizePx}px)`,
    `Controls: ${ctrlH}px (${config.density ?? "comfortable"})`,
    `Radius: ctrl ${config.controlRadiusPx}px · btn ${config.buttonRadiusPx ?? config.controlRadiusPx}px · card ${config.cardRadiusPx}px`,
    `Borders: ${config.borderMode} (${config.borderWidthPx}px, ${config.borderContrast ?? "balanced"})`,
    `Shadow: ${config.hasShadow ? `${config.shadowSize}/${config.shadowStrength}` : "none"}`,
  ].join("   ·   ");
  ctx.fillText(metaLine, 40, 68);

  const colW = 744;
  const colH = 950;
  const colY = 92;
  const cols: Array<{
    mode: "light" | "dark";
    title: string;
    x: number;
    s: typeof surfaces.light;
    geom: typeof geomLight;
  }> = [
    { mode: "light", title: "LIGHT MODE (:root)", x: 40, s: surfaces.light, geom: geomLight },
    { mode: "dark", title: "DARK MODE (.dark)", x: 816, s: surfaces.dark, geom: geomDark },
  ];

  for (const col of cols) {
    const { mode, title, x, s, geom } = col;
    const isDark = mode === "dark";
    const fgHex = isDark ? "#FAFAFA" : "#18181B";
    const mutedFgHex = isDark ? "#A1A1AA" : "#52525B";
    const modePrimary = resolveModePrimary(
      scales.primary,
      scales.primaryActiveHex,
      scales.primaryForegroundHex,
      s.bgHex,
      mode
    );
    const secHex = config.colorCount >= 2 ? scales.secondaryActiveHex : s.mutedHex;
    const secFgHex = config.colorCount >= 2 ? scales.secondaryForegroundHex : fgHex;
    const terHex =
      config.colorCount === 3
        ? scales.tertiaryActiveHex
        : config.colorCount >= 2
        ? scales.secondaryActiveHex
        : modePrimary.hex;

    // Mode Canvas Panel
    fillRoundRect(ctx, x, colY, colW, colH, 18, s.bgHex);
    strokeRoundRect(
      ctx,
      x,
      colY,
      colW,
      colH,
      18,
      isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)",
      1
    );

    const pad = 28;
    const ix = x + pad;
    const iw = colW - pad * 2;
    let cy = colY + 34;

    // Mode Badge + Active Mode indicator
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 12px ${monoFont}`;
    ctx.fillText(title, ix, cy);

    const activePill = config.presetMode === mode ? "DEFAULT MODE" : "ALT MODE";
    ctx.font = `500 11px ${monoFont}`;
    const pillW = ctx.measureText(activePill).width + 18;
    fillRoundRect(ctx, ix + iw - pillW, cy - 15, pillW, 22, 999, s.mutedHex);
    ctx.fillStyle = mutedFgHex;
    ctx.fillText(activePill, ix + iw - pillW + 9, cy);

    cy += 24;

    // 1. Color Swatches Row
    const swatches: Array<{ label: string; hex: string }> = [
      { label: "Primary", hex: modePrimary.hex },
      ...(config.colorCount >= 2 ? [{ label: "Secondary", hex: secHex }] : []),
      ...(config.colorCount === 3 ? [{ label: "Tertiary", hex: terHex }] : []),
      { label: "Canvas", hex: s.bgHex },
      { label: "Card", hex: s.cardHex },
      { label: "Border", hex: s.borderHex },
    ];
    const swGap = 10;
    const swW = (iw - swGap * (swatches.length - 1)) / swatches.length;
    swatches.forEach((sw, idx) => {
      const sx = ix + idx * (swW + swGap);
      fillRoundRect(ctx, sx, cy, swW, 42, 8, sw.hex);
      strokeRoundRect(
        ctx,
        sx,
        cy,
        swW,
        42,
        8,
        isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.12)",
        1
      );
      ctx.fillStyle = fgHex;
      ctx.font = `600 11px ${bodyFont}`;
      ctx.fillText(sw.label, sx, cy + 58);
      ctx.fillStyle = mutedFgHex;
      ctx.font = `400 10px ${monoFont}`;
      ctx.fillText(sw.hex.toUpperCase(), sx, cy + 73);
    });

    cy += 98;

    // 2. Typography Preview
    const typeRatio = config.typeScaleRatio ?? 1.25;
    const h2Px = Math.max(20, Math.min(34, Math.round(config.baseFontSizePx * typeRatio * typeRatio)));
    ctx.fillStyle = fgHex;
    ctx.font = `${config.headingWeight} ${h2Px}px ${displayFont}`;
    drawLabel(`${config.systemName} Design Tokens`, ix, cy, uiUpper);

    cy += 24;
    ctx.fillStyle = mutedFgHex;
    ctx.font = `400 ${Math.min(15, config.baseFontSizePx)}px ${bodyFont}`;
    ctx.fillText(
      `Body in ${config.bodyFont} (${config.baseFontSizePx}px) · Mono in ${config.monoFont}`,
      ix,
      cy
    );

    cy += 22;

    // 3. Main Component Surface Card
    const cardH = 656;
    ctx.save();
    if (config.hasShadow) {
      ctx.shadowColor = isDark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.12)";
      ctx.shadowBlur = config.shadowSize === "lg" || config.shadowSize === "xl" ? 24 : 10;
      ctx.shadowOffsetY = config.shadowSize === "hard" ? 4 : 3;
      ctx.shadowOffsetX = config.shadowSize === "hard" ? 4 : 0;
    }
    const cardFill =
      config.fillCards === false
        ? "transparent"
        : config.surfaceStyle === "tonal"
        ? isDark
          ? s.cardHex
          : s.mutedHex
        : s.cardHex;
    fillRoundRect(ctx, ix, cy, iw, cardH, cardR, cardFill);
    ctx.restore();

    const cardBorderW =
      config.borderCards !== undefined ? (config.borderCards ? geom.surfaceBorderPx || 1 : 0) : geom.surfaceBorderPx;
    if (cardBorderW > 0) {
      strokeRoundRect(ctx, ix, cy, iw, cardH, cardR, s.borderHex, cardBorderW);
    }

    const cx = ix + 24;
    const cw = iw - 48;
    let iy = cy + 32;

    // Section: Buttons
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 11px ${monoFont}`;
    drawLabel("Buttons & Actions", cx, iy, labelsUpper);
    iy += 14;

    const btnH = Math.max(32, Math.min(44, ctrlH));
    const btns: Array<{ label: string; bg: string; fg: string; border?: string }> = [
      { label: "Primary", bg: modePrimary.hex, fg: modePrimary.fgHex },
      { label: "Secondary", bg: secHex, fg: secFgHex },
      { label: "Outline", bg: "transparent", fg: fgHex, border: s.borderHex },
      { label: "Ghost", bg: s.mutedHex, fg: fgHex },
      { label: "Destructive", bg: "#DC2626", fg: "#FFFFFF" },
    ];
    let bx = cx;
    btns.forEach((b) => {
      ctx.font = `500 13px ${bodyFont}`;
      const text = uiUpper ? b.label.toUpperCase() : b.label;
      const bw = Math.round(ctx.measureText(text).width + 28);
      if (b.bg !== "transparent") {
        fillRoundRect(ctx, bx, iy, bw, btnH, btnR, b.bg);
      }
      if (b.border || (config.borderButtons && geom.controlBorderPx > 0)) {
        strokeRoundRect(
          ctx,
          bx,
          iy,
          bw,
          btnH,
          btnR,
          b.border ?? s.borderHex,
          Math.max(1, geom.controlBorderPx)
        );
      }
      ctx.fillStyle = b.fg;
      ctx.fillText(text, bx + 14, iy + btnH / 2 + 4.5);
      bx += bw + 10;
    });

    iy += btnH + 30;

    // Section: Form Controls (Input, Select, Switch, Slider)
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 11px ${monoFont}`;
    drawLabel("Inputs, Select, Switch & Slider", cx, iy, labelsUpper);
    iy += 14;

    const halfW = (cw - 16) / 2;
    const inputFill = config.fillInputs === false ? "transparent" : s.bgHex;
    const ctrlBorderW =
      config.borderControls !== undefined ? (config.borderControls ? Math.max(1, geom.controlBorderPx) : 0) : geom.controlBorderPx;

    // Input
    fillRoundRect(ctx, cx, iy, halfW, btnH, ctrlR, inputFill);
    if (ctrlBorderW > 0) strokeRoundRect(ctx, cx, iy, halfW, btnH, ctrlR, s.borderHex, ctrlBorderW);
    ctx.fillStyle = fgHex;
    ctx.font = `400 13px ${bodyFont}`;
    ctx.fillText("design@carlosdamian.com", cx + 12, iy + btnH / 2 + 4.5);

    // Select
    const selX = cx + halfW + 16;
    fillRoundRect(ctx, selX, iy, halfW, btnH, ctrlR, inputFill);
    if (ctrlBorderW > 0) strokeRoundRect(ctx, selX, iy, halfW, btnH, ctrlR, s.borderHex, ctrlBorderW);
    ctx.fillStyle = fgHex;
    ctx.fillText("Select option", selX + 12, iy + btnH / 2 + 4.5);
    ctx.fillStyle = mutedFgHex;
    ctx.fillText("▾", selX + halfW - 20, iy + btnH / 2 + 4.5);

    iy += btnH + 20;

    // Switch (ON + OFF) + Slider
    // Switch ON
    fillRoundRect(ctx, cx, iy + 4, 40, 22, 999, modePrimary.hex);
    fillRoundRect(ctx, cx + 20, iy + 6, 18, 18, 999, modePrimary.fgHex);
    ctx.fillStyle = fgHex;
    ctx.font = `500 12px ${bodyFont}`;
    ctx.fillText("Enabled", cx + 48, iy + 19);

    // Switch OFF
    fillRoundRect(ctx, cx + 114, iy + 4, 40, 22, 999, s.mutedHex);
    fillRoundRect(ctx, cx + 116, iy + 6, 18, 18, 999, fgHex);
    ctx.fillStyle = mutedFgHex;
    ctx.fillText("Muted", cx + 162, iy + 19);

    // Slider
    const slX = cx + 240;
    const slW = cw - 240;
    fillRoundRect(ctx, slX, iy + 12, slW, 6, 999, s.mutedHex);
    fillRoundRect(ctx, slX, iy + 12, slW * 0.62, 6, 999, modePrimary.hex);
    fillRoundRect(ctx, slX + slW * 0.62 - 9, iy + 6, 18, 18, 999, modePrimary.hex);
    strokeRoundRect(ctx, slX + slW * 0.62 - 9, iy + 6, 18, 18, 999, s.cardHex, 2);

    iy += 54;

    // Section: Badges & Tabs
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 11px ${monoFont}`;
    drawLabel("Badges & Tabs", cx, iy, labelsUpper);
    iy += 14;

    const badges = [
      { label: "Primary", bg: modePrimary.hex, fg: modePrimary.fgHex },
      { label: "Secondary", bg: secHex, fg: secFgHex },
      { label: "Muted", bg: s.mutedHex, fg: fgHex },
      { label: "Outline", bg: "transparent", fg: fgHex, border: s.borderHex },
    ];
    let bgX = cx;
    badges.forEach((b) => {
      ctx.font = `600 11px ${bodyFont}`;
      const text = labelsUpper ? b.label.toUpperCase() : b.label;
      const w = Math.round(ctx.measureText(text).width + 20);
      if (b.bg !== "transparent") fillRoundRect(ctx, bgX, iy, w, 24, 999, b.bg);
      if (b.border || config.borderBadges) {
        strokeRoundRect(ctx, bgX, iy, w, 24, 999, b.border ?? s.borderHex, 1);
      }
      ctx.fillStyle = b.fg;
      ctx.fillText(text, bgX + 10, iy + 16);
      bgX += w + 8;
    });

    // Tabs on right side
    const tabW = 240;
    const tabX = cx + cw - tabW;
    fillRoundRect(ctx, tabX, iy - 4, tabW, 32, ctrlR, s.mutedHex);
    fillRoundRect(ctx, tabX + 3, iy - 1, 78, 26, Math.max(2, ctrlR - 2), s.cardHex);
    ctx.fillStyle = fgHex;
    ctx.font = `600 12px ${bodyFont}`;
    ctx.fillText("Overview", tabX + 14, iy + 16);
    ctx.fillStyle = mutedFgHex;
    ctx.font = `500 12px ${bodyFont}`;
    ctx.fillText("Tokens", tabX + 100, iy + 16);
    ctx.fillText("Code", tabX + 178, iy + 16);

    iy += 54;

    // Section: Alert Banner
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 11px ${monoFont}`;
    drawLabel("Alert & Table", cx, iy, labelsUpper);
    iy += 14;

    fillRoundRect(ctx, cx, iy, cw, 56, Math.min(cardR, 12), s.mutedHex);
    if (cardBorderW > 0) {
      strokeRoundRect(ctx, cx, iy, cw, 56, Math.min(cardR, 12), s.borderHex, cardBorderW);
    }
    fillRoundRect(ctx, cx + 14, iy + 14, 28, 28, 999, modePrimary.hex);
    ctx.fillStyle = modePrimary.fgHex;
    ctx.font = `700 13px ${bodyFont}`;
    ctx.fillText("✓", cx + 23, iy + 33);
    ctx.fillStyle = fgHex;
    ctx.font = `600 13px ${bodyFont}`;
    ctx.fillText("Tokens synchronized across light & dark surfaces", cx + 54, iy + 26);
    ctx.fillStyle = mutedFgHex;
    ctx.font = `400 12px ${bodyFont}`;
    ctx.fillText("Use this visual sheet alongside DESIGN.md or your AI prompt.", cx + 54, iy + 44);

    iy += 74;

    // Mini Table
    const tblH = 112;
    const tblFill = config.fillTables === false ? "transparent" : s.bgHex;
    fillRoundRect(ctx, cx, iy, cw, tblH, Math.min(cardR, 12), tblFill);
    const tblBorderW =
      config.borderTables !== undefined ? (config.borderTables ? Math.max(1, geom.surfaceBorderPx) : 0) : geom.surfaceBorderPx;
    if (tblBorderW > 0) {
      strokeRoundRect(ctx, cx, iy, cw, tblH, Math.min(cardR, 12), s.borderHex, tblBorderW);
    }
    ctx.fillStyle = mutedFgHex;
    ctx.font = `600 11px ${monoFont}`;
    drawLabel("COMPONENT", cx + 16, iy + 24, labelsUpper);
    drawLabel("ROLE", cx + 230, iy + 24, labelsUpper);
    drawLabel("STATUS", cx + 430, iy + 24, labelsUpper);

    const rows = [
      ["Primary Button", "Primary CTA", "Ready"],
      ["Input Field", "Form Control", "Synced"],
    ];
    rows.forEach((row, rIdx) => {
      const ry = iy + 36 + rIdx * 36;
      if (tblBorderW > 0) {
        ctx.fillStyle = s.borderHex;
        ctx.fillRect(cx, ry, cw, 1);
      }
      ctx.fillStyle = fgHex;
      ctx.font = `500 12px ${bodyFont}`;
      ctx.fillText(row[0], cx + 16, ry + 23);
      ctx.fillStyle = mutedFgHex;
      ctx.font = `400 12px ${bodyFont}`;
      ctx.fillText(row[1], cx + 230, ry + 23);
      ctx.fillStyle = modePrimary.hex;
      ctx.font = `600 11px ${monoFont}`;
      ctx.fillText(row[2], cx + 430, ry + 23);
    });
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode PNG"))),
      "image/png"
    );
  });

  return {
    blob,
    filename: `${slugify(config.systemName)}-visual-spec.png`,
  };
}
