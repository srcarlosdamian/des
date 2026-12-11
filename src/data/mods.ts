export type ModCategory = "all" | "ui-systems" | "color" | "motion" | "media";

export interface ModTool {
  id: string; // e.g. "mod-1"
  name: string; // e.g. "UID" (never translated)
  slug: string; // e.g. "/ui"
  category: Exclude<ModCategory, "all">;
  categoryLabel: { en: string; es: string };
  seoTitle: { en: string; es: string };
  seoDescription: { en: string; es: string };
  shortDesc: { en: string; es: string };
  blogBody: { en: string[]; es: string[] };
  tags: string[];
  status: "live" | "soon";
}

export const MOD_CATEGORIES: { id: ModCategory; label: { en: string; es: string } }[] = [
  { id: "all", label: { en: "All assets", es: "Todos" } },
  { id: "ui-systems", label: { en: "UI & Systems", es: "UI y Sistemas" } },
  { id: "color", label: { en: "Color", es: "Color" } },
  { id: "motion", label: { en: "Motion", es: "Motion" } },
  { id: "media", label: { en: "Audio & Video", es: "Audio y Video" } },
];

export const MOD_TOOLS: ModTool[] = [
  {
    id: "mod-2",
    name: "Helix Type",
    slug: "/helix",
    category: "motion",
    categoryLabel: { en: "Motion", es: "Motion" },
    seoTitle: {
      en: "Helix Type — 3D Kinetic Typography Generator",
      es: "Helix Type — Generador de Tipografía Cinética 3D",
    },
    seoDescription: {
      en: "Wrap text and system symbols around a 3D helix, tornado, ring, wave, or sphere. Animate, style, and export PNG or WebM loops in your browser.",
      es: "Envuelve texto y símbolos en una hélice, tornado, anillo, onda o esfera 3D. Anima, personaliza y exporta loops en PNG o WebM desde tu navegador.",
    },
    shortDesc: {
      en: "3D kinetic typography ribbon with system symbols, color pills, depth fade, and WebM loop export.",
      es: "Cinta tipográfica 3D con símbolos, píldoras de color, profundidad y exportación de loops en WebM.",
    },
    blogBody: {
      en: [
        "Helix Type (mod-2) turns any phrase into a continuous typographic ribbon that spirals in real 3D. Mix bold grotesque words with arrows, stars, operators, and geometric glyphs, and highlight them with vibrant color pills.",
        "Switch between a cylindrical helix, a tornado cone, a torus ring, a 3D sine wave, or a type sphere, then tune length, radius, turns, border radius, and back-face depth fade — everything updates at 60 fps.",
        "Orbit the scene freely, replay the entrance and exit animations, and export a still PNG, a WebM loop (with optional transparency), or a JSON preset to reuse later.",
      ],
      es: [
        "Helix Type (mod-2) convierte cualquier frase en una cinta tipográfica continua que gira en 3D real. Combina palabras grotescas con flechas, estrellas, operadores y glifos geométricos, y resáltalas con píldoras de color vibrante.",
        "Cambia entre hélice cilíndrica, tornado, anillo toroidal, onda sinusoidal o esfera de texto, y ajusta longitud, radio, vueltas, radio de borde y profundidad trasera — todo se actualiza a 60 fps.",
        "Orbita la escena libremente, repite las animaciones de entrada y salida, y exporta un PNG, un loop en WebM (con transparencia opcional) o un preset JSON para reutilizarlo.",
      ],
    },
    tags: ["3D", "Typography", "Three.js", "Motion"],
    status: "live",
  },
];
