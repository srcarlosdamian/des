/* mod-2 · Helix Type — configuration, presets, and symbol library */

export type HelixShape = "helix" | "cone" | "torus" | "wave" | "sphere";
export type BoxStyle = "solid" | "outline";

export interface HelixConfig {
  text: string;
  shape: HelixShape;
  height: number; // length / height of the figure
  radius: number;
  turns: number;
  fontSize: number; // ribbon width in world units
  borderRadius: number; // px (0 = square, 999 = pill)
  padding: number; // 0..1 of glyph height
  boxStyle: BoxStyle;
  highlightEvery: number; // every Nth word gets a colored pill (0 = none)
  symbolBadges: boolean;
  symbolScale: number;
  background: string;
  textColor: string;
  accents: [string, string, string, string, string];
  depthFade: number; // 0..1
  tiltX: number; // degrees
  tiltZ: number; // degrees
  rotationSpeed: number;
  scrollSpeed: number;
}

export const SYMBOL_LIBRARY: { group: string; items: string[] }[] = [
  { group: "Arrows", items: ["↗", "↘", "→", "←", "↑", "↓", "⇢", "↺"] },
  { group: "Stars", items: ["*", "✦", "✳", "✺", "✶", "❋", "✱", "✷"] },
  { group: "Operators", items: ["//", "+", "×", "÷", "=", "±", "≈", "∞"] },
  { group: "Shapes", items: ["■", "●", "▲", "◆", "□", "○", "◐", "▦"] },
  { group: "Brackets", items: ["[ ]", "{ }", "< >", "( )", "⟨ ⟩", "|", "/", "\\"] },
  { group: "Technical", items: ["⌘", "⌥", "⚡", "❖", "⌁", "⏻", "⌖", "#"] },
];

const ALL_SYMBOLS = new Set(SYMBOL_LIBRARY.flatMap((g) => g.items));

/** A token is a symbol if it is in the library or contains no letters/digits. */
export const isSymbolToken = (token: string) =>
  ALL_SYMBOLS.has(token) || !/[\p{L}\p{N}]/u.test(token);

export const DEFAULT_HELIX: HelixConfig = {
  text: "MODULAR ↗ VIBE CODING ✦ TYPE IN MOTION // CREATIVE TOOLS ● BUILT FOR DESIGNERS ⚡ 3D TYPOGRAPHY ■",
  shape: "helix",
  height: 7,
  radius: 2.1,
  turns: 4,
  fontSize: 0.62,
  borderRadius: 999,
  padding: 0.22,
  boxStyle: "solid",
  highlightEvery: 3,
  symbolBadges: true,
  symbolScale: 1,
  background: "#000000",
  textColor: "#FFFFFF",
  accents: ["#FF4FA3", "#2F5BFF", "#B6FF3B", "#FFD43B", "#FF3B30"],
  depthFade: 0.72,
  tiltX: 12,
  tiltZ: -8,
  rotationSpeed: 0.35,
  scrollSpeed: 0.04,
};

export const HELIX_PRESETS: { id: string; name: string; config: Partial<HelixConfig> }[] = [
  { id: "signal", name: "Signal Helix", config: {} },
  {
    id: "tornado",
    name: "Tornado",
    config: {
      shape: "cone",
      turns: 6,
      height: 8,
      radius: 2.4,
      accents: ["#FFD43B", "#FF3B30", "#FFFFFF", "#2F5BFF", "#B6FF3B"],
      borderRadius: 6,
      text: "TORNADO ↺ FAST TYPE ✳ SPIN // MOTION ▲ ENERGY ⚡ KINETIC ◆",
    },
  },
  {
    id: "orbit",
    name: "Orbit Ring",
    config: {
      shape: "torus",
      turns: 9,
      radius: 2.4,
      fontSize: 0.42,
      tiltX: 58,
      tiltZ: 0,
      accents: ["#2F5BFF", "#B6FF3B", "#FF4FA3", "#FFFFFF", "#FFD43B"],
      text: "ORBIT ● LOOP ✦ INFINITE ∞ RING // TYPE ◐",
    },
  },
  {
    id: "wave",
    name: "Sine Wave",
    config: {
      shape: "wave",
      turns: 2,
      height: 9,
      radius: 2.2,
      tiltX: 0,
      tiltZ: 0,
      depthFade: 0.4,
      boxStyle: "outline",
      accents: ["#B6FF3B", "#FFFFFF", "#2F5BFF", "#FF4FA3", "#FFD43B"],
      text: "WAVE → FLOW ✶ SIGNAL ≈ RHYTHM // PULSE ●",
    },
  },
  {
    id: "globe",
    name: "Type Globe",
    config: {
      shape: "sphere",
      turns: 7,
      radius: 2.8,
      fontSize: 0.42,
      tiltX: 18,
      accents: ["#FF3B30", "#FFFFFF", "#FFD43B", "#2F5BFF", "#B6FF3B"],
      borderRadius: 0,
      text: "WORLD ● GLOBAL TYPE ✦ SPHERE // EARTH ◆ ORBIT ↗",
    },
  },
];

export const RANDOM_PALETTES: [string, string, string, string, string][] = [
  ["#FF4FA3", "#2F5BFF", "#B6FF3B", "#FFD43B", "#FF3B30"],
  ["#00E0FF", "#FF5C00", "#FFFFFF", "#7B61FF", "#00FF85"],
  ["#FFE600", "#FF2D55", "#0A84FF", "#30D158", "#FFFFFF"],
  ["#F72585", "#7209B7", "#4CC9F0", "#FFBE0B", "#FB5607"],
  ["#E5FF00", "#FF006E", "#3A86FF", "#FFFFFF", "#FF7A00"],
];
