import * as THREE from "three";
import { isSymbolToken, type HelixConfig } from "./helixConfig";

/* Builds the typographic strip (one repeat of the loop) on a 2D canvas. */

const BASE_HEIGHT = 128; // CSS px per strip height before DPR
const FONT_STACK = "'Inter', 'Helvetica Neue', Arial, 'Apple Color Emoji', 'Segoe UI Symbol', sans-serif";

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const inkFor = (bg: string) => (luminance(bg) > 0.45 ? "#000000" : "#FFFFFF");

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
};

export interface StripResult {
  texture: THREE.CanvasTexture;
  aspect: number; // width / height of one repeat
}

export function buildStripTexture(config: HelixConfig, maxTextureSize: number): StripResult {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let h = Math.round(BASE_HEIGHT * dpr);
  const tokens = config.text.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) tokens.push("MODULAR");

  const measureCanvas = document.createElement("canvas");
  const mctx = measureCanvas.getContext("2d")!;

  const layout = (height: number) => {
    const fontPx = height * 0.56;
    const gap = height * 0.18;
    const pad = height * config.padding * 0.9;
    let wordIndex = 0;
    let symbolIndex = 0;
    const items = tokens.map((tok) => {
      const symbol = isSymbolToken(tok);
      const size = symbol ? fontPx * config.symbolScale : fontPx;
      mctx.font = `${symbol ? 600 : 800} ${size}px ${FONT_STACK}`;
      const textW = mctx.measureText(tok).width;
      let fill: string | null = null;
      if (symbol) {
        if (config.symbolBadges) fill = config.accents[symbolIndex % config.accents.length];
        symbolIndex++;
      } else {
        wordIndex++;
        if (config.highlightEvery > 0 && wordIndex % config.highlightEvery === 0) {
          fill = config.accents[(wordIndex / config.highlightEvery) % config.accents.length];
        }
      }
      const boxW = fill ? Math.max(textW + pad * 2, height * 0.62) : textW;
      return { tok, symbol, size, textW, fill, boxW };
    });
    const width = items.reduce((s, it) => s + it.boxW + gap, 0);
    return { items, width, gap, fontPx };
  };

  let lay = layout(h);
  if (lay.width > maxTextureSize) {
    h = Math.max(32, Math.floor((h * maxTextureSize) / lay.width));
    lay = layout(h);
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(lay.width);
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  const boxH = h * 0.78;
  const boxY = (h - boxH) / 2;
  // borderRadius is expressed in CSS px at the base strip height (0 = square, 999 = pill)
  const radius = Math.min(config.borderRadius * (h / BASE_HEIGHT), boxH / 2);
  let x = lay.gap / 2;

  for (const it of lay.items) {
    const cx = x + it.boxW / 2;
    if (it.fill) {
      roundRect(ctx, x, boxY, it.boxW, boxH, radius);
      if (config.boxStyle === "solid") {
        ctx.fillStyle = it.fill;
        ctx.fill();
      } else {
        ctx.lineWidth = Math.max(2, h * 0.04);
        ctx.strokeStyle = it.fill;
        ctx.stroke();
      }
    }
    ctx.font = `${it.symbol ? 600 : 800} ${it.size}px ${FONT_STACK}`;
    ctx.fillStyle =
      it.fill && config.boxStyle === "solid" ? inkFor(it.fill) : it.fill ? it.fill : config.textColor;
    ctx.fillText(it.tok, cx, h / 2 + h * 0.02);
    x += it.boxW + lay.gap;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;

  return { texture, aspect: canvas.width / canvas.height };
}
