import {
  computeShadows,
  type ComputedScales,
  type DesignSystemConfig,
} from "@/context/DesignSystemContext";
import { getCssFontFamilyValue, getFontStylesheetUrls } from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS, type CatalogItem } from "@/components/ds/CatalogRegistry";

export type HtmlExportScope = "full" | "tokens" | "compact";

function collectFonts(config: DesignSystemConfig): string[] {
  const urls = new Set<string>();
  for (const f of [config.displayFont, config.bodyFont, config.monoFont]) {
    for (const u of getFontStylesheetUrls(f)) {
      if (u) urls.add(u);
    }
  }
  return Array.from(urls);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderComponentDemoHtml(
  comp: CatalogItem,
  config: DesignSystemConfig
): string {
  switch (comp.id) {
    case "button":
      return `<div class="ds-row">
  <button class="ds-btn ds-btn-primary">Primary</button>
  ${config.colorCount >= 2 ? '<button class="ds-btn ds-btn-secondary">Secondary</button>' : ""}
  ${config.colorCount === 3 ? '<button class="ds-btn ds-btn-tertiary">Tertiary</button>' : ""}
  <button class="ds-btn ds-btn-surface">Surface</button>
  <button class="ds-btn ds-btn-outline">Outline</button>
  <button class="ds-btn ds-btn-ghost">Ghost</button>
  <button class="ds-btn ds-btn-destructive">Delete</button>
</div>`;

    case "badge":
      return `<div class="ds-row">
  <span class="ds-badge ds-badge-primary">Active</span>
  <span class="ds-badge ds-badge-soft">Beta</span>
  ${config.colorCount >= 2 ? '<span class="ds-badge ds-badge-secondary">Pro</span>' : ""}
  <span class="ds-badge ds-badge-outline">v2.4</span>
  <span class="ds-badge ds-badge-muted">Archived</span>
</div>`;

    case "input":
      return `<div class="ds-stack" style="max-width:360px;">
  <label class="ds-label">Work email
    <input class="ds-input" type="email" placeholder="name@company.com" />
  </label>
  <label class="ds-label">Verification code (OTP)
    <div class="ds-row" style="gap:6px;">
      <input class="ds-input ds-otp" maxlength="1" value="4" />
      <input class="ds-input ds-otp" maxlength="1" value="8" />
      <input class="ds-input ds-otp" maxlength="1" value="2" />
      <input class="ds-input ds-otp" maxlength="1" placeholder="•" />
    </div>
  </label>
  <label class="ds-label">Invalid state
    <input class="ds-input ds-input-invalid" type="text" value="bad-input@" />
    <span class="ds-error-text">Please enter a valid email address.</span>
  </label>
</div>`;

    case "textarea":
      return `<div style="max-width:380px;">
  <label class="ds-label">Project notes
    <textarea class="ds-input" rows="3" placeholder="Write design guidelines or release notes..."></textarea>
  </label>
</div>`;

    case "select":
      return `<div style="max-width:280px;">
  <label class="ds-label">Environment
    <select class="ds-input">
      <option>Production (us-east)</option>
      <option>Staging</option>
      <option>Local Preview</option>
    </select>
  </label>
</div>`;

    case "checkbox":
      return `<div class="ds-stack">
  <label class="ds-check"><input type="checkbox" checked /> <span>Include semantic tokens</span></label>
  <label class="ds-check"><input type="checkbox" /> <span>Auto-sync dark mode contrast</span></label>
</div>`;

    case "radio-group":
      return `<div class="ds-stack">
  <label class="ds-check"><input type="radio" name="ds-plan" checked /> <span>Standard Workspace</span></label>
  <label class="ds-check"><input type="radio" name="ds-plan" /> <span>Enterprise Cluster</span></label>
</div>`;

    case "switch":
      return `<div class="ds-row" style="gap:16px;">
  <label class="ds-switch-wrap">
    <input type="checkbox" class="ds-switch-input" checked />
    <span class="ds-switch"></span>
    <span>Enable live preview</span>
  </label>
  <label class="ds-switch-wrap">
    <input type="checkbox" class="ds-switch-input" />
    <span class="ds-switch"></span>
    <span>Compact density</span>
  </label>
</div>`;

    case "slider":
      return `<div style="max-width:300px;">
  <div class="ds-row" style="justify-content:space-between;font-size:12px;margin-bottom:6px;">
    <span>Opacity</span><span class="ds-mono">72%</span>
  </div>
  <input type="range" min="0" max="100" value="72" class="ds-range" />
</div>`;

    case "card":
      return `<div class="ds-card" style="max-width:360px;">
  <div class="ds-row" style="justify-content:space-between;margin-bottom:8px;">
    <strong>Monthly Revenue</strong>
    <span class="ds-badge ds-badge-soft">+14.2%</span>
  </div>
  <div class="ds-heading" style="font-size:26px;font-weight:700;margin-bottom:6px;">$24,580</div>
  <p class="ds-muted" style="font-size:13px;margin-bottom:14px;">Compared to $21,520 last billing cycle.</p>
  <div class="ds-row">
    <button class="ds-btn ds-btn-primary ds-btn-sm">View report</button>
    <button class="ds-btn ds-btn-outline ds-btn-sm">Export</button>
  </div>
</div>`;

    case "table":
      return `<div class="ds-table-wrap">
  <div class="ds-table-toolbar">
    <input class="ds-input ds-input-sm" type="search" placeholder="Filter orders..." oninput="dsFilterTable(this)" style="max-width:220px;" />
    <span class="ds-mono ds-muted" style="font-size:11px;">3 rows</span>
  </div>
  <table class="ds-table">
    <thead>
      <tr><th>Order</th><th>Customer</th><th>Status</th><th style="text-align:right;">Total</th></tr>
    </thead>
    <tbody>
      <tr><td class="ds-mono">#29788</td><td>Lucas Johnson</td><td><span class="ds-badge ds-badge-soft">Shipped</span></td><td class="ds-mono" style="text-align:right;">$226.16</td></tr>
      <tr><td class="ds-mono">#29787</td><td>Ava Martinez</td><td><span class="ds-badge ds-badge-soft">Shipped</span></td><td class="ds-mono" style="text-align:right;">$105.92</td></tr>
      <tr><td class="ds-mono">#29786</td><td>Liam Brown</td><td><span class="ds-badge ds-badge-muted">Pending</span></td><td class="ds-mono" style="text-align:right;">$199.14</td></tr>
    </tbody>
  </table>
</div>`;

    case "alert":
      return `<div class="ds-stack">
  <div class="ds-alert">
    <strong>Tokens published</strong>
    <p>All active CSS variables are synced and ready for production.</p>
  </div>
  <div class="ds-alert ds-alert-destructive">
    <strong>Contrast warning</strong>
    <p>Check foreground ink ratio on low-luminance surfaces.</p>
  </div>
</div>`;

    case "tabs":
      return `<div class="ds-tabs" data-ds-tabs>
  <div class="ds-tablist" role="tablist">
    <button type="button" class="ds-tab is-active" onclick="dsSwitchTab(this, 0)">Overview</button>
    <button type="button" class="ds-tab" onclick="dsSwitchTab(this, 1)">Tokens</button>
    <button type="button" class="ds-tab" onclick="dsSwitchTab(this, 2)">Usage</button>
  </div>
  <div class="ds-tabpanel is-active">Overview panel bound to active surface, border, and radius tokens.</div>
  <div class="ds-tabpanel">CSS variables: <code>--primary</code>, <code>--radius</code>, <code>--shadow-card</code>.</div>
  <div class="ds-tabpanel">Copy any snippet directly into your HTML, React, or AI prompt.</div>
</div>`;

    case "accordion":
      return `<div class="ds-stack" style="gap:8px;">
  <details class="ds-accordion" open>
    <summary>How are design tokens structured?</summary>
    <div class="ds-accordion-body">Semantic CSS custom properties control colors, typography, radii, borders, density, and elevation.</div>
  </details>
  <details class="ds-accordion">
    <summary>Does this file work offline?</summary>
    <div class="ds-accordion-body">Yes. All styles, components, and light/dark switching run in this single standalone HTML file.</div>
  </details>
</div>`;

    case "dialog":
      return `<div>
  <button type="button" class="ds-btn ds-btn-primary" onclick="document.getElementById('ds-demo-dialog').showModal()">Open Dialog</button>
  <dialog id="ds-demo-dialog" class="ds-dialog">
    <div class="ds-dialog-head">
      <strong>Invite Collaborator</strong>
      <button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" onclick="this.closest('dialog').close()">✕</button>
    </div>
    <p class="ds-muted" style="font-size:13px;margin:8px 0 14px;">Share this design system specification with your team.</p>
    <input class="ds-input" type="email" value="team@company.com" style="margin-bottom:14px;" />
    <div class="ds-row" style="justify-content:flex-end;">
      <button type="button" class="ds-btn ds-btn-outline ds-btn-sm" onclick="this.closest('dialog').close()">Cancel</button>
      <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" onclick="this.closest('dialog').close();dsToast('Invitation sent')">Send Invite</button>
    </div>
  </dialog>
</div>`;

    case "breadcrumb":
      return `<nav class="ds-breadcrumb" aria-label="Breadcrumb">
  <a href="#foundations">System</a><span>/</span>
  <a href="#components">Components</a><span>/</span>
  <strong>Navigation</strong>
</nav>`;

    case "pagination":
      return `<div class="ds-row" style="gap:6px;">
  <button class="ds-btn ds-btn-outline ds-btn-sm">Previous</button>
  <button class="ds-btn ds-btn-primary ds-btn-sm">1</button>
  <button class="ds-btn ds-btn-ghost ds-btn-sm">2</button>
  <button class="ds-btn ds-btn-ghost ds-btn-sm">3</button>
  <button class="ds-btn ds-btn-outline ds-btn-sm">Next</button>
</div>`;

    case "avatar":
      return `<div class="ds-row">
  <span class="ds-avatar ds-avatar-primary">CD</span>
  <span class="ds-avatar ds-avatar-secondary">AL</span>
  <span class="ds-avatar">MK</span>
</div>`;

    case "progress":
      return `<div style="max-width:340px;">
  <div class="ds-row" style="justify-content:space-between;font-size:12px;margin-bottom:6px;">
    <span>Syncing tokens</span><span class="ds-mono">68%</span>
  </div>
  <div class="ds-progress"><div class="ds-progress-bar" style="width:68%;"></div></div>
</div>`;

    case "code-block":
      return `<pre class="ds-code"><code>:root {
  --primary: var(--primary-${config.primaryStepUsed});
  --radius: ${config.controlRadiusPx}px;
  --radius-button: ${config.buttonRadiusPx ?? config.controlRadiusPx}px;
}</code></pre>`;

    default:
      return `<div class="ds-card" style="padding:16px;">
  <div class="ds-row" style="justify-content:space-between;margin-bottom:6px;">
    <strong>${escapeHtml(comp.name)}</strong>
    <span class="ds-badge ds-badge-muted">${comp.atomic}</span>
  </div>
  <p class="ds-muted" style="font-size:13px;">${escapeHtml(comp.shortDesc)}</p>
</div>`;
  }
}

export function buildStandaloneHtmlDocument(
  config: DesignSystemConfig,
  scales: ComputedScales,
  scope: HtmlExportScope = "full",
  includedComponentIds?: string[]
): string {
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const fontUrls = collectFonts(config);
  const startDark = config.mode === "dark";

  const {
    borderWidthPx,
    borderMode,
    borderCards,
    borderControls,
    borderButtons,
    borderBadges,
    borderTables,
    controlRadiusPx,
    buttonRadiusPx,
    cardRadiusPx,
    borderContrast = "balanced",
    inputVariant = "outline-box",
    density = "comfortable",
    surfaceStyle,
    fillCards,
    fillInputs,
    fillTables,
    hasShadow,
    shadowSize,
    shadowStrength,
    shadowCards,
    shadowControls,
    shadowPopovers,
    materialMode,
    glassBlurPx,
    buttonFillStyle,
  } = config;

  const effectiveMode = borderMode === "none" || borderWidthPx === 0 ? "none" : borderMode;
  const widthPx = borderWidthPx > 0 ? borderWidthPx : 1;
  const activeWidth = effectiveMode === "subtle" ? 0.5 : widthPx;
  const baseSurf =
    effectiveMode === "all" || effectiveMode === "surfaces"
      ? widthPx
      : effectiveMode === "subtle"
      ? 0.5
      : 0;
  const baseCtrl =
    effectiveMode === "none" || effectiveMode === "surfaces"
      ? 0
      : effectiveMode === "subtle"
      ? 0.5
      : widthPx;

  const surfBorderPx = borderCards !== undefined ? (borderCards ? activeWidth : 0) : baseSurf;
  const ctrlBorderPx = borderControls !== undefined ? (borderControls ? activeWidth : 0) : baseCtrl;
  const btnBorderPx = borderButtons !== undefined ? (borderButtons ? activeWidth : 0) : ctrlBorderPx;
  const badgeBorderPx = borderBadges !== undefined ? (borderBadges ? activeWidth : 0) : surfBorderPx;
  const tableBorderPx = borderTables !== undefined ? (borderTables ? activeWidth : 0) : surfBorderPx;

  const lightShadows = computeShadows(hasShadow, shadowSize, shadowStrength, false, surfBorderPx > 0);
  const darkShadows = computeShadows(hasShadow, shadowSize, shadowStrength, true, surfBorderPx > 0);

  const nLight = (step: string) => scales.neutral.find((s) => s.step === step)?.hsl ?? "0 0% 50%";
  const lightBgHsl = config.canvasPureWhite ? "0 0% 100%" : nLight("50");
  const lightCardHsl =
    surfaceStyle === "tonal"
      ? scales.primary[0].hsl
      : surfaceStyle === "flat"
      ? nLight("50")
      : "0 0% 100%";

  const borderAlpha =
    borderContrast === "hairline" ? 0.1 : borderContrast === "high" ? 0.36 : 0.16;

  const densityHeight = density === "compact" ? "32px" : density === "spacious" ? "42px" : "36px";
  const densityPadX = density === "compact" ? "10px" : density === "spacious" ? "16px" : "13px";
  const rowPadY = density === "compact" ? "7px" : density === "spacious" ? "13px" : "10px";

  const ctrlRadius = controlRadiusPx >= 999 ? "9999px" : `${controlRadiusPx}px`;
  const btnRadius =
    (buttonRadiusPx ?? controlRadiusPx) >= 999
      ? "9999px"
      : `${buttonRadiusPx ?? controlRadiusPx}px`;

  const scaleVars = (prefix: string, arr: typeof scales.primary) =>
    arr.map((s) => `  --${prefix}-${s.step}: ${s.hsl};`).join("\n");

  const renderSwatchGrid = (title: string, arr: typeof scales.primary) => `
    <div class="ds-swatch-block">
      <div class="ds-swatch-head"><strong>${title}</strong><span class="ds-mono ds-muted">50 – 950</span></div>
      <div class="ds-swatch-grid">
        ${arr
          .map(
            (s) => `<button type="button" class="ds-swatch" onclick="dsCopy('${s.hex}', '${title} ${s.step} (${s.hex})')">
            <div class="ds-swatch-chip" style="background:${s.hex};color:${s.isLight ? "#171717" : "#ffffff"};">${s.step}</div>
            <div class="ds-swatch-hex ds-mono">${s.hex}</div>
          </button>`
          )
          .join("")}
      </div>
    </div>`;

  const groups: { title: string; ids: CatalogItem["atomic"][] }[] = [
    { title: "Atoms · Actions & Inputs", ids: ["Atom"] },
    { title: "Molecules · Controls & Feedback", ids: ["Molecule"] },
    { title: "Organisms · Complex Patterns", ids: ["Organism"] },
  ];

  const typographyRows = [
    { name: "Display", size: "44px", weight: config.headingWeight, cls: "ds-heading" },
    { name: "Heading 1", size: "32px", weight: config.headingWeight, cls: "ds-heading" },
    { name: "Heading 2", size: "24px", weight: config.headingWeight, cls: "ds-heading" },
    { name: "Heading 3", size: "18px", weight: "600", cls: "ds-heading" },
    { name: "Body", size: `${config.baseFontSizePx}px`, weight: "400", cls: "" },
    { name: "Small", size: "13px", weight: "400", cls: "" },
    { name: "Mono", size: "12px", weight: "400", cls: "ds-mono" },
  ];

  const cssBlock = `:root {
${scaleVars("primary", scales.primary)}
${config.colorCount >= 2 ? scaleVars("secondary", scales.secondary) : ""}
${config.colorCount === 3 ? scaleVars("tertiary", scales.tertiary) : ""}
${scaleVars("neutral", scales.neutral)}
  --background: ${lightBgHsl};
  --foreground: ${nLight("950")};
  --card: ${lightCardHsl};
  --muted: ${nLight("50")};
  --muted-foreground: ${nLight("600")};
  --accent: ${nLight("100")};
  --border-color: hsl(${nLight("950")} / ${borderAlpha});
  --primary: ${scales.primaryActiveHex};
  --primary-foreground: ${scales.primaryForegroundHex};
  --primary-soft: ${scales.primary[1].hex};
  --secondary: ${config.colorCount >= 2 ? scales.secondaryActiveHex : `hsl(${nLight("200")})`};
  --secondary-foreground: ${config.colorCount >= 2 ? scales.secondaryForegroundHex : `hsl(${nLight("950")})`};
  --tertiary: ${scales.tertiaryActiveHex};
  --tertiary-foreground: ${scales.tertiaryForegroundHex};
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --radius: ${ctrlRadius};
  --radius-button: ${btnRadius};
  --radius-card: ${cardRadiusPx}px;
  --border-width: ${surfBorderPx}px;
  --control-border-width: ${ctrlBorderPx}px;
  --button-border-width: ${btnBorderPx}px;
  --badge-border-width: ${badgeBorderPx}px;
  --table-border-width: ${tableBorderPx}px;
  --shadow-control: ${shadowControls === false ? "none" : lightShadows.control};
  --shadow-card: ${shadowCards === false ? "none" : lightShadows.card};
  --shadow-modal: ${shadowPopovers === false ? "none" : lightShadows.modal};
  --control-h: ${densityHeight};
  --control-px: ${densityPadX};
  --row-py: ${rowPadY};
  --font-display: ${getCssFontFamilyValue(config.displayFont, "sans")};
  --font-sans: ${getCssFontFamilyValue(config.bodyFont, "sans")};
  --font-mono: ${getCssFontFamilyValue(config.monoFont, "mono")};
}
html.dark {
  --background: ${nLight("950")};
  --foreground: ${nLight("50")};
  --card: ${surfaceStyle === "tonal" ? `hsl(${scales.primary[10].hsl})` : `hsl(${nLight("900")})`};
  --muted: ${nLight("900")};
  --muted-foreground: ${nLight("400")};
  --accent: ${nLight("800")};
  --border-color: hsl(${nLight("50")} / ${borderAlpha});
  --primary-soft: hsl(${scales.primary[9].hsl});
  --shadow-control: ${shadowControls === false ? "none" : darkShadows.control};
  --shadow-card: ${shadowCards === false ? "none" : darkShadows.card};
  --shadow-modal: ${shadowPopovers === false ? "none" : darkShadows.modal};
}`;

  const foundationsHtml =
    scope === "compact"
      ? ""
      : `
    <section id="colors" class="ds-section">
      <div class="ds-section-head">
        <h2 class="ds-heading">Color Scales</h2>
        <span class="ds-muted">Click any swatch to copy HEX</span>
      </div>
      ${renderSwatchGrid("Primary", scales.primary)}
      ${config.colorCount >= 2 ? renderSwatchGrid("Secondary", scales.secondary) : ""}
      ${config.colorCount === 3 ? renderSwatchGrid("Tertiary", scales.tertiary) : ""}
      ${renderSwatchGrid("Neutral", scales.neutral)}
    </section>

    <section id="typography" class="ds-section">
      <div class="ds-section-head">
        <h2 class="ds-heading">Typography Scale</h2>
        <span class="ds-mono ds-muted">${escapeHtml(config.displayFont)} / ${escapeHtml(config.bodyFont)} / ${escapeHtml(config.monoFont)}</span>
      </div>
      <div class="ds-card ds-stack" style="gap:14px;">
        ${typographyRows
          .map(
            (r) => `<div class="ds-type-row">
            <span class="ds-mono ds-muted" style="width:110px;font-size:11px;">${r.name} · ${r.size}</span>
            <span class="${r.cls}" style="font-size:${r.size};font-weight:${r.weight};line-height:1.25;">The quick brown fox jumps over the lazy dog</span>
          </div>`
          )
          .join("")}
      </div>
    </section>

    <section id="tokens" class="ds-section">
      <div class="ds-section-head">
        <h2 class="ds-heading">Geometry & Surface Tokens</h2>
      </div>
      <div class="ds-token-grid">
        <div class="ds-card"><div class="ds-muted" style="font-size:11px;">Radii</div><strong>Btn ${btnRadius} · Ctrl ${ctrlRadius} · Card ${cardRadiusPx}px</strong></div>
        <div class="ds-card"><div class="ds-muted" style="font-size:11px;">Borders</div><strong>${surfBorderPx}px surf · ${ctrlBorderPx}px ctrl · ${borderContrast}</strong></div>
        <div class="ds-card"><div class="ds-muted" style="font-size:11px;">Inputs & Density</div><strong>${inputVariant} · ${density}</strong></div>
        <div class="ds-card"><div class="ds-muted" style="font-size:11px;">Effects</div><strong>${materialMode} · ${buttonFillStyle}</strong></div>
      </div>
    </section>`;

  const componentsHtml =
    scope === "full" && selectedComponents.length > 0
      ? groups
          .map((g) => {
            const items = selectedComponents.filter((c) => g.ids.includes(c.atomic));
            if (items.length === 0) return "";
            return `
    <section id="group-${g.ids[0]}" class="ds-section">
      <div class="ds-section-head">
        <h2 class="ds-heading">${g.title} (${items.length})</h2>
      </div>
      <div class="ds-comp-grid">
        ${items
          .map((comp, idx) => {
            const demo = renderComponentDemoHtml(comp, config);
            return `<article class="ds-doc-card" data-comp-name="${escapeHtml(comp.name.toLowerCase())}">
            <header class="ds-doc-head">
              <div>
                <strong>${escapeHtml(comp.name)}</strong>
                <span class="ds-mono ds-muted" style="font-size:11px;margin-left:8px;">${comp.atomic}</span>
              </div>
              <button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" onclick="dsCopySnippet(${idx}, '${g.ids[0]}')">Copy HTML</button>
            </header>
            <div class="ds-doc-preview" data-snippet="${g.ids[0]}-${idx}">${demo}</div>
          </article>`;
          })
          .join("")}
      </div>
    </section>`;
          })
          .join("")
      : "";

  return `<!DOCTYPE html>
<html lang="en" dir="${config.direction}" class="${startDark ? "dark" : ""}" data-input-variant="${inputVariant}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(config.systemName)} — Design System</title>
  ${fontUrls.map((u) => `<link rel="stylesheet" href="${u}" />`).join("\n  ")}
  <style>
${cssBlock}
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: hsl(var(--background));
      color: hsl(var(--foreground));
      font-family: var(--font-sans);
      font-size: ${config.baseFontSizePx}px;
      line-height: 1.5;
    }
    .ds-heading { font-family: var(--font-display); font-weight: ${config.headingWeight}; letter-spacing: ${config.headingTracking}; margin: 0; }
    .ds-mono { font-family: var(--font-mono); }
    .ds-muted { color: hsl(var(--muted-foreground)); }
    .ds-layout { display: grid; grid-template-columns: 248px 1fr; min-height: 100vh; }
    .ds-nav {
      position: sticky; top: 0; height: 100vh; overflow-y: auto;
      padding: 20px 16px; border-right: 1px solid var(--border-color);
      background: hsl(var(--muted)); display: flex; flex-direction: column; gap: 16px;
    }
    .ds-nav-title { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .ds-nav-dot { width: 10px; height: 10px; border-radius: 9999px; background: var(--primary); }
    .ds-nav-group { display: flex; flex-direction: column; gap: 2px; }
    .ds-nav-label { font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: hsl(var(--muted-foreground)); padding: 6px 8px 2px; }
    .ds-nav a { text-decoration: none; color: hsl(var(--foreground)); font-size: 13px; padding: 6px 8px; border-radius: var(--radius); }
    .ds-nav a:hover { background: hsl(var(--accent)); }
    .ds-main { padding: 28px 36px 80px; max-width: 1060px; width: 100%; margin: 0 auto; }
    .ds-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 20px; border-bottom: 1px solid var(--border-color); }
    .ds-section { margin-top: 38px; }
    .ds-section-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
    .ds-section-head h2 { font-size: 22px; }
    .ds-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .ds-stack { display: flex; flex-direction: column; gap: 10px; }
    .ds-card {
      background: ${fillCards === false ? "transparent" : "hsl(var(--card))"};
      border: var(--border-width) solid var(--border-color);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      padding: 20px;
      ${materialMode !== "matte" ? `backdrop-filter: blur(${glassBlurPx}px);` : ""}
    }
    .ds-doc-card {
      background: ${fillCards === false ? "transparent" : "hsl(var(--card))"};
      border: var(--border-width) solid var(--border-color);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      overflow: hidden;
    }
    .ds-doc-head {
      padding: 12px 16px; border-bottom: 1px solid var(--border-color);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .ds-doc-preview { padding: 20px 16px; }
    .ds-comp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 16px; }
    .ds-token-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    .ds-swatch-block { margin-bottom: 18px; }
    .ds-swatch-head { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
    .ds-swatch-grid { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 6px; }
    .ds-swatch { border: 1px solid var(--border-color); background: hsl(var(--card)); border-radius: min(var(--radius), 10px); overflow: hidden; padding: 0; cursor: pointer; text-align: left; }
    .ds-swatch-chip { height: 40px; padding: 4px 6px; display: flex; align-items: flex-end; font-family: var(--font-mono); font-size: 10px; }
    .ds-swatch-hex { padding: 4px 6px; font-size: 9px; color: hsl(var(--muted-foreground)); }
    .ds-type-row { display: flex; align-items: baseline; gap: 16px; padding-bottom: 10px; border-bottom: 1px solid var(--border-color); }
    .ds-type-row:last-child { border-bottom: none; padding-bottom: 0; }
    .ds-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      height: var(--control-h); padding: 0 var(--control-px);
      border-radius: var(--radius-button); font-family: var(--font-sans); font-size: 13px; font-weight: 500;
      border: var(--button-border-width) solid transparent; cursor: pointer; transition: filter .15s, background .15s;
    }
    .ds-btn:hover { filter: brightness(1.05); }
    .ds-btn-sm { height: calc(var(--control-h) - 6px); padding: 0 10px; font-size: 12px; }
    .ds-btn-primary { background: var(--primary); color: var(--primary-foreground); box-shadow: var(--shadow-control); }
    .ds-btn-secondary { background: var(--secondary); color: var(--secondary-foreground); box-shadow: var(--shadow-control); }
    .ds-btn-tertiary { background: var(--tertiary); color: var(--tertiary-foreground); box-shadow: var(--shadow-control); }
    .ds-btn-surface { background: hsl(var(--accent)); color: hsl(var(--foreground)); }
    .ds-btn-outline { background: transparent; color: hsl(var(--foreground)); border-color: var(--border-color); }
    .ds-btn-ghost { background: transparent; color: hsl(var(--foreground)); }
    .ds-btn-ghost:hover { background: hsl(var(--accent)); }
    .ds-btn-destructive { background: var(--destructive); color: var(--destructive-foreground); }
    .ds-label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; font-weight: 500; }
    .ds-input {
      width: 100%; min-height: var(--control-h); padding: 6px 12px; font-family: var(--font-sans); font-size: 13px;
      color: hsl(var(--foreground)); border-radius: var(--radius);
      border: var(--control-border-width) solid var(--border-color);
      background: ${fillInputs === false ? "transparent" : "hsl(var(--muted))"};
      outline: none;
    }
    .ds-input:focus { border-color: var(--primary); }
    .ds-input-sm { min-height: 30px; padding: 4px 10px; font-size: 12px; }
    .ds-input-invalid { border-color: var(--destructive) !important; }
    .ds-error-text { font-size: 11px; color: var(--destructive); font-weight: 500; }
    .ds-otp { width: 38px; text-align: center; padding: 0; font-family: var(--font-mono); }
    html[data-input-variant="filled-underline"] .ds-input {
      border-width: 0 0 max(var(--control-border-width), 1.5px) 0;
      border-bottom-left-radius: 0; border-bottom-right-radius: 0;
      background: hsl(var(--foreground) / 0.05);
    }
    html[data-input-variant="bevel"] .ds-input {
      box-shadow: inset 1px 1px 0 hsl(var(--foreground) / 0.55), inset -1px -1px 0 rgba(255,255,255,0.72);
    }
    .ds-badge {
      display: inline-flex; align-items: center; padding: 2px 9px; font-size: 11px; font-weight: 500;
      border-radius: 9999px; border: var(--badge-border-width) solid transparent;
    }
    .ds-badge-primary { background: var(--primary); color: var(--primary-foreground); }
    .ds-badge-soft { background: var(--primary-soft); color: hsl(var(--foreground)); }
    .ds-badge-secondary { background: var(--secondary); color: var(--secondary-foreground); }
    .ds-badge-outline { border-color: var(--border-color); color: hsl(var(--foreground)); }
    .ds-badge-muted { background: hsl(var(--accent)); color: hsl(var(--muted-foreground)); }
    .ds-check { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    .ds-check input { accent-color: var(--primary); width: 15px; height: 15px; }
    .ds-switch-wrap { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    .ds-switch-input { display: none; }
    .ds-switch { width: 34px; height: 19px; border-radius: 9999px; background: hsl(var(--accent)); position: relative; transition: background .15s; }
    .ds-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 9999px; background: #fff; transition: transform .15s; }
    .ds-switch-input:checked + .ds-switch { background: var(--primary); }
    .ds-switch-input:checked + .ds-switch::after { transform: translateX(15px); }
    .ds-range { width: 100%; accent-color: var(--primary); }
    .ds-table-wrap {
      border: var(--table-border-width) solid var(--border-color);
      border-radius: var(--radius-card);
      background: ${fillTables === false ? "transparent" : "hsl(var(--card))"};
      overflow: hidden;
    }
    .ds-table-toolbar { padding: 10px 12px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .ds-table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
    .ds-table th, .ds-table td { padding: var(--row-py) 12px; border-bottom: var(--table-border-width) solid var(--border-color); }
    .ds-table thead { background: ${fillTables === false ? "transparent" : "hsl(var(--muted))"}; font-size: 11px; color: hsl(var(--muted-foreground)); }
    .ds-table tbody tr:last-child td { border-bottom: none; }
    .ds-alert { padding: 12px 14px; border-radius: var(--radius); border: var(--border-width) solid var(--border-color); background: hsl(var(--card)); font-size: 13px; }
    .ds-alert p { margin: 2px 0 0; color: hsl(var(--muted-foreground)); font-size: 12px; }
    .ds-alert-destructive { border-color: rgba(220,38,38,.45); }
    .ds-tablist { display: inline-flex; padding: 3px; border-radius: var(--radius); background: hsl(var(--muted)); gap: 2px; margin-bottom: 10px; }
    .ds-tab { border: none; background: transparent; color: hsl(var(--muted-foreground)); padding: 5px 12px; font-size: 12px; font-weight: 500; border-radius: calc(var(--radius) - 2px); cursor: pointer; }
    .ds-tab.is-active { background: hsl(var(--card)); color: hsl(var(--foreground)); box-shadow: var(--shadow-control); }
    .ds-tabpanel { display: none; font-size: 13px; color: hsl(var(--muted-foreground)); }
    .ds-tabpanel.is-active { display: block; }
    .ds-accordion { border: var(--border-width) solid var(--border-color); border-radius: var(--radius); background: hsl(var(--card)); }
    .ds-accordion summary { padding: 10px 14px; font-size: 13px; font-weight: 500; cursor: pointer; }
    .ds-accordion-body { padding: 0 14px 12px; font-size: 12px; color: hsl(var(--muted-foreground)); }
    .ds-dialog { border: var(--border-width) solid var(--border-color); border-radius: var(--radius-card); background: hsl(var(--card)); color: hsl(var(--foreground)); box-shadow: var(--shadow-modal); max-width: 400px; width: 92%; padding: 20px; }
    .ds-dialog::backdrop { background: rgba(0,0,0,0.45); }
    .ds-dialog-head { display: flex; justify-content: space-between; align-items: center; }
    .ds-breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 13px; color: hsl(var(--muted-foreground)); }
    .ds-breadcrumb a { color: inherit; text-decoration: none; }
    .ds-avatar { width: 34px; height: 34px; border-radius: 9999px; background: hsl(var(--accent)); display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; }
    .ds-avatar-primary { background: var(--primary); color: var(--primary-foreground); }
    .ds-avatar-secondary { background: var(--secondary); color: var(--secondary-foreground); }
    .ds-progress { height: 8px; border-radius: 9999px; background: hsl(var(--accent)); overflow: hidden; }
    .ds-progress-bar { height: 100%; background: var(--primary); }
    .ds-code { margin: 0; padding: 14px; border-radius: var(--radius); background: hsl(var(--muted)); border: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 12px; overflow-x: auto; }
    #ds-toast { position: fixed; bottom: 20px; right: 20px; background: hsl(var(--foreground)); color: hsl(var(--background)); padding: 8px 14px; border-radius: var(--radius); font-size: 12px; opacity: 0; pointer-events: none; transition: opacity .2s; z-index: 99; }
    #ds-toast.show { opacity: 1; }
    @media (max-width: 820px) {
      .ds-layout { grid-template-columns: 1fr; }
      .ds-nav { position: static; height: auto; border-right: none; border-bottom: 1px solid var(--border-color); }
      .ds-main { padding: 20px 16px 60px; }
      .ds-swatch-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .ds-comp-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="ds-layout">
    <aside class="ds-nav">
      <div class="ds-nav-title"><span class="ds-nav-dot"></span><span>${escapeHtml(config.systemName)}</span></div>
      ${
        scope === "full"
          ? `<input class="ds-input ds-input-sm" type="search" placeholder="Filter components..." oninput="dsFilterCards(this.value)" />`
          : ""
      }
      ${
        scope !== "compact"
          ? `<div class="ds-nav-group">
        <span class="ds-nav-label">Foundations</span>
        <a href="#colors">Color Scales</a>
        <a href="#typography">Typography</a>
        <a href="#tokens">Geometry & Surfaces</a>
      </div>`
          : ""
      }
      ${
        scope === "full" && selectedComponents.length > 0
          ? `<div class="ds-nav-group">
        <span class="ds-nav-label">Components (${selectedComponents.length})</span>
        ${groups
          .filter((g) => selectedComponents.some((c) => g.ids.includes(c.atomic)))
          .map((g) => `<a href="#group-${g.ids[0]}">${g.title.split(" · ")[0]}</a>`)
          .join("")}
      </div>`
          : ""
      }
    </aside>

    <main class="ds-main">
      <header class="ds-topbar">
        <div>
          <h1 class="ds-heading" style="font-size:34px;">${escapeHtml(config.systemName)} Design System</h1>
          <p class="ds-muted" style="margin:4px 0 0;font-size:13px;">${escapeHtml(config.displayFont)} · ${escapeHtml(config.bodyFont)} · ${config.colorCount} ${config.colorCount === 1 ? "Color" : "Colors"} · ${density} · ${inputVariant}</p>
        </div>
        <div class="ds-row">
          <button type="button" class="ds-btn ds-btn-outline ds-btn-sm" onclick="document.documentElement.classList.toggle('dark')">Toggle Light / Dark</button>
          <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" onclick="dsCopy(document.getElementById('ds-css-source').textContent, 'CSS tokens copied')">Copy CSS Tokens</button>
        </div>
      </header>
      ${foundationsHtml}
      ${componentsHtml}
    </main>
  </div>

  <script id="ds-css-source" type="text/plain">${cssBlock}</script>
  <div id="ds-toast"></div>
  <script>
    function dsToast(msg) {
      var el = document.getElementById('ds-toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__dsT);
      window.__dsT = setTimeout(function () { el.classList.remove('show'); }, 1800);
    }
    function dsCopy(text, msg) {
      navigator.clipboard.writeText(text).then(function () { dsToast(msg || 'Copied'); });
    }
    function dsCopySnippet(idx, group) {
      var el = document.querySelector('[data-snippet="' + group + '-' + idx + '"]');
      if (el) dsCopy(el.innerHTML.trim(), 'Component HTML copied');
    }
    function dsFilterCards(q) {
      var needle = (q || '').trim().toLowerCase();
      document.querySelectorAll('.ds-doc-card').forEach(function (card) {
        var name = card.getAttribute('data-comp-name') || '';
        card.style.display = !needle || name.indexOf(needle) !== -1 ? '' : 'none';
      });
    }
    function dsFilterTable(input) {
      var q = input.value.trim().toLowerCase();
      input.closest('.ds-table-wrap').querySelectorAll('tbody tr').forEach(function (tr) {
        tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none';
      });
    }
    function dsSwitchTab(btn, idx) {
      var root = btn.closest('[data-ds-tabs]');
      root.querySelectorAll('.ds-tab').forEach(function (b, i) { b.classList.toggle('is-active', i === idx); });
      root.querySelectorAll('.ds-tabpanel').forEach(function (p, i) { p.classList.toggle('is-active', i === idx); });
    }
  </script>
</body>
</html>`;
}
