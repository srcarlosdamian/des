export type AppLanguage = "en" | "es";

const ES_DICT: Record<string, string> = {
  // Left Sidebar
  Introduction: "Introducción",
  Components: "Componentes",
  "Search components...": "Buscar componentes...",
  "Inputs & Forms": "Entradas y Formularios",
  "Navigation & Layout": "Navegación y Diseño",
  "Overlays & Menus": "Menús y Superposiciones",
  "Data & Surfaces": "Datos y Superficies",
  "Feedback & Status": "Estado y Feedback",
  "AI & Chat": "IA y Chat",
  "Reset defaults": "Restablecer valores",
  "Toggle theme": "Cambiar tema",
  Language: "Idioma",

  // Right Dock Tabs
  Presets: "Presets",
  Colors: "Colores",
  Fonts: "Fuentes",
  Borders: "Bordes",
  Shadows: "Sombras",
  Effects: "Efectos",
  Icons: "Iconos",
  Export: "Exportar",
  Reset: "Reiniciar",
  Collapse: "Contraer",
  Revolve: "Rotar",

  // Common Dock Labels
  Preset: "Preset",
  Mode: "Modo",
  "System (Auto)": "Sistema (Auto)",
  Light: "Claro",
  Dark: "Oscuro",
  "Active roles": "Roles activos",
  Harmony: "Armonía",
  Palette: "Paleta",
  Shade: "Tono",
  Contrast: "Contraste",
  Scale: "Escala",
  Canvas: "Lienzo",
  Typefaces: "Tipografías",
  "Scale & Weight": "Escala y Peso",
  Category: "Categoría",
  Headings: "Títulos",
  Body: "Cuerpo",
  Monospace: "Monospace",
  "Heading weight": "Peso de títulos",
  "Heading tracking": "Tracking de títulos",
  "Base size": "Tamaño base",
  "Surface & Glass": "Superficie y Cristal",
  "Button Finish & Glow": "Acabado y Brillo",
  "Surface material": "Material",
  "Backdrop blur": "Desenfoque",
  Translucency: "Transparencia",
  "Specular rim": "Borde especular",
  "Ambient light": "Luz ambiental",
  "Button finish": "Acabado",
  "Button glow": "Brillo",
  "Gradient angle": "Ángulo",
  Direction: "Dirección",
  Format: "Formato",
  Include: "Incluir",
  Method: "Método",
  "System name": "Nombre del sistema",
};

export function tr(lang: AppLanguage, en: string): string {
  if (lang === "en") return en;
  return ES_DICT[en] ?? en;
}
