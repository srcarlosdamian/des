import type {
  ComputedScales,
  DesignSystemConfig,
} from "@/context/DesignSystemContext";
import { getCssFontFamilyValue, getFontStylesheetUrls } from "@/lib/fontCatalog";
import { ALL_CATALOG_ITEMS, type CatalogItem } from "@/components/ds/CatalogRegistry";
import { resolveDualModeTokens } from "@/lib/tokenResolver";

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
  switch (comp.id as string) {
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

    case "alert-dialog":
      return `<div>
  <button type="button" class="ds-btn ds-btn-destructive" onclick="document.getElementById('ds-demo-alert-dialog').showModal()">Delete Workspace</button>
  <dialog id="ds-demo-alert-dialog" class="ds-dialog">
    <div class="ds-dialog-head"><strong>Are you absolutely sure?</strong></div>
    <p class="ds-muted" style="font-size:13px;margin:8px 0 14px;">This permanently deletes Des Core tokens and cannot be undone.</p>
    <div class="ds-row" style="justify-content:flex-end;">
      <button type="button" class="ds-btn ds-btn-outline ds-btn-sm" onclick="this.closest('dialog').close()">Cancel</button>
      <button type="button" class="ds-btn ds-btn-destructive ds-btn-sm" onclick="this.closest('dialog').close();dsToast('Workspace deleted')">Delete</button>
    </div>
  </dialog>
</div>`;

    case "aspect-ratio":
      return `<div class="ds-aspect" style="max-width:300px;">
  <span class="ds-mono ds-muted" style="font-size:12px;">16 : 9 · Media Frame</span>
</div>`;

    case "attachment":
      return `<div class="ds-item" style="max-width:320px;">
  <div class="ds-row" style="gap:10px;">
    <span class="ds-avatar">PDF</span>
    <div><div style="font-weight:600;font-size:13px;">brand-guidelines.pdf</div><div class="ds-muted" style="font-size:11px;">2.4 MB · Ready</div></div>
  </div>
  <button type="button" class="ds-btn ds-btn-ghost ds-btn-sm">Download</button>
</div>`;

    case "avatar":
      return `<div class="ds-row">
  <span class="ds-avatar ds-avatar-primary">CD</span>
  <span class="ds-avatar ds-avatar-secondary">AL</span>
  <span class="ds-avatar">MK</span>
</div>`;

    case "badge":
      return `<div class="ds-row">
  <span class="ds-badge ds-badge-primary">Active</span>
  <span class="ds-badge ds-badge-soft">Beta</span>
  ${config.colorCount >= 2 ? '<span class="ds-badge ds-badge-secondary">Pro</span>' : ""}
  <span class="ds-badge ds-badge-outline">v2.4</span>
  <span class="ds-badge ds-badge-muted">Archived</span>
</div>`;

    case "breadcrumb":
      return `<nav class="ds-breadcrumb" aria-label="Breadcrumb">
  <a href="#colors">System</a><span>/</span>
  <a href="#group-Atom">Components</a><span>/</span>
  <strong>Navigation</strong>
</nav>`;

    case "bubble":
      return `<div class="ds-stack" style="max-width:360px;">
  <div class="ds-bubble">Generate a high-contrast pricing card with 2 roles.</div>
  <div class="ds-bubble ds-bubble-user">Applying active tokens and WCAG AA foreground ink.</div>
</div>`;

    case "button":
      return `<div class="ds-row">
  <button type="button" class="ds-btn ds-btn-primary">Primary</button>
  ${config.colorCount >= 2 ? '<button type="button" class="ds-btn ds-btn-secondary">Secondary</button>' : ""}
  ${config.colorCount === 3 ? '<button type="button" class="ds-btn ds-btn-tertiary">Tertiary</button>' : ""}
  <button type="button" class="ds-btn ds-btn-surface">Surface</button>
  <button type="button" class="ds-btn ds-btn-outline">Outline</button>
  <button type="button" class="ds-btn ds-btn-ghost">Ghost</button>
  <button type="button" class="ds-btn ds-btn-destructive">Delete</button>
</div>`;

    case "calendar":
      return `<div class="ds-card" style="max-width:260px;padding:14px;">
  <div class="ds-row" style="justify-content:space-between;margin-bottom:10px;font-size:12px;">
    <strong>December 2026</strong><span class="ds-mono ds-muted">2026</span>
  </div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:11px;">
    <span class="ds-muted">M</span><span class="ds-muted">T</span><span class="ds-muted">W</span><span class="ds-muted">T</span><span class="ds-muted">F</span><span class="ds-muted">S</span><span class="ds-muted">S</span>
    <span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span class="ds-badge ds-badge-primary" style="justify-content:center;padding:2px 0;">12</span><span>13</span>
  </div>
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
    <button type="button" class="ds-btn ds-btn-primary ds-btn-sm">View report</button>
    <button type="button" class="ds-btn ds-btn-outline ds-btn-sm">Export</button>
  </div>
</div>`;

    case "chart":
      return `<div class="ds-card" style="max-width:340px;padding:16px;">
  <div class="ds-row" style="justify-content:space-between;margin-bottom:12px;font-size:12px;">
    <strong>Weekly Activity</strong><span class="ds-mono ds-muted">+24%</span>
  </div>
  <div style="display:flex;align-items:flex-end;gap:8px;height:76px;">
    <div style="flex:1;height:45%;background:var(--primary);border-radius:4px 4px 0 0;"></div>
    <div style="flex:1;height:72%;background:var(--primary);border-radius:4px 4px 0 0;"></div>
    <div style="flex:1;height:55%;background:var(--secondary);border-radius:4px 4px 0 0;"></div>
    <div style="flex:1;height:90%;background:var(--primary);border-radius:4px 4px 0 0;"></div>
    <div style="flex:1;height:66%;background:var(--secondary);border-radius:4px 4px 0 0;"></div>
  </div>
</div>`;

    case "checkbox":
      return `<div class="ds-stack">
  <label class="ds-check"><input type="checkbox" checked /> <span>Include semantic tokens</span></label>
  <label class="ds-check"><input type="checkbox" /> <span>Auto-sync dark mode contrast</span></label>
</div>`;

    case "code-block":
      return `<pre class="ds-code"><code>:root {
  --primary: var(--primary-${config.primaryStepUsed});
  --radius: ${config.controlRadiusPx}px;
  --radius-button: ${config.buttonRadiusPx ?? config.controlRadiusPx}px;
}</code></pre>`;

    case "collapsible":
      return `<details class="ds-accordion" style="max-width:340px;" open>
  <summary>@des/tokens · 3 files changed</summary>
  <div class="ds-accordion-body ds-mono" style="font-size:11px;">tokens.css<br/>DESIGN.md<br/>figma-tokens.json</div>
</details>`;

    case "combobox":
      return `<div style="max-width:280px;">
  <label class="ds-label">Framework
    <input class="ds-input" list="ds-frameworks" placeholder="Select framework..." />
    <datalist id="ds-frameworks">
      <option value="Next.js" /><option value="Vite + React" /><option value="Astro" /><option value="SvelteKit" />
    </datalist>
  </label>
</div>`;

    case "command":
      return `<div class="ds-card" style="max-width:340px;padding:0;overflow:hidden;">
  <div style="padding:10px 12px;border-bottom:1px solid var(--border-color);">
    <input class="ds-input ds-input-sm" type="search" placeholder="Type a command or search..." />
  </div>
  <div class="ds-stack" style="padding:6px;gap:2px;">
    <button type="button" class="ds-menu-item" onclick="dsToast('Exported DESIGN.md')"><span>Export DESIGN.md</span><kbd class="ds-kbd">⌘E</kbd></button>
    <button type="button" class="ds-menu-item" onclick="document.documentElement.classList.toggle('dark')"><span>Toggle Theme</span><kbd class="ds-kbd">⌘D</kbd></button>
  </div>
</div>`;

    case "context-menu":
      return `<div class="ds-card" style="max-width:320px;text-align:center;border-style:dashed;" oncontextmenu="event.preventDefault();dsToast('Context menu triggered')">
  <span class="ds-muted" style="font-size:12px;">Right-click this surface to trigger context actions</span>
</div>`;

    case "date-picker":
      return `<div style="max-width:260px;">
  <label class="ds-label">Release date
    <input class="ds-input" type="date" value="2026-12-14" />
  </label>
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

    case "drawer":
      return `<div>
  <button type="button" class="ds-btn ds-btn-outline" onclick="document.getElementById('ds-demo-drawer').showModal()">Open Bottom Drawer</button>
  <dialog id="ds-demo-drawer" class="ds-dialog ds-drawer-bottom">
    <div style="width:36px;height:4px;border-radius:99px;background:var(--border-color);margin:0 auto 12px;"></div>
    <strong>Move Goal</strong>
    <p class="ds-muted" style="font-size:12px;margin:4px 0 14px;">Set your daily activity target.</p>
    <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" style="width:100%;" onclick="this.closest('dialog').close()">Save Goal</button>
  </dialog>
</div>`;

    case "dropdown-menu":
      return `<details class="ds-dropdown" style="position:relative;display:inline-block;">
  <summary class="ds-btn ds-btn-outline" style="list-style:none;">Actions ▾</summary>
  <div class="ds-card ds-dropdown-panel">
    <button type="button" class="ds-menu-item" onclick="this.closest('details').open=false;dsToast('Duplicated')">Duplicate</button>
    <button type="button" class="ds-menu-item" onclick="this.closest('details').open=false;dsToast('Archived')">Archive</button>
  </div>
</details>`;

    case "empty":
      return `<div class="ds-card" style="text-align:center;max-width:340px;">
  <div style="font-weight:600;margin-bottom:4px;">No projects yet</div>
  <p class="ds-muted" style="font-size:12px;margin-bottom:12px;">Create your first design system preset to begin.</p>
  <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" onclick="dsToast('Created project')">Create project</button>
</div>`;

    case "hover-card":
      return `<div class="ds-card" style="max-width:320px;padding:14px;">
  <div class="ds-row" style="gap:10px;margin-bottom:6px;">
    <span class="ds-avatar ds-avatar-primary">DS</span>
    <div><div style="font-weight:600;font-size:13px;">@des/core</div><div class="ds-muted" style="font-size:11px;">1.4k followers</div></div>
  </div>
  <p class="ds-muted" style="font-size:12px;margin:0;">Configurable design system studio with live tokens.</p>
</div>`;

    case "input":
      return `<div class="ds-stack" style="max-width:360px;">
  <label class="ds-label">Work email
    <input class="ds-input" type="email" placeholder="name@company.com" />
  </label>
  <label class="ds-label">Verification code (OTP)
    <div class="ds-row" style="gap:6px;">
      <input class="ds-input ds-otp" maxlength="1" value="4" aria-label="Digit 1" />
      <input class="ds-input ds-otp" maxlength="1" value="8" aria-label="Digit 2" />
      <input class="ds-input ds-otp" maxlength="1" value="2" aria-label="Digit 3" />
      <input class="ds-input ds-otp" maxlength="1" placeholder="•" aria-label="Digit 4" />
    </div>
  </label>
  <label class="ds-label">Invalid state
    <input class="ds-input ds-input-invalid" type="text" value="bad-input@" />
    <span class="ds-error-text">Please enter a valid email address.</span>
  </label>
</div>`;

    case "item":
      return `<div class="ds-item" style="max-width:340px;">
  <div class="ds-row" style="gap:10px;">
    <span class="ds-avatar ds-avatar-primary">UI</span>
    <div><div style="font-weight:600;font-size:13px;">Design Tokens v2</div><div class="ds-muted" style="font-size:11px;">Updated 4m ago</div></div>
  </div>
  <span class="ds-badge ds-badge-soft">Synced</span>
</div>`;

    case "kbd":
      return `<div class="ds-row" style="font-size:12px;">
  <span>Open palette:</span> <kbd class="ds-kbd">⌘</kbd> <kbd class="ds-kbd">K</kbd>
</div>`;

    case "label":
      return `<label class="ds-label" style="max-width:260px;">Full Name <input class="ds-input" placeholder="Carlos Damian" /></label>`;

    case "marker":
      return `<div class="ds-row" style="gap:10px;width:100%;">
  <span style="flex:1;height:1px;background:var(--border-color);"></span>
  <span class="ds-mono ds-muted" style="font-size:11px;">Today · 16:40</span>
  <span style="flex:1;height:1px;background:var(--border-color);"></span>
</div>`;

    case "menubar":
      return `<div class="ds-tablist" style="margin:0;" data-ds-menubar>
  <button type="button" class="ds-tab is-active" onclick="dsSelectMenubar(this)">File</button>
  <button type="button" class="ds-tab" onclick="dsSelectMenubar(this)">Edit</button>
  <button type="button" class="ds-tab" onclick="dsSelectMenubar(this)">View</button>
  <button type="button" class="ds-tab" onclick="dsSelectMenubar(this)">Help</button>
</div>`;

    case "message":
      return `<div class="ds-row" style="align-items:flex-start;gap:10px;max-width:360px;">
  <span class="ds-avatar ds-avatar-primary" style="flex-shrink:0;">AI</span>
  <div>
    <div style="font-size:12px;font-weight:600;margin-bottom:4px;">Assistant <span class="ds-mono ds-muted" style="font-weight:400;font-size:10px;">12:04</span></div>
    <div class="ds-bubble">Ready to export all 57 components into standalone HTML.</div>
  </div>
</div>`;

    case "message-scroller":
      return `<div class="ds-card ds-stack" style="max-height:130px;overflow-y:auto;max-width:360px;padding:12px;">
  <div class="ds-bubble">1. Checking contrast ratios...</div>
  <div class="ds-bubble ds-bubble-user">2. Exporting CSS variables...</div>
  <div class="ds-bubble">3. Standalone kit ready!</div>
</div>`;

    case "native-select":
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

    case "navigation-menu":
      return `<nav class="ds-row" style="gap:16px;font-size:13px;font-weight:500;">
  <a href="#colors" style="color:var(--primary);text-decoration:none;">Foundations</a>
  <a href="#group-Atom" style="color:inherit;text-decoration:none;">Components</a>
  <a href="#tokens" style="color:inherit;text-decoration:none;">Tokens</a>
</nav>`;

    case "pagination":
      return `<div class="ds-row" style="gap:6px;" data-ds-pagination>
  <button type="button" class="ds-btn ds-btn-outline ds-btn-sm" onclick="dsStepPage(this,-1)">Previous</button>
  <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" data-page="1" onclick="dsSetPage(this,1)">1</button>
  <button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-page="2" onclick="dsSetPage(this,2)">2</button>
  <button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-page="3" onclick="dsSetPage(this,3)">3</button>
  <button type="button" class="ds-btn ds-btn-outline ds-btn-sm" onclick="dsStepPage(this,1)">Next</button>
</div>`;

    case "popover":
      return `<details class="ds-dropdown" style="position:relative;display:inline-block;">
  <summary class="ds-btn ds-btn-outline" style="list-style:none;">Dimensions</summary>
  <div class="ds-card ds-dropdown-panel" style="width:220px;padding:12px;">
    <div style="font-weight:600;font-size:12px;margin-bottom:8px;">Layer Size</div>
    <input class="ds-input ds-input-sm" value="100% × 48px" />
  </div>
</details>`;

    case "progress":
      return `<div style="max-width:340px;">
  <div class="ds-row" style="justify-content:space-between;font-size:12px;margin-bottom:6px;">
    <span>Syncing tokens</span><span class="ds-mono">68%</span>
  </div>
  <div class="ds-progress"><div class="ds-progress-bar" style="width:68%;"></div></div>
</div>`;

    case "questionnaire":
      return `<div class="ds-card" style="max-width:340px;padding:16px;">
  <div style="font-weight:600;font-size:13px;margin-bottom:8px;">Which export format do you need?</div>
  <div class="ds-stack" style="gap:6px;">
    <label class="ds-check"><input type="radio" name="ds-q" checked /> <span>DESIGN.md for AI Agents</span></label>
    <label class="ds-check"><input type="radio" name="ds-q" /> <span>Standalone HTML Kit</span></label>
  </div>
</div>`;

    case "radio-group":
      return `<div class="ds-stack">
  <label class="ds-check"><input type="radio" name="ds-plan" checked /> <span>Standard Workspace</span></label>
  <label class="ds-check"><input type="radio" name="ds-plan" /> <span>Enterprise Cluster</span></label>
</div>`;

    case "resizable":
      return `<div class="ds-card" style="display:grid;grid-template-columns:1fr 6px 1.4fr;padding:0;overflow:hidden;max-width:360px;height:90px;">
  <div style="padding:12px;font-size:12px;">Sidebar</div>
  <div style="background:var(--border-color);cursor:col-resize;"></div>
  <div style="padding:12px;font-size:12px;">Main Canvas</div>
</div>`;

    case "scroll-area":
      return `<div class="ds-card" style="max-height:110px;overflow-y:auto;max-width:320px;padding:12px;font-size:12px;">
  <div style="padding:4px 0;">Token v1.0 — Initial scales</div>
  <div style="padding:4px 0;">Token v1.1 — Density support</div>
  <div style="padding:4px 0;">Token v1.2 — Input variants</div>
  <div style="padding:4px 0;">Token v1.3 — Button radius</div>
</div>`;

    case "separator":
      return `<div style="max-width:300px;font-size:12px;">
  <div>Top Section</div>
  <hr style="border:none;border-top:1px solid var(--border-color);margin:8px 0;" />
  <div class="ds-muted">Bottom Section</div>
</div>`;

    case "sheet":
      return `<div>
  <button type="button" class="ds-btn ds-btn-outline" onclick="document.getElementById('ds-demo-sheet').showModal()">Open Sheet</button>
  <dialog id="ds-demo-sheet" class="ds-dialog ds-sheet-end">
    <div class="ds-dialog-head"><strong>Property Inspector</strong><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" onclick="this.closest('dialog').close()">✕</button></div>
    <p class="ds-muted" style="font-size:13px;margin:12px 0;">Side-docked inspector panel.</p>
    <button type="button" class="ds-btn ds-btn-primary ds-btn-sm" onclick="this.closest('dialog').close()">Done</button>
  </dialog>
</div>`;

    case "sidebar":
      return `<div class="ds-card" style="max-width:220px;padding:10px;">
  <div class="ds-stack" style="gap:4px;">
    <a class="ds-menu-item" style="background:var(--primary-soft);font-weight:600;">Overview</a>
    <a class="ds-menu-item">Tokens</a>
    <a class="ds-menu-item">Components</a>
  </div>
</div>`;

    case "skeleton":
      return `<div class="ds-row" style="gap:10px;max-width:280px;">
  <div class="ds-skel" style="width:36px;height:36px;border-radius:99px;"></div>
  <div class="ds-stack" style="flex:1;gap:6px;">
    <div class="ds-skel" style="height:12px;width:70%;"></div>
    <div class="ds-skel" style="height:10px;width:45%;"></div>
  </div>
</div>`;

    case "slider":
      return `<div style="max-width:300px;">
  <div class="ds-row" style="justify-content:space-between;font-size:12px;margin-bottom:6px;">
    <span>Opacity</span><span class="ds-mono" data-slider-val>72%</span>
  </div>
  <input type="range" min="0" max="100" value="72" class="ds-range" aria-label="Opacity" oninput="this.parentElement.querySelector('[data-slider-val]').textContent=this.value+'%'" />
</div>`;

    case "spinner":
      return `<div class="ds-row" style="gap:10px;"><span class="ds-spinner"></span><span class="ds-muted" style="font-size:12px;">Generating tokens...</span></div>`;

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

    case "table":
      return `<div class="ds-table-wrap">
  <div class="ds-table-toolbar">
    <input class="ds-input ds-input-sm" type="search" placeholder="Filter orders..." oninput="dsFilterTable(this)" style="max-width:220px;" />
    <span class="ds-mono ds-muted" style="font-size:11px;">3 rows</span>
  </div>
  <table class="ds-table">
    <thead>
      <tr><th>Order</th><th>Customer</th><th>Status</th><th style="text-align:end;">Total</th></tr>
    </thead>
    <tbody>
      <tr><td class="ds-mono">#29788</td><td>Lucas Johnson</td><td><span class="ds-badge ds-badge-soft">Shipped</span></td><td class="ds-mono" style="text-align:end;">$226.16</td></tr>
      <tr><td class="ds-mono">#29787</td><td>Ava Martinez</td><td><span class="ds-badge ds-badge-soft">Shipped</span></td><td class="ds-mono" style="text-align:end;">$105.92</td></tr>
      <tr><td class="ds-mono">#29786</td><td>Liam Brown</td><td><span class="ds-badge ds-badge-muted">Pending</span></td><td class="ds-mono" style="text-align:end;">$199.14</td></tr>
    </tbody>
  </table>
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

    case "textarea":
      return `<div style="max-width:380px;">
  <label class="ds-label">Project notes
    <textarea class="ds-input" rows="3" placeholder="Write design guidelines or release notes..."></textarea>
  </label>
</div>`;

    case "toast":
      return `<div class="ds-row">
  <button type="button" class="ds-btn ds-btn-surface ds-btn-sm" onclick="dsToast('Tokens synced to clipboard')">Trigger Toast</button>
</div>`;

    case "toggle":
    case "toggle-group":
      return `<div class="ds-tablist" style="margin:0;">
  <button type="button" class="ds-tab is-active" onclick="this.classList.toggle('is-active')">B</button>
  <button type="button" class="ds-tab" onclick="this.classList.toggle('is-active')">I</button>
  <button type="button" class="ds-tab" onclick="this.classList.toggle('is-active')">U</button>
</div>`;

    case "tooltip":
      return `<button type="button" class="ds-btn ds-btn-outline ds-btn-sm" title="Copy CSS custom properties">Hover for native tooltip</button>`;

    case "trace":
      return `<div class="ds-card ds-stack" style="max-width:340px;padding:14px;gap:6px;font-size:12px;">
  <div class="ds-row" style="justify-content:space-between;"><strong>Agent Run · 42ms</strong><span class="ds-badge ds-badge-soft">Done</span></div>
  <div class="ds-muted" style="padding-inline-start:12px;border-inline-start:2px solid var(--primary);">├─ Parse tokens (12ms)<br/>└─ Emit HTML kit (30ms)</div>
</div>`;

    case "typography":
      return `<div class="ds-stack" style="gap:4px;">
  <h3 class="ds-heading" style="font-size:20px;">Editorial Heading</h3>
  <p class="ds-muted" style="font-size:13px;margin:0;">Consistent typographic hierarchy powered by your display, body, and mono fonts.</p>
</div>`;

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
  includedComponentIds?: string[],
  resolvedMode?: "light" | "dark"
): string {
  const selectedComponents = includedComponentIds
    ? ALL_CATALOG_ITEMS.filter((c) => includedComponentIds.includes(c.id))
    : ALL_CATALOG_ITEMS;
  const fontUrls = collectFonts(config);
  const startDark = (resolvedMode ?? (config.mode === "dark" ? "dark" : "light")) === "dark";

  const {
    borderContrast = "balanced",
    inputVariant = "outline-box",
    density = "comfortable",
    fillCards,
    fillInputs,
    fillTables,
    materialMode,
    materialCards,
    materialButtons,
    glassBlurPx,
    buttonFillStyle,
    buttonGlow,
    gradientAngle,
    specularRim,
    ambientGlow,
  } = config;

  const dual = resolveDualModeTokens(config, scales);
  const lightTokens = dual.light;
  const darkTokens = dual.dark;
  const activeTokens = startDark ? darkTokens : lightTokens;

  const surfBorderPx = lightTokens.surfaceBorderPx;
  const panelBorderPx = lightTokens.panelBorderPx;
  const ctrlBorderPx = lightTokens.controlBorderPx;
  const btnBorderPx = lightTokens.buttonBorderPx;
  const badgeBorderPx = lightTokens.badgeBorderPx;
  const tableBorderPx = lightTokens.tableBorderPx;
  const cardRadiusPx = config.cardRadiusPx;
  const textCase = config.textCase ?? "natural";
  const scrollbarStyle = lightTokens.scrollbarStyle;
  const colorUsage = lightTokens.colorUsage;

  const densityHeight = `${lightTokens.densityControlHeightPx}px`;
  const densityPadX = density === "compact" ? "10px" : density === "spacious" ? "16px" : "13px";
  const rowPadY = density === "compact" ? "7px" : density === "spacious" ? "13px" : "10px";

  const ctrlRadius = lightTokens.controlRadiusCss;
  const btnRadius = lightTokens.buttonRadiusCss;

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

  const safeCssFont = (val: string) =>
    val.replace(/[<>{};\\\n\r]/g, "").trim();

  const cssBlock = `:root {
${scaleVars("primary", scales.primary)}
${config.colorCount >= 2 ? scaleVars("secondary", scales.secondary) : ""}
${config.colorCount === 3 ? scaleVars("tertiary", scales.tertiary) : ""}
${scaleVars("neutral", scales.neutral)}
  --background: ${lightTokens.backgroundHsl};
  --sidebar-bg: ${lightTokens.sidebarBgHsl};
  --foreground: ${lightTokens.foregroundHsl};
  --card: ${lightTokens.cardHsl};
  --muted: ${lightTokens.mutedHsl};
  --muted-foreground: ${lightTokens.mutedForegroundHsl};
  --accent: ${lightTokens.accentHsl};
  --border-color: hsl(${lightTokens.borderHsl});
  --input-bg: ${lightTokens.inputBg};
  --primary: ${lightTokens.primaryActiveHex};
  --primary-hover: ${lightTokens.primaryHoverHex};
  --primary-foreground: ${lightTokens.primaryForegroundHex};
  --primary-soft: hsl(${lightTokens.primarySoftHsl});
  --secondary: ${lightTokens.secondaryActiveHex};
  --secondary-foreground: ${lightTokens.secondaryForegroundHex};
  --secondary-soft: hsl(${lightTokens.secondarySoftHsl});
  --tertiary: ${lightTokens.tertiaryActiveHex};
  --tertiary-foreground: ${lightTokens.tertiaryForegroundHex};
  --tertiary-soft: hsl(${lightTokens.tertiarySoftHsl});
  --destructive: ${lightTokens.destructiveHex};
  --destructive-foreground: ${lightTokens.destructiveForegroundHex};
  --ring: hsl(${lightTokens.ringHsl});
  --expressive-card-tint: ${lightTokens.expressiveCardTint};
  --expressive-border: ${lightTokens.expressiveBorder};
  --expressive-tab-bg: ${lightTokens.expressiveTabBg};
  --expressive-tab-fg: ${lightTokens.expressiveTabFg};
  --btn-blend-grad-primary: ${lightTokens.btnBlendGradPrimary};
  --btn-blend-fg-primary: ${lightTokens.btnBlendFgPrimaryHex};
  --radius: ${ctrlRadius};
  --radius-button: ${btnRadius};
  --radius-card: ${cardRadiusPx}px;
  --border-width: ${surfBorderPx}px;
  --panel-border-width: ${panelBorderPx}px;
  --control-border-width: ${ctrlBorderPx}px;
  --button-border-width: ${btnBorderPx}px;
  --badge-border-width: ${badgeBorderPx}px;
  --table-border-width: ${tableBorderPx}px;
  --shadow-input: ${lightTokens.shadows.input};
  --shadow-control: ${lightTokens.shadows.control};
  --shadow-card: ${lightTokens.shadows.card};
  --shadow-raised: ${lightTokens.shadows.raised};
  --shadow-elevated: ${lightTokens.shadows.elevated};
  --shadow-floating: ${lightTokens.shadows.floating};
  --shadow-modal: ${lightTokens.shadows.modal};
  --glass-alpha: ${lightTokens.glassSurfaceAlpha};
  --glass-blur: ${glassBlurPx}px;
  --gradient-angle: ${gradientAngle};
  --scrollbar-size: ${lightTokens.scrollbarSizeCss};
  --control-h: ${densityHeight};
  --control-px: ${densityPadX};
  --row-py: ${rowPadY};
  --font-display: ${safeCssFont(getCssFontFamilyValue(config.displayFont, "sans"))};
  --font-sans: ${safeCssFont(getCssFontFamilyValue(config.bodyFont, "sans"))};
  --font-mono: ${safeCssFont(getCssFontFamilyValue(config.monoFont, "mono"))};
}
html.dark {
  --background: ${darkTokens.backgroundHsl};
  --sidebar-bg: ${darkTokens.sidebarBgHsl};
  --foreground: ${darkTokens.foregroundHsl};
  --card: ${darkTokens.cardHsl};
  --muted: ${darkTokens.mutedHsl};
  --muted-foreground: ${darkTokens.mutedForegroundHsl};
  --accent: ${darkTokens.accentHsl};
  --border-color: hsl(${darkTokens.borderHsl});
  --input-bg: ${darkTokens.inputBg};
  --primary: ${darkTokens.primaryActiveHex};
  --primary-hover: ${darkTokens.primaryHoverHex};
  --primary-foreground: ${darkTokens.primaryForegroundHex};
  --primary-soft: hsl(${darkTokens.primarySoftHsl});
  --secondary: ${darkTokens.secondaryActiveHex};
  --secondary-foreground: ${darkTokens.secondaryForegroundHex};
  --secondary-soft: hsl(${darkTokens.secondarySoftHsl});
  --tertiary: ${darkTokens.tertiaryActiveHex};
  --tertiary-foreground: ${darkTokens.tertiaryForegroundHex};
  --tertiary-soft: hsl(${darkTokens.tertiarySoftHsl});
  --ring: hsl(${darkTokens.ringHsl});
  --expressive-card-tint: ${darkTokens.expressiveCardTint};
  --expressive-border: ${darkTokens.expressiveBorder};
  --expressive-tab-bg: ${darkTokens.expressiveTabBg};
  --expressive-tab-fg: ${darkTokens.expressiveTabFg};
  --btn-blend-grad-primary: ${darkTokens.btnBlendGradPrimary};
  --btn-blend-fg-primary: ${darkTokens.btnBlendFgPrimaryHex};
  --glass-alpha: ${darkTokens.glassSurfaceAlpha};
  --shadow-input: ${darkTokens.shadows.input};
  --shadow-control: ${darkTokens.shadows.control};
  --shadow-card: ${darkTokens.shadows.card};
  --shadow-raised: ${darkTokens.shadows.raised};
  --shadow-elevated: ${darkTokens.shadows.elevated};
  --shadow-floating: ${darkTokens.shadows.floating};
  --shadow-modal: ${darkTokens.shadows.modal};
}`;

  const compactSummaryHtml = `
    <section class="ds-section">
      <div class="ds-section-head"><h2 class="ds-heading">Compact Token Summary</h2></div>
      <div class="ds-card ds-stack" style="gap:14px;">
        <div class="ds-row">
          <span class="ds-badge ds-badge-primary">Primary ${activeTokens.primaryActiveHex}</span>
          ${config.colorCount >= 2 ? `<span class="ds-badge ds-badge-secondary">Secondary ${activeTokens.secondaryActiveHex}</span>` : ""}
          <span class="ds-badge ds-badge-outline">Buttons ${btnRadius} · Inputs ${ctrlRadius}</span>
          <span class="ds-badge ds-badge-muted">${density} · ${inputVariant}</span>
        </div>
        <div class="ds-row">
          <button type="button" class="ds-btn ds-btn-primary">Primary</button>
          <button type="button" class="ds-btn ds-btn-outline">Outline</button>
          <input class="ds-input" style="max-width:220px;" placeholder="Sample input..." />
        </div>
      </div>
    </section>`;

  const foundationsHtml =
    scope === "compact"
      ? compactSummaryHtml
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
                <span class="ds-mono ds-muted" style="font-size:11px;margin-inline-start:8px;">${comp.atomic}</span>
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

  const isGlassCards = materialMode !== "matte" && materialCards !== false;
  const cardBgCss =
    fillCards === false
      ? "transparent"
      : isGlassCards
      ? "hsl(var(--card) / var(--glass-alpha))"
      : "hsl(var(--card))";

  const rimCss =
    specularRim === "crisp"
      ? "inset 0 1px 0 rgba(255,255,255,0.45), "
      : specularRim === "subtle"
      ? "inset 0 1px 0 rgba(255,255,255,0.22), "
      : "";

  const primaryGetsGrad = config.gradientPrimary !== false;
  const badgesGetGrad = config.gradientBadges === true && config.colorUsage !== "minimal";

  const btnBgOverride =
    buttonFillStyle === "gradient-blend" || buttonFillStyle === "ai-aurora"
      ? "var(--btn-blend-grad-primary)"
      : buttonFillStyle === "gradient-tonal"
      ? `linear-gradient(${gradientAngle}, ${scales.primary[5].hex}, ${scales.primary[7].hex})`
      : buttonFillStyle === "gradient-soft"
      ? `linear-gradient(${gradientAngle}, color-mix(in srgb, var(--primary) 16%, transparent), color-mix(in srgb, var(--secondary) 16%, transparent))`
      : buttonFillStyle === "gradient-border"
      ? `linear-gradient(hsl(var(--card)), hsl(var(--card))) padding-box, var(--btn-blend-grad-primary) border-box`
      : buttonFillStyle === "glossy"
      ? `linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.08) 100%), var(--primary)`
      : buttonFillStyle === "glass"
      ? `color-mix(in srgb, var(--primary) 26%, transparent)`
      : "var(--primary)";
  const btnUsesDarkText =
    primaryGetsGrad &&
    (buttonFillStyle === "glass" ||
      buttonFillStyle === "gradient-soft" ||
      buttonFillStyle === "gradient-border");
  const btnUsesBlendFg =
    primaryGetsGrad && buttonFillStyle === "gradient-blend";

  const btnGlowShadow =
    buttonGlow === "vivid"
      ? `, 0 8px 24px -4px ${activeTokens.primaryActiveHex}88`
      : buttonGlow === "soft"
      ? `, 0 4px 14px -2px ${activeTokens.primaryActiveHex}55`
      : "";

  const safeCssForScript = cssBlock.replace(/<\/script/gi, "<\\/script");

  return `<!DOCTYPE html>
<!-- Des Design System · Created by Carlos Damian (https://carlosdamian.com) -->
<html lang="en" dir="${config.direction}" class="${startDark ? "dark" : ""}" data-input-variant="${inputVariant}" data-text-case="${textCase}" data-scrollbar-style="${scrollbarStyle}" data-color-usage="${colorUsage}" data-density="${density}">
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
      background: ${
        ambientGlow === "aurora"
          ? `radial-gradient(circle at 12% 8%, ${activeTokens.primaryActiveHex}22, transparent 42%), radial-gradient(circle at 88% 12%, ${activeTokens.secondaryActiveHex}1e, transparent 40%), hsl(var(--background))`
          : ambientGlow === "subtle"
          ? `radial-gradient(circle at 18% 6%, ${activeTokens.primaryActiveHex}14, transparent 42%), hsl(var(--background))`
          : "hsl(var(--background))"
      };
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
      padding: 20px 16px; border-inline-end: 1px solid var(--border-color);
      background: hsl(var(--muted)); display: flex; flex-direction: column; gap: 16px;
    }
    .ds-nav-title { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .ds-nav-dot { width: 10px; height: 10px; border-radius: 9999px; background: var(--primary); }
    .ds-nav-group { display: flex; flex-direction: column; gap: 2px; }
    .ds-nav-label { font-size: 10px; letter-spacing: .06em; color: hsl(var(--muted-foreground)); padding: 6px 8px 2px; }
    .ds-nav a { text-decoration: none; color: hsl(var(--foreground)); font-size: 13px; padding: 6px 8px; border-radius: var(--radius); }
    .ds-nav a:hover { background: hsl(var(--accent)); }
    .ds-main { padding: 28px 36px 80px; max-width: 1060px; width: 100%; margin: 0 auto; }
    .ds-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 20px; border-bottom: 1px solid var(--border-color); }
    .ds-section { margin-top: 38px; }
    .ds-section-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
    .ds-section-head h2 { font-size: 22px; }
    .ds-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .ds-stack { display: flex; flex-direction: column; gap: 10px; }
    .ds-card, .ds-doc-card {
      background: ${cardBgCss};
      border: var(--border-width) solid var(--border-color);
      border-radius: var(--radius-card);
      box-shadow: ${rimCss}var(--shadow-card);
      ${isGlassCards ? "backdrop-filter: blur(var(--glass-blur)); -webkit-backdrop-filter: blur(var(--glass-blur));" : ""}
    }
    .ds-card { padding: 20px; }
    .ds-doc-card { overflow: hidden; }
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
    .ds-swatch { border: 1px solid var(--border-color); background: hsl(var(--card)); border-radius: min(var(--radius), 10px); overflow: hidden; padding: 0; cursor: pointer; text-align: start; }
    .ds-swatch-chip { height: 40px; padding: 4px 6px; display: flex; align-items: flex-end; font-family: var(--font-mono); font-size: 10px; }
    .ds-swatch-hex { padding: 4px 6px; font-size: 9px; color: hsl(var(--muted-foreground)); }
    .ds-type-row { display: flex; align-items: baseline; gap: 16px; padding-bottom: 10px; border-bottom: 1px solid var(--border-color); }
    .ds-type-row:last-child { border-bottom: none; padding-bottom: 0; }
    .ds-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      height: var(--control-h); padding-inline: var(--control-px);
      border-radius: var(--radius-button); font-family: var(--font-sans); font-size: 13px; font-weight: 500;
      border: var(--button-border-width) solid transparent; cursor: pointer; transition: filter .15s, background .15s;
      ${materialMode !== "matte" && materialButtons !== false ? "backdrop-filter: blur(var(--glass-blur));" : ""}
    }
    .ds-btn:hover { filter: brightness(1.05); }
    .ds-btn-sm { height: calc(var(--control-h) - 6px); padding-inline: 10px; font-size: 12px; }
    .ds-btn-primary { background: ${primaryGetsGrad ? btnBgOverride : "var(--primary)"}; color: ${btnUsesDarkText ? "hsl(var(--foreground))" : btnUsesBlendFg ? "var(--btn-blend-fg-primary)" : "var(--primary-foreground)"}; ${primaryGetsGrad && buttonFillStyle === "gradient-border" ? "border: 1.5px solid transparent;" : ""} box-shadow: ${rimCss}var(--shadow-control)${btnGlowShadow}; }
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
      background: ${fillInputs === false ? "transparent" : "var(--input-bg)"};
      box-shadow: var(--shadow-input);
      outline: none;
    }
    .ds-input:focus { border-color: var(--primary); }
    textarea.ds-input { border-radius: min(var(--radius), 16px); }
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
    .ds-badge { display: inline-flex; align-items: center; padding: 2px 9px; font-size: 11px; font-weight: 500; border-radius: 9999px; border: var(--badge-border-width) solid transparent; }
    .ds-badge-primary { background: ${badgesGetGrad ? btnBgOverride : "var(--primary)"}; color: ${badgesGetGrad && (buttonFillStyle === "glass" || buttonFillStyle === "gradient-soft" || buttonFillStyle === "gradient-border") ? "hsl(var(--foreground))" : "var(--primary-foreground)"}; }
    .ds-badge-soft { background: var(--primary-soft); color: hsl(var(--foreground)); }
    .ds-badge-secondary { background: var(--secondary); color: var(--secondary-foreground); }
    .ds-badge-outline { border-color: var(--border-color); color: hsl(var(--foreground)); }
    .ds-badge-muted { background: hsl(var(--accent)); color: hsl(var(--muted-foreground)); }
    .ds-check { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    .ds-check input { accent-color: var(--primary); width: 15px; height: 15px; }
    .ds-switch-wrap { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
    .ds-switch-input { display: none; }
    .ds-switch { width: 34px; height: 19px; border-radius: 9999px; background: hsl(var(--accent)); position: relative; transition: background .15s; }
    .ds-switch::after { content: ""; position: absolute; top: 2px; inset-inline-start: 2px; width: 15px; height: 15px; border-radius: 9999px; background: #fff; transition: transform .15s; }
    .ds-switch-input:checked + .ds-switch { background: var(--primary); }
    .ds-switch-input:checked + .ds-switch::after { transform: translateX(15px); }
    [dir="rtl"] .ds-switch-input:checked + .ds-switch::after { transform: translateX(-15px); }
    .ds-range { width: 100%; accent-color: var(--primary); }
    .ds-table-wrap { border: var(--table-border-width) solid var(--border-color); border-radius: var(--radius-card); background: ${fillTables === false ? "transparent" : cardBgCss}; overflow: hidden; }
    .ds-table-toolbar { padding: 10px 12px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .ds-table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: start; }
    .ds-table th, .ds-table td { padding: var(--row-py) 12px; border-bottom: var(--table-border-width) solid var(--border-color); }
    .ds-table thead { background: ${fillTables === false ? "transparent" : "hsl(var(--muted))"}; font-size: 11px; color: hsl(var(--muted-foreground)); }
    .ds-table tbody tr:last-child td { border-bottom: none; }
    .ds-alert { padding: 12px 14px; border-radius: var(--radius); border: var(--border-width) solid var(--border-color); background: ${cardBgCss}; font-size: 13px; }
    .ds-alert p { margin: 2px 0 0; color: hsl(var(--muted-foreground)); font-size: 12px; }
    .ds-alert-destructive { border-color: rgba(220,38,38,.45); }
    .ds-tablist { display: inline-flex; padding: 3px; border-radius: var(--radius); background: hsl(var(--muted)); gap: 2px; margin-bottom: 10px; }
    .ds-tab { border: none; background: transparent; color: hsl(var(--muted-foreground)); padding: 5px 12px; font-size: 12px; font-weight: 500; border-radius: calc(var(--radius) - 2px); cursor: pointer; }
    .ds-tab.is-active { background: hsl(var(--card)); color: hsl(var(--foreground)); box-shadow: var(--shadow-control); }
    .ds-tabpanel { display: none; font-size: 13px; color: hsl(var(--muted-foreground)); }
    .ds-tabpanel.is-active { display: block; }
    .ds-accordion { border: var(--border-width) solid var(--border-color); border-radius: var(--radius); background: ${cardBgCss}; }
    .ds-accordion summary { padding: 10px 14px; font-size: 13px; font-weight: 500; cursor: pointer; }
    .ds-accordion-body { padding: 0 14px 12px; font-size: 12px; color: hsl(var(--muted-foreground)); }
    .ds-dialog { border: var(--panel-border-width) solid var(--border-color); border-radius: var(--radius-card); background: hsl(var(--card)); color: hsl(var(--foreground)); box-shadow: var(--shadow-modal); max-width: 400px; width: 92%; padding: 20px; }
    .ds-dialog::backdrop { background: rgba(0,0,0,0.45); }
    .ds-drawer-bottom { margin-top: auto; margin-bottom: 0; max-width: 520px; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
    .ds-sheet-end { margin-inline-start: auto; margin-inline-end: 0; height: 100vh; max-height: 100vh; border-radius: 0; }
    .ds-dialog-head { display: flex; justify-content: space-between; align-items: center; }
    .ds-breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 13px; color: hsl(var(--muted-foreground)); }
    .ds-breadcrumb a { color: inherit; text-decoration: none; }
    .ds-avatar { width: 34px; height: 34px; border-radius: 9999px; background: hsl(var(--accent)); display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; }
    .ds-avatar-primary { background: var(--primary); color: var(--primary-foreground); }
    .ds-avatar-secondary { background: var(--secondary); color: var(--secondary-foreground); }
    .ds-progress { height: 8px; border-radius: 9999px; background: hsl(var(--accent)); overflow: hidden; }
    .ds-progress-bar { height: 100%; background: var(--primary); }
    .ds-code { margin: 0; padding: 14px; border-radius: var(--radius); background: hsl(var(--muted)); border: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 12px; overflow-x: auto; }
    .ds-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: var(--border-width) solid var(--border-color); border-radius: var(--radius); background: ${cardBgCss}; }
    .ds-bubble { padding: 10px 14px; border-radius: var(--radius-card); background: hsl(var(--muted)); font-size: 13px; }
    .ds-bubble-user { background: var(--primary); color: var(--primary-foreground); align-self: flex-end; }
    .ds-aspect { aspect-ratio: 16 / 9; border-radius: var(--radius); border: 1px dashed var(--border-color); background: hsl(var(--muted)); display: flex; align-items: center; justify-content: center; }
    .ds-kbd { padding: 2px 6px; border-radius: 4px; border: 1px solid var(--border-color); background: hsl(var(--muted)); font-family: var(--font-mono); font-size: 11px; }
    .ds-menu-item { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 7px 10px; border: none; background: transparent; color: hsl(var(--foreground)); font-size: 12px; border-radius: calc(var(--radius) - 2px); cursor: pointer; text-align: start; text-decoration: none; }
    .ds-menu-item:hover { background: hsl(var(--accent)); }
    /* Scrollbar styles matching studio token */
    * { scrollbar-width: thin; scrollbar-color: hsl(var(--foreground) / 0.18) transparent; }
    ::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: hsl(var(--foreground) / 0.18); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: hsl(var(--foreground) / 0.36); }
    html[data-scrollbar-style="thin"] * { scrollbar-color: hsl(var(--foreground) / 0.22) transparent; }
    html[data-scrollbar-style="thin"] ::-webkit-scrollbar-thumb { background: hsl(var(--foreground) / 0.22); }
    html[data-scrollbar-style="classic"] * { scrollbar-width: auto; scrollbar-color: hsl(var(--foreground) / 0.35) hsl(var(--muted)); }
    html[data-scrollbar-style="classic"] ::-webkit-scrollbar-track { background: hsl(var(--muted)); }
    html[data-scrollbar-style="classic"] ::-webkit-scrollbar-thumb { background: hsl(var(--foreground) / 0.3); border-radius: min(var(--radius), 9999px); border: 2px solid hsl(var(--muted)); }
    /* Text-case rules matching studio token */
    html[data-text-case="labels-upper"] label,
    html[data-text-case="labels-upper"] .ds-badge,
    html[data-text-case="labels-upper"] .ds-nav-label,
    html[data-text-case="labels-upper"] th { text-transform: uppercase; letter-spacing: 0.05em; }
    html[data-text-case="ui-upper"] .ds-heading,
    html[data-text-case="ui-upper"] .ds-btn,
    html[data-text-case="ui-upper"] .ds-badge,
    html[data-text-case="ui-upper"] .ds-nav-label,
    html[data-text-case="ui-upper"] label,
    html[data-text-case="ui-upper"] .ds-tab,
    html[data-text-case="ui-upper"] [role="tab"],
    html[data-text-case="ui-upper"] th { text-transform: uppercase; letter-spacing: 0.04em; }
    html[data-text-case="lowercase"] .ds-heading,
    html[data-text-case="lowercase"] .ds-btn,
    html[data-text-case="lowercase"] .ds-badge,
    html[data-text-case="lowercase"] .ds-nav-label,
    html[data-text-case="lowercase"] label,
    html[data-text-case="lowercase"] .ds-tab,
    html[data-text-case="lowercase"] [role="tab"],
    html[data-text-case="lowercase"] th { text-transform: lowercase; }
    /* Expressive color usage rules */
    html[data-color-usage="expressive"] .ds-card,
    html[data-color-usage="expressive"] .ds-doc-card {
      background-image: linear-gradient(180deg, var(--expressive-card-tint) 0%, transparent 100%);
      border-color: var(--expressive-border);
    }
    html[data-color-usage="expressive"] .ds-tab.is-active,
    html[data-color-usage="expressive"] [role="tab"][aria-selected="true"] {
      background: var(--expressive-tab-bg);
      color: var(--expressive-tab-fg);
    }
    html[data-color-usage="expressive"] .ds-badge {
      box-shadow: inset 0 0 0 1px var(--expressive-border);
    }
    .ds-dropdown-panel { position: absolute; top: 100%; inset-inline-start: 0; margin-top: 6px; padding: 6px; min-width: 160px; z-index: 20; }
    .ds-skel { background: hsl(var(--accent)); border-radius: var(--radius); animation: dsPulse 1.4s ease-in-out infinite; }
    .ds-spinner { width: 18px; height: 18px; border-radius: 9999px; border: 2px solid var(--border-color); border-top-color: var(--primary); animation: dsSpin .7s linear infinite; display: inline-block; }
    @keyframes dsPulse { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
    @keyframes dsSpin { to { transform: rotate(360deg); } }
    #ds-toast { position: fixed; bottom: 20px; inset-inline-end: 20px; background: hsl(var(--foreground)); color: hsl(var(--background)); padding: 8px 14px; border-radius: var(--radius); font-size: 12px; opacity: 0; pointer-events: none; transition: opacity .2s; z-index: 99; }
    #ds-toast.show { opacity: 1; }
    @media (max-width: 820px) {
      .ds-layout { grid-template-columns: 1fr; }
      .ds-nav { position: static; height: auto; border-inline-end: none; border-bottom: 1px solid var(--border-color); }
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
          ? `<input class="ds-input ds-input-sm" type="search" placeholder="Filter components..." aria-label="Filter components" oninput="dsFilterCards(this.value)" />`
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

  <script id="ds-css-source" type="text/plain">${safeCssForScript}</script>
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { dsToast(msg || 'Copied'); }).catch(function () { dsFallbackCopy(text, msg); });
      } else {
        dsFallbackCopy(text, msg);
      }
    }
    function dsFallbackCopy(text, msg) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); dsToast(msg || 'Copied'); } catch (e) {}
      document.body.removeChild(ta);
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
    function dsSelectMenubar(btn) {
      var bar = btn.closest('[data-ds-menubar]');
      bar.querySelectorAll('.ds-tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      dsToast('Menu: ' + btn.textContent.trim());
    }
    function dsSetPage(btn, page) {
      var root = btn.closest('[data-ds-pagination]');
      root.setAttribute('data-page', String(page));
      root.querySelectorAll('[data-page]').forEach(function (b) {
        var active = Number(b.getAttribute('data-page')) === page;
        b.classList.toggle('ds-btn-primary', active);
        b.classList.toggle('ds-btn-ghost', !active);
      });
    }
    function dsStepPage(btn, delta) {
      var root = btn.closest('[data-ds-pagination]');
      var cur = Number(root.getAttribute('data-page') || '1');
      var next = Math.max(1, Math.min(3, cur + delta));
      var target = root.querySelector('[data-page="' + next + '"]');
      if (target) dsSetPage(target, next);
    }
  </script>
</body>
</html>`;
}
