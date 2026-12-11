# Modular — Architecture & Design Rules

> Source of truth for how **Modular** (`mod.carlosdamian.com`) is built.
> Read this before adding or changing any module.

## 1. Two separate design systems (never mix them)

| Area | Design system | Notes |
| --- | --- | --- |
| **Modular Home** (`/`) | Fixed Modular skin (Abstro-based) | Dark only. Bilingual (EN/ES/Auto). |
| **Standard tools** (`mod-2`, `mod-3`, …) | Fixed Modular skin (Abstro-based) | Dark only. English only unless requested. |
| **UID** (`mod-1`, `/ui`) | Its own dynamic design-system engine | Special case: it *is* a UI builder. |

- The UID engine (`DesignSystemProvider`) is mounted **only** on `/ui/*`.
- Every Modular surface calls `useModularSkin()`, which strips UID tokens /
  `data-*` attributes from `<html>` and pins the dark skin.
- Modular surfaces use **Lucide icons directly** (never `LiveIcon`, which follows UID settings).
- Never use the generic Tailwind `border` utility on Modular; always
  `border-[1px] border-solid border-[#26282B]` (UID's global CSS can zero out `border-width`).

## 2. Modular skin tokens (from Abstro `.dark`)

| Token | Hex |
| --- | --- |
| Background / top bar / modal | `#17191C` |
| Rail (darkest) | `#0E0F11` |
| Panel (tool sidebar) | `#1F2124` |
| Controls / chips active / borders | `#26282B` |
| Border hover | `#4F555E` |
| Text | `#E3E5E8` |
| Muted text | `#9EA4AD` |
| Subtle text | `#6E747D` |
| Primary button | bg `#F5F5F5`, text `#171717` |
| Workspace (behind artboard) | `#F2F3F5` with dot grid `#D5D8DD` |

- Fonts: **Google Sans** (display / logo / titles), **Inter** (UI body).
- Radius: `10px` for buttons, chips, inputs; `rounded-xl/2xl` for modals and cards.
- Max width on Home: `1400px`, padding `px-4 sm:px-6`.

## 3. Module registry

- All modules live in `src/data/mods.ts` (`MOD_TOOLS`).
- IDs are sequential: `mod-1`, `mod-2`, … Each has a unique `name` (never translated) and `slug` (route).
- Every module **must** have: `seoTitle`, `seoDescription`, `shortDesc`, `blogBody`, `categoryLabel`
  (bilingual `en`/`es`, used on the Home only), `tags`, and a public URL.
- Add every new route to `public/sitemap.xml`.
- Home filters only show categories that have at least one module.

## 4. Home (`/`) — `src/components/modular/ModularHub.tsx`

- Header: `Modular` wordmark (left) · language dropdown (globe) + `Visitar portafolio` (right, outline, no icon).
- Hero: full-width SEO title (Abstro scale) + description.
- Filter bar: `All assets` + populated categories (left) · compact search + sort dropdown (right), bottom border.
- Grid: square rounded image (no card bg), title, 2-line description.
- Modal (click a card): left = preview + SEO mini-blog (title/description separated by a line, then body);
  right = `Information` + share dropdown (copy link / X / LinkedIn) + close, then
  `Open tool` (new tab, full width) and `Copy link`. Split is a **line**, not a color change.
- Bilingual: EN / ES / Auto (default Auto) — Home only.

## 5. Standard tool layout (Abstro tool pattern) — `src/components/modular/ModToolShell.tsx`

Every tool except UID uses the shared shell:

- **Top bar** (`#17191C`, `h-11`): title pill + `Free` badge on the left; `Share` + white `Export` on the right.
- **Left icon rail** (`#0E0F11`): `M` logo button (back to Home) at the top, then section tabs
  (icon + short label). Clicking a tab opens/collapses the **side panel** (`#1F2124`).
- **Side panel**: section header (eyebrow + title + collapse button), then grouped controls.
  The first tab is always **Presets** (presets are the main entry point; `Shuffle All` + `Reset`).
- **Workspace**: neutral light-gray background with a dot grid; the artboard (the tool's canvas)
  is centered with a soft shadow.
- **Bottom floating bar**: play/pause, zoom out, zoom %, zoom in, fit.
- **Export** is a **modal** (`Export Graphic`): format segmented control, resolution card,
  options (e.g. include background), filename, primary download button.
- Keep tools neutral (no CTA yet). Dark only. English UI.

## 6. Modules

| ID | Name | Route | Notes |
| --- | --- | --- | --- |
| `mod-1` | UID | `/ui` | Design-system builder (special, own engine). |
| `mod-2` | Helix Type | `/helix` | 3D kinetic typography ribbon (Three.js). |
