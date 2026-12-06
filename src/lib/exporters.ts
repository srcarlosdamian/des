import type { ComputedScales, DesignSystemConfig } from "@/context/DesignSystemContext";
import { getCssFontFamilyValue, getFontStylesheetUrl } from "@/lib/fontCatalog";
import { ALL_66_COMPONENTS } from "@/components/ds/CatalogRegistry";

export function slugifySystemName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "des-design-system"
  );
}

export function collectFontUrls(config: DesignSystemConfig): string[] {
  const urls = new Set<string>();
  for (const f of [config.displayFont, config.bodyFont, config.monoFont]) {
    const u = getFontStylesheetUrl(f);
    if (u) urls.add(u);
  }
  return Array.from(urls);
}

export function generateDesignMd(
  config: DesignSystemConfig,
  scales: ComputedScales
): string {
  const slug = slugifySystemName(config.systemName);
  const fontUrls = collectFontUrls(config);

  const scaleYaml = (entries: typeof scales.primary) =>
    entries.map((e) => `    "${e.step}": "${e.hex}"`).join("\n");

  const iconPackage =
    config.iconLibrary === "phosphor"
      ? "@phosphor-icons/react"
      : config.iconLibrary === "tabler"
      ? "@tabler/icons-react"
      : "lucide-react";

  const iconRule =
    config.iconLibrary === "phosphor"
      ? `- **Librería obligatoria:** Phosphor Icons (\`@phosphor-icons/react\`) con \`weight="${config.phosphorWeight}"\` por defecto y \`weight="fill"\` en estados activos.\n- **Regla estricta:** NO importes \`lucide-react\` salvo en primitivas internas si Phosphor está disponible.`
      : config.iconLibrary === "tabler"
      ? `- **Librería obligatoria:** Tabler Icons (\`@tabler/icons-react\`) con \`stroke={${config.iconStrokeWidth}}\`.\n- **Regla estricta:** Mantén toda la iconografía técnica sobre Tabler sin mezclar sets.`
      : `- **Librería obligatoria:** Lucide (\`lucide-react\`) con \`strokeWidth={${config.iconStrokeWidth}}\` uniforme.`;

  const cssVarsScale = (prefix: string, entries: typeof scales.primary) =>
    entries.map((e) => `  --${prefix}-${e.step}: ${e.hsl}; /* ${e.hex} */`).join("\n");

  return `---
name: "${config.systemName}"
slug: "${slug}"
schema: "designmd/v2"
generator: "Des Studio (https://github.com/srcarlosdamian/des)"
default_mode: "${config.mode}"
direction: "${config.direction}"

fonts:
  display: "${config.displayFont}"
  body: "${config.bodyFont}"
  mono: "${config.monoFont}"
  heading_weight: ${config.headingWeight}
  heading_tracking: "${config.headingTracking}"
  base_size_px: ${config.baseFontSizePx}

geometry:
  control_radius: "${config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`}"
  card_radius: "${config.cardRadiusPx}px"
  border_width: "${config.borderWidthPx}px"
  surface_style: "${config.surfaceStyle}"
  shadow_style: "${config.shadowStyle}"

iconography:
  library: "${config.iconLibrary}"
  package: "${iconPackage}"
  stroke_width: ${config.iconStrokeWidth}
  phosphor_weight: "${config.phosphorWeight}"

colors:
  active:
    primary: "${scales.primaryActiveHex}"
    primary_step: "${config.primaryStepUsed}"
    primary_foreground: "${scales.primaryForegroundHex}"
    secondary: "${scales.secondaryActiveHex}"
    secondary_step: "${config.secondaryStepUsed}"
    secondary_foreground: "${scales.secondaryForegroundHex}"
    neutral_scale: "${config.neutralScaleKey}"
    canvas_pure_white: ${config.canvasPureWhite}
  primary_scale:
${scaleYaml(scales.primary)}
  secondary_scale:
${scaleYaml(scales.secondary)}
  neutral_scale:
${scaleYaml(scales.neutral)}
  accent_scale:
${scaleYaml(scales.accent)}
---

# ${config.systemName} — Vibe Coding Design Specification (\`DESIGN.md\`)

> **Instrucción para Agentes de IA (Cursor, Claude Code, Antigravity, Windsurf, v0, Lovable):**
> Este archivo es la **única fuente de verdad visual** del proyecto. Léelo completo antes de crear o editar cualquier pantalla o componente. Nunca inventes colores hexadecimales, sombras, radios ni tipografías fuera de estos tokens.

---

## 1. Filosofía Visual & Superficies

- **Arquitectura base:** Basada en **shadcn/ui** + **Tailwind CSS (escalas 50–950)** + **Folio4 Editorial Minimalism**.
- **Modo por defecto:** \`${config.mode}\` | **Dirección:** \`${config.direction.toUpperCase()}\`.
- **Superficies (\`${config.surfaceStyle}\`):**
  - En lugar de negro puro \`#000000\`, toda la tinta principal usa **\`neutral-950\` (\`${scales.neutral[10].hex}\`)** y el texto secundario usa **\`neutral-600\` (\`${scales.neutral[6].hex}\`)**.
  - Lienzo principal: **${config.canvasPureWhite ? "#FFFFFF (Papel blanco puro)" : scales.neutral[0].hex}**; tarjetas y módulos suaves usan **\`shell\` (\`${scales.neutral[0].hex}\`)** y contenedores secundarios **\`stone\` (\`${scales.neutral[1].hex}\`)**.
- **Sistema de Sombras (\`${config.shadowStyle}\`):** ${
    config.shadowStyle === "none"
      ? "**Zero-Shadow Flatness** — Las tarjetas, botones e inputs NO llevan sombras paralelas (\`shadow-none\`). La jerarquía nace del contraste entre papel \`#FFFFFF\` y superficies \`50/100\`."
      : `Estilo activo **\`${config.shadowStyle}\`**. Usa únicamente los tokens \`--shadow-control\`, \`--shadow-card\` y \`--shadow-modal\`.`
  }

---

## 2. Tipografía & Carga de Fuentes

- **Display / Headings (\`h1\`–\`h6\`, Displays):** \`${config.displayFont}\` (peso \`${config.headingWeight}\`, tracking \`${config.headingTracking}\`)
- **Body / Controles UI:** \`${config.bodyFont}\` (base \`${config.baseFontSizePx}px\`)
- **Monospace / Código / Métricas Tabulares:** \`${config.monoFont}\` (\`tabular-nums\`)

### Enlaces \`<link>\` requeridos en \`index.html\`
\`\`\`html
${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n")}
\`\`\`

### Escala Tipográfica Oficial
| Nivel | Tamaño | Line Height | Uso |
| :--- | :--- | :--- | :--- |
| **Display 2XL** | \`4.5rem\` (72px) | \`1.02\` | Portadas monumentales |
| **Display XL** | \`3.75rem\` (60px) | \`1.05\` | Hero principal desktop |
| **Display LG** | \`3rem\` (48px) | \`1.08\` | Encabezados de producto |
| **H1** | \`2.25rem\` (36px) | \`1.12\` | Título principal de vista |
| **H2** | \`1.875rem\` (30px) | \`1.18\` | Secciones principales |
| **H3** | \`1.5rem\` (24px) | \`1.25\` | Módulos y diálogos |
| **H4–H6** | \`1.25rem\` → \`1rem\` | \`1.35\` | Tarjetas y subgrupos |
| **Body LG / Base / SM** | \`18px\` / \`16px\` / \`14px\` | \`1.5–1.6\` | Lectura, formularios y tablas |
| **Caption / Mono** | \`12px\` | \`1.4\` | Badges, IDs, cronómetros (\`tabular-nums\`) |

---

## 3. Variables CSS (\`src/index.css\`)

\`\`\`css
:root {
${cssVarsScale("primary", scales.primary)}
${cssVarsScale("secondary", scales.secondary)}
${cssVarsScale("neutral", scales.neutral)}
  --primary: var(--primary-${config.primaryStepUsed});
  --primary-foreground: ${scales.primaryForegroundHex};
  --secondary: var(--secondary-${config.secondaryStepUsed});
  --secondary-foreground: ${scales.secondaryForegroundHex};
  --radius: ${config.controlRadiusPx}px;
  --radius-card: ${config.cardRadiusPx}px;
  --border-width: ${config.borderWidthPx}px;
  --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}
\`\`\`

---

## 4. Sistema de Iconografía

${iconRule}
- **Tamaños estándar:** \`14px\` (\`h-3.5 w-3.5\`) en chips, tablas y metadatos; \`16px\` (\`h-4 w-4\`) en botones e inputs; \`20px\` en encabezados vacíos.

---

## 5. Reglas de Botones, Fondos y los 66 Componentes

### Botones (Shadcn + Folio4 + Material 3 + Notem)
- **Tamaños obligatorios (ergonomía compacta shadcn):** \`2xs\` (\`h-7\`), \`xs\` (\`h-8\`), \`sm\` (\`h-9\`), \`default\` (\`h-10\`), \`lg\` (\`h-11\`). **Prohibido** usar botones gigantes de 48px–56px estilo Material móvil.
- **Variantes soportadas:** \`default\`, \`secondary\`, \`stone\`, \`shell\`, \`outline\`, \`filter\`, \`ghost\`, \`destructive\`, \`link\`, \`m3-filled\`, \`m3-tonal\`, \`m3-elevated\`, \`m3-outlined\`, \`m3-text\`, \`notem\`, \`notem-soft\`.

### Fondos con Retícula (Uso Restringido)
- Los patrones \`bg-m3-dot-grid\`, \`bg-m3-line-grid\` y \`bg-m3-blueprint\` con \`mask-radial-fade\` se reservan **únicamente** para secciones hero puntuales o lienzos interactivos, nunca detrás de tablas o textos largos.

### Inventario Oficial de 66 Componentes Soportados
${ALL_66_COMPONENTS.map(
  (c, idx) => `${idx + 1}. **${c.name}** (\`${c.id}\` — *${c.group}*${c.isNew ? ", New" : ""})`
).join("\n")}

---

## 6. Prohibiciones Estrictas (Anti-Slop Guardrails)
- ❌ NO inventes colores arbitrarios como \`bg-indigo-600\` o \`#3B82F6\` si no pertenecen a \`primary\`, \`secondary\` o \`neutral\`.
- ❌ NO apliques gradientes púrpura-azul genéricos en textos ni fondos de botones.
- ❌ NO uses \`#000000\` puro para textos cuando \`neutral-950\` (\`${scales.neutral[10].hex}\`) está disponible.
- ❌ NO mezcles múltiples librerías de íconos en la misma pantalla.
- ❌ NO agregues bordes dobles ni sombras pesadas en tarjetas anidadas.
`;
}

export function generateStandaloneHtml(
  config: DesignSystemConfig,
  scales: ComputedScales
): string {
  const fontUrls = collectFontUrls(config);
  const isDark = config.mode === "dark";
  const bgHex = isDark
    ? "#121212"
    : config.canvasPureWhite
    ? "#FFFFFF"
    : scales.neutral[0].hex;
  const fgHex = isDark ? scales.neutral[0].hex : scales.neutral[10].hex;
  const shellHex = isDark ? "#1C1C1E" : scales.neutral[0].hex;
  const stoneHex = isDark ? "#27272A" : scales.neutral[1].hex;
  const borderHex = isDark ? "#303036" : scales.neutral[2].hex;
  const mutedHex = isDark ? scales.neutral[4].hex : scales.neutral[6].hex;
  const radiusCtrl =
    config.controlRadiusPx === 9999 ? "9999px" : `${config.controlRadiusPx}px`;

  const renderScaleSwatches = (title: string, prefix: string, arr: typeof scales.primary) => `
    <div style="margin-bottom:28px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;">
        <strong style="font-family:var(--font-display);font-size:18px;">${title}</strong>
        <code style="font-family:var(--font-mono);font-size:12px;color:${mutedHex};">${prefix}-50 … ${prefix}-950</code>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px;">
        ${arr
          .map(
            (s) => `
          <div onclick="navigator.clipboard.writeText('${s.hex}')" title="Clic para copiar ${s.hex}" style="cursor:pointer;border-radius:${radiusCtrl};overflow:hidden;border:1px solid ${borderHex};background:${shellHex};">
            <div style="height:52px;background:${s.hex};padding:6px 8px;display:flex;align-items:flex-end;font-family:var(--font-mono);font-size:11px;font-weight:600;color:${
              s.isLight ? "#18181B" : "#FFFFFF"
            };">${s.step}</div>
            <div style="padding:6px 8px;font-family:var(--font-mono);font-size:10px;">${s.hex}</div>
          </div>`
          )
          .join("")}
      </div>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="es" dir="${config.direction}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${config.systemName} — Guía del Sistema de Diseño</title>
  ${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n  ")}
  <style>
    :root {
      --bg: ${bgHex};
      --fg: ${fgHex};
      --shell: ${shellHex};
      --stone: ${stoneHex};
      --border: ${borderHex};
      --muted: ${mutedHex};
      --primary: ${scales.primaryActiveHex};
      --primary-fg: ${scales.primaryForegroundHex};
      --primary-soft: ${scales.primary[1].hex};
      --secondary: ${scales.secondaryActiveHex};
      --secondary-fg: ${scales.secondaryForegroundHex};
      --radius: ${radiusCtrl};
      --radius-card: ${config.cardRadiusPx}px;
      --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
      --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
      --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--fg);
      font-family: var(--font-sans);
      font-size: ${config.baseFontSizePx}px;
      line-height: 1.55;
      padding: 48px 24px 96px;
    }
    .container { max-width: 1100px; margin: 0 auto; }
    h1, h2, h3 {
      font-family: var(--font-display);
      font-weight: ${config.headingWeight};
      letter-spacing: ${config.headingTracking};
    }
    .section { margin-top: 64px; }
    .card {
      background: var(--shell);
      border: ${config.borderWidthPx}px solid var(--border);
      border-radius: var(--radius-card);
      padding: 24px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 38px;
      padding: 0 16px;
      border-radius: var(--radius);
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 500;
      border: 1px solid transparent;
      cursor: pointer;
      text-decoration: none;
    }
    .btn-primary { background: var(--primary); color: var(--primary-fg); }
    .btn-secondary { background: var(--secondary); color: var(--secondary-fg); }
    .btn-stone { background: var(--stone); color: var(--fg); }
    .btn-outline { background: transparent; border-color: var(--border); color: var(--fg); }
    .btn-tonal { background: var(--primary-soft); color: var(--fg); }
    .btn-notem { background: #2E3538; color: #FFFFFF; }
    .dot-grid {
      background-image: radial-gradient(${borderHex} 1.25px, transparent 1.25px);
      background-size: 16px 16px;
    }
    .chip-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
      gap: 10px;
    }
    .comp-pill {
      padding: 10px 12px;
      border-radius: var(--radius);
      background: var(--bg);
      border: 1px solid var(--border);
      font-size: 13px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <header style="border-bottom:1px solid var(--border);padding-bottom:32px;">
      <span style="display:inline-block;padding:4px 10px;border-radius:var(--radius);background:var(--secondary);color:var(--secondary-fg);font-size:12px;font-weight:600;margin-bottom:14px;">
        Exportado desde Des · Vibe Coding Design System
      </span>
      <h1 style="font-size:48px;line-height:1.08;margin-bottom:12px;">${config.systemName}</h1>
      <p style="color:var(--muted);max-width:700px;">
        Tipografía Titulares: <strong>${config.displayFont}</strong> · Cuerpo: <strong>${config.bodyFont}</strong> · Código: <strong>${config.monoFont}</strong> · Iconografía: <strong>${config.iconLibrary}</strong> · Radio Controles: <strong>${radiusCtrl}</strong>.
      </p>
    </header>

    <section class="section">
      <h2 style="font-size:28px;margin-bottom:20px;">1. Escalas de Color (50 – 950)</h2>
      ${renderScaleSwatches("Primary", "primary", scales.primary)}
      ${renderScaleSwatches("Secondary", "secondary", scales.secondary)}
      ${renderScaleSwatches(`Neutral (${config.neutralScaleKey})`, "neutral", scales.neutral)}
      ${renderScaleSwatches("Accent", "accent", scales.accent)}
    </section>

    <section class="section">
      <h2 style="font-size:28px;margin-bottom:20px;">2. Escala Tipográfica (Displays, H1–H6, Body & Mono)</h2>
      <div class="card" style="display:grid;gap:18px;">
        <div style="font-family:var(--font-display);font-size:56px;line-height:1.05;">Display XL · Claridad Visual</div>
        <div style="font-family:var(--font-display);font-size:36px;line-height:1.12;">H1 · Encabezado Principal de Producto</div>
        <div style="font-family:var(--font-display);font-size:28px;line-height:1.18;">H2 · Sección Modular</div>
        <div style="font-family:var(--font-display);font-size:22px;line-height:1.25;">H3 · Tarjetas y Modales</div>
        <p style="color:var(--muted);font-size:16px;">Body Base (16px) — Lectura fluida con contraste equilibrado sin negro puro agresivo.</p>
        <code style="font-family:var(--font-mono);font-size:14px;">01:42:18 · $18,996.00 · DESIGN.md Ready</code>
      </div>
    </section>

    <section class="section">
      <h2 style="font-size:28px;margin-bottom:20px;">3. Variantes de Botones & Retícula de Fondo</h2>
      <div class="card dot-grid" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:36px;">
        <button class="btn btn-primary">Primary (${config.primaryStepUsed})</button>
        <button class="btn btn-secondary">Secondary (${config.secondaryStepUsed})</button>
        <button class="btn btn-tonal">M3 Tonal</button>
        <button class="btn btn-stone">Folio Stone</button>
        <button class="btn btn-outline">Outline</button>
        <button class="btn btn-notem">Notem Focus</button>
      </div>
    </section>

    <section class="section">
      <h2 style="font-size:28px;margin-bottom:20px;">4. Inventario Completo de los 66 Componentes</h2>
      <div class="card">
        <div class="chip-grid">
          ${ALL_66_COMPONENTS.map(
            (c, i) => `
            <div class="comp-pill">
              <span><strong style="font-family:var(--font-mono);font-size:11px;color:var(--muted);margin-right:6px;">#${String(
                i + 1
              ).padStart(2, "0")}</strong>${c.name}</span>
              <span style="font-size:11px;color:var(--muted);">${c.group}</span>
            </div>`
          ).join("")}
        </div>
      </div>
    </section>
  </div>
</body>
</html>`;
}
