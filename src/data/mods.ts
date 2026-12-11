export type ModCategory = "all" | "ui-systems" | "color" | "motion" | "media";

export interface ModTool {
  id: string; // e.g. "mod-1"
  name: string; // e.g. "UID"
  slug: string; // e.g. "/ui"
  category: Exclude<ModCategory, "all">;
  categoryLabel: string;
  seoTitle: string;
  seoDescription: string;
  shortDesc: string;
  blogBody: string[];
  tags: string[];
  status: "live" | "soon";
}

export const MOD_CATEGORIES: { id: ModCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ui-systems", label: "UI & Systems" },
  { id: "color", label: "Color" },
  { id: "motion", label: "Motion" },
  { id: "media", label: "Audio & Video" },
];

export const MOD_TOOLS: ModTool[] = [
  {
    id: "mod-1",
    name: "UID",
    slug: "/ui",
    category: "ui-systems",
    categoryLabel: "UI & Systems",
    seoTitle: "UID — Design System & Token Studio for Creative Developers",
    seoDescription:
      "Build, preview, and export complete design systems with 50–950 color scales, typography, borders, and Figma/DESIGN.md tokens in real time.",
    shortDesc:
      "Real-time design system studio with 50–950 color scales, typography, surfaces, and instant DESIGN.md & Figma export.",
    blogBody: [
      "UID (mod-1) is a browser-native design system studio built for creative designers and vibe-coding workflows. Instead of maintaining static spreadsheets or disconnected Figma files, you can tune primary, secondary, tertiary, and neutral scales in real time.",
      "Every change to borders, surface depth (from pure OLED black to soft elevated slate), typography, and icon libraries updates 65+ live UI components simultaneously.",
      "When your system is ready, export it directly as DESIGN.md for AI coding agents, CSS variables, JSON tokens, or Figma-compatible token sets.",
    ],
    tags: ["Design System", "Tokens", "Figma", "DESIGN.md"],
    status: "live",
  },
];
