import { createDomainBuilders, cx, wrapSnippet } from "./tokens";

export type OverlayMenuId =
  | "alert-dialog"
  | "command"
  | "context-menu"
  | "dialog"
  | "drawer"
  | "dropdown-menu"
  | "hover-card"
  | "menubar"
  | "navigation-menu"
  | "popover"
  | "sheet"
  | "toast"
  | "tooltip";

export const overlayMenuSnippets = createDomainBuilders<OverlayMenuId>({
  "alert-dialog": (t) =>
    wrapSnippet(
      "ExampleAlertDialog",
      `<div role="alertdialog" aria-modal="true" aria-labelledby="alert-title" aria-describedby="alert-desc" className="${cx("w-full max-w-md space-y-4", t.popoverSurface, t.cardRadius, t.cardPadding)}">
      <div className="space-y-1.5">
        <h3 id="alert-title" className="${cx("text-base font-semibold text-foreground", t.labelCase)}">
          Delete workspace?
        </h3>
        <p id="alert-desc" className="text-sm text-muted-foreground">
          This permanently removes all projects, API keys, and collaborator access.
        </p>
      </div>
      <div className="${cx("flex justify-end", t.gap)}">
        <button type="button" className="${t.outlineButton}">
          Cancel
        </button>
        <button type="button" className="${t.destructiveButton}">
          Delete workspace
        </button>
      </div>
    </div>`
    ),

  command: (t) =>
    wrapSnippet(
      "ExampleCommand",
      `<div role="dialog" aria-label="Command palette" className="${cx("w-full max-w-md overflow-hidden", t.popoverSurface, t.cardRadius)}">
      <div className="border-b border-border px-3 py-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a command or search..."
          aria-label="Search commands"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>
      <ul role="listbox" className="p-1.5 space-y-0.5">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              className="${cx("w-full flex items-center justify-between text-foreground hover:bg-muted transition-colors", t.itemPadding, t.controlRadius, t.focusRing)}"
            >
              <span>{item.label}</span>
              <kbd className="text-[11px] font-mono text-muted-foreground">{item.shortcut}</kbd>
            </button>
          </li>
        ))}
      </ul>
    </div>`,
      {
        useState: true,
        prelude: `const [query, setQuery] = useState("");
  const allItems = [
    { label: "New project", shortcut: "⌘N" },
    { label: "Invite members", shortcut: "⌘I" },
    { label: "Workspace settings", shortcut: "⌘," },
  ];
  const items = allItems.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()));`,
      }
    ),

  "context-menu": (t) =>
    wrapSnippet(
      "ExampleContextMenu",
      `<div className="w-full max-w-xs space-y-2">
      <div
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        className="${cx("border border-dashed border-border text-center text-xs text-muted-foreground select-none", t.mutedSurface, t.cardRadius, t.cardPadding)}"
      >
        Right-click anywhere in this area
      </div>
      {open && (
        <div role="menu" className="${cx("w-48 p-1 space-y-0.5", t.popoverSurface, t.controlRadius)}">
          {["Duplicate", "Rename", "Share link"].map((action) => (
            <button
              key={action}
              type="button"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="${cx("w-full text-left text-foreground hover:bg-muted transition-colors", t.itemPadding, t.controlRadius)}"
            >
              {action}
            </button>
          ))}
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="${cx("w-full text-left text-destructive hover:bg-destructive/10 transition-colors", t.itemPadding, t.controlRadius)}"
          >
            Delete
          </button>
        </div>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [open, setOpen] = useState(true);`,
      }
    ),

  dialog: (t) =>
    wrapSnippet(
      "ExampleDialog",
      `<div className="space-y-3">
      <button type="button" onClick={() => setOpen(true)} className="${t.primaryButton}">
        Invite collaborator
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="${cx("w-full max-w-md space-y-4", t.popoverSurface, t.cardRadius, t.cardPadding)}">
          <div className="space-y-1">
            <h3 id="dialog-title" className="${cx("text-base font-semibold text-foreground", t.labelCase)}">
              Invite to workspace
            </h3>
            <p className="text-sm text-muted-foreground">
              Send an email invitation with editor permissions.
            </p>
          </div>
          <input type="email" placeholder="teammate@company.com" className="${t.input}" />
          <div className="${cx("flex justify-end", t.gap)}">
            <button type="button" onClick={() => setOpen(false)} className="${t.outlineButton}">
              Cancel
            </button>
            <button type="button" onClick={() => setOpen(false)} className="${t.primaryButton}">
              Send invite
            </button>
          </div>
        </div>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [open, setOpen] = useState(true);`,
      }
    ),

  drawer: (t) =>
    wrapSnippet(
      "ExampleDrawer",
      `<div role="dialog" aria-modal="true" aria-label="Filter results" className="${cx("w-full max-w-md space-y-4 border-t border-border", t.popoverSurface, t.cardRadius, t.cardPadding)}">
      <div className="mx-auto h-1.5 w-12 rounded-full bg-muted" />
      <div className="space-y-1">
        <h3 className="${cx("text-base font-semibold text-foreground", t.labelCase)}">
          Filter results
        </h3>
        <p className="text-sm text-muted-foreground">
          Narrow items by status or last updated date.
        </p>
      </div>
      <div className="${cx("flex items-center justify-end", t.gap)}">
        <button type="button" className="${t.outlineButton}">Reset</button>
        <button type="button" className="${t.primaryButton}">Apply filters</button>
      </div>
    </div>`
    ),

  "dropdown-menu": (t) =>
    wrapSnippet(
      "ExampleDropdownMenu",
      `<div className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="${t.outlineButton}"
      >
        Actions ▾
      </button>
      {open && (
        <div role="menu" className="${cx("mt-2 w-48 p-1 space-y-0.5", t.popoverSurface, t.controlRadius)}">
          {["Profile settings", "Billing", "Keyboard shortcuts"].map((item) => (
            <button
              key={item}
              type="button"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="${cx("w-full text-left text-foreground hover:bg-muted transition-colors", t.itemPadding, t.controlRadius)}"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [open, setOpen] = useState(true);`,
      }
    ),

  "hover-card": (t) =>
    wrapSnippet(
      "ExampleHoverCard",
      `<div className="space-y-2 max-w-xs">
      <a href="#profile" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        @maya.chen
      </a>
      <div role="region" aria-label="User preview" className="${cx("space-y-2", t.popoverSurface, t.cardRadius, t.cardPadding)}">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
            MC
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Maya Chen</p>
            <p className="text-xs text-muted-foreground">Staff Product Designer</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Maintaining design tokens, accessibility guidelines, and component specs.
        </p>
      </div>
    </div>`
    ),

  menubar: (t) =>
    wrapSnippet(
      "ExampleMenubar",
      `<div role="menubar" aria-label="Application menu" className="${cx("inline-flex items-center p-1 gap-1", t.surface, t.controlRadius)}">
      {["File", "Edit", "View", "Help"].map((item) => (
        <button
          key={item}
          type="button"
          role="menuitem"
          className="${cx("text-foreground hover:bg-muted transition-colors font-medium", t.itemPadding, t.buttonRadius, t.uiCase, t.focusRing)}"
        >
          {item}
        </button>
      ))}
    </div>`
    ),

  "navigation-menu": (t) =>
    wrapSnippet(
      "ExampleNavigationMenu",
      `<nav aria-label="Primary navigation" className="${cx("flex flex-wrap items-center p-1.5", t.surface, t.controlRadius, t.gap)}">
      {[
        { label: "Overview", active: true },
        { label: "Components", active: false },
        { label: "Changelog", active: false },
        { label: "Documentation", active: false },
      ].map((link) => (
        <a
          key={link.label}
          href={\`#\${link.label.toLowerCase()}\`}
          aria-current={link.active ? "page" : undefined}
          className={\`font-medium transition-colors ${cx(t.itemPadding, t.buttonRadius, t.uiCase, t.focusRing)} \${
            link.active
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }\`}
        >
          {link.label}
        </a>
      ))}
    </nav>`
    ),

  popover: (t) =>
    wrapSnippet(
      "ExamplePopover",
      `<div className="relative inline-block space-y-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="${t.outlineButton}"
      >
        Dimensions
      </button>
      {open && (
        <div role="dialog" aria-label="Dimensions settings" className="${cx("w-64 space-y-3", t.popoverSurface, t.cardRadius, t.cardPadding)}">
          <div className="space-y-0.5">
            <h4 className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">Canvas size</h4>
            <p className="text-xs text-muted-foreground">Set width and height in pixels.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" defaultValue={1440} aria-label="Width" className="${t.input}" />
            <input type="number" defaultValue={900} aria-label="Height" className="${t.input}" />
          </div>
        </div>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [open, setOpen] = useState(true);`,
      }
    ),

  sheet: (t) =>
    wrapSnippet(
      "ExampleSheet",
      `<aside role="dialog" aria-modal="true" aria-labelledby="sheet-title" className="${cx("w-full max-w-sm space-y-5 border-l border-border", t.popoverSurface, t.cardRadius, t.cardPadding)}">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 id="sheet-title" className="${cx("text-base font-semibold text-foreground", t.labelCase)}">
            Edit profile
          </h3>
          <p className="text-xs text-muted-foreground">
            Update your public display name and role.
          </p>
        </div>
        <button type="button" aria-label="Close panel" className="${cx("inline-flex items-center justify-center text-muted-foreground hover:bg-muted", t.iconButton, t.buttonRadius)}">
          ✕
        </button>
      </div>
      <div className="space-y-3">
        <input type="text" defaultValue="Alex Rivera" aria-label="Display name" className="${t.input}" />
        <input type="text" defaultValue="Design Engineer" aria-label="Role" className="${t.input}" />
      </div>
      <div className="${cx("flex justify-end", t.gap)}">
        <button type="button" className="${t.primaryButton}">Save profile</button>
      </div>
    </aside>`
    ),

  toast: (t) =>
    wrapSnippet(
      "ExampleToast",
      `<div role="status" aria-live="polite" className="${cx("w-full max-w-sm flex items-center justify-between", t.popoverSurface, t.cardRadius, t.cardPadding, t.gap)}">
      <div className="space-y-0.5">
        <p className="${cx("text-sm font-medium text-foreground", t.labelCase)}">
          Changes published
        </p>
        <p className="text-xs text-muted-foreground">
          Your latest release is live for all team members.
        </p>
      </div>
      <button type="button" className="${t.outlineButton}">
        Undo
      </button>
    </div>`
    ),

  tooltip: (t) =>
    wrapSnippet(
      "ExampleTooltip",
      `<div className="inline-flex flex-col items-center gap-2">
      <span
        id="copy-tooltip"
        role="tooltip"
        className="${cx("px-2.5 py-1 text-xs font-medium bg-foreground text-background", t.controlRadius, t.floatingShadow)}"
      >
        Copy shareable link
      </span>
      <button type="button" aria-describedby="copy-tooltip" className="${t.outlineButton}">
        Copy link
      </button>
    </div>`
    ),
});
