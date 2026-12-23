import { createDomainBuilders, cx, wrapSnippet } from "./tokens";

export type LayoutFeedbackId =
  | "accordion"
  | "alert"
  | "aspect-ratio"
  | "avatar"
  | "badge"
  | "breadcrumb"
  | "card"
  | "collapsible"
  | "empty"
  | "item"
  | "kbd"
  | "pagination"
  | "progress"
  | "resizable"
  | "scroll-area"
  | "separator"
  | "sidebar"
  | "skeleton"
  | "spinner"
  | "tabs"
  | "typography";

export const layoutFeedbackSnippets = createDomainBuilders<LayoutFeedbackId>({
  accordion: (t) =>
    wrapSnippet(
      "ExampleAccordion",
      `<div className="${cx("w-full max-w-md divide-y divide-border overflow-hidden", t.surface, t.cardRadius)}">
      <details open className="${t.cardPadding}">
        <summary className="${cx("cursor-pointer list-none font-medium text-sm text-foreground flex items-center justify-between", t.labelCase)}">
          <span>How are billing seats calculated?</span>
          <span aria-hidden="true" className="text-muted-foreground">+</span>
        </summary>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You are only billed for active editors. Viewers and external guests join free.
        </p>
      </details>
      <details className="${t.cardPadding}">
        <summary className="${cx("cursor-pointer list-none font-medium text-sm text-foreground flex items-center justify-between", t.labelCase)}">
          <span>Can I export tokens anytime?</span>
          <span aria-hidden="true" className="text-muted-foreground">+</span>
        </summary>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Export CSS variables, Tailwind config, or JSON tokens at any point without lock-in.
        </p>
      </details>
    </div>`
    ),

  alert: (t) =>
    wrapSnippet(
      "ExampleAlert",
      `<div role="alert" className="${cx("w-full max-w-md flex items-start", t.surface, t.cardRadius, t.cardPadding, t.gap)}">
      <span aria-hidden="true" className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
        i
      </span>
      <div className="space-y-1">
        <h4 className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">
          Scheduled maintenance
        </h4>
        <p className="text-sm text-muted-foreground">
          Deployments will pause for 10 minutes on Sunday at 02:00 UTC.
        </p>
      </div>
    </div>`
    ),

  "aspect-ratio": (t) =>
    wrapSnippet(
      "ExampleAspectRatio",
      `<div className="${cx("w-full max-w-md overflow-hidden", t.surface, t.cardRadius)}">
      <div className="aspect-video w-full bg-muted flex items-center justify-center">
        <span className="${cx("text-xs font-medium text-muted-foreground", t.labelCase)}">
          16:9 Media Preview
        </span>
      </div>
    </div>`
    ),

  avatar: (t) =>
    wrapSnippet(
      "ExampleAvatar",
      `<div className="${cx("flex items-center", t.gap)}">
      <div
        role="img"
        aria-label="Jordan Lee"
        className="${cx("h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold", t.shadow)}"
      >
        JL
      </div>
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground">Jordan Lee</p>
        <p className="text-xs text-muted-foreground">Product Lead</p>
      </div>
    </div>`
    ),

  badge: (t) =>
    wrapSnippet(
      "ExampleBadge",
      `<div className="${cx("flex flex-wrap items-center", t.gap)}">
      <span className="${cx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary text-primary-foreground", t.labelCase)}">
        Active
      </span>
      <span className="${cx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", t.tonalSurface, t.labelCase)}">
        Beta
      </span>
      <span className="${cx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border", t.labelCase)}">
        Draft
      </span>
    </div>`
    ),

  breadcrumb: (t) =>
    wrapSnippet(
      "ExampleBreadcrumb",
      `<nav aria-label="Breadcrumb">
      <ol className="${cx("flex items-center gap-1.5 text-xs text-muted-foreground", t.labelCase)}">
        <li>
          <a href="#workspace" className="hover:text-foreground transition-colors">Workspace</a>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <a href="#projects" className="hover:text-foreground transition-colors">Projects</a>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="font-medium text-foreground">
          Billing settings
        </li>
      </ol>
    </nav>`
    ),

  card: (t) =>
    wrapSnippet(
      "ExampleCard",
      `<article className="${cx("w-full max-w-sm space-y-4", t.surface, t.cardRadius, t.cardPadding)}">
      <div className="space-y-1">
        <h3 className="${cx("text-base font-semibold text-foreground", t.labelCase)}">
          Monthly active teams
        </h3>
        <p className="text-sm text-muted-foreground">
          Growth across all workspaces over the past 30 days.
        </p>
      </div>
      <div className="text-2xl font-semibold tracking-tight text-foreground">
        2,480
      </div>
      <div className="flex justify-end">
        <button type="button" className="${t.primaryButton}">
          View report
        </button>
      </div>
    </article>`
    ),

  collapsible: (t) =>
    wrapSnippet(
      "ExampleCollapsible",
      `<div className="${cx("w-full max-w-sm space-y-2", t.surface, t.cardRadius, t.cardPadding)}">
      <div className="flex items-center justify-between">
        <span className="${cx("text-sm font-medium text-foreground", t.labelCase)}">
          3 connected repositories
        </span>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="${t.ghostButton}"
        >
          {open ? "Hide" : "Show"}
        </button>
      </div>
      <div className="${cx("px-3 py-2 text-xs font-mono text-foreground bg-muted", t.controlRadius)}">
        acme/web-app
      </div>
      {open && (
        <div className="space-y-2">
          <div className="${cx("px-3 py-2 text-xs font-mono text-foreground bg-muted", t.controlRadius)}">
            acme/design-tokens
          </div>
          <div className="${cx("px-3 py-2 text-xs font-mono text-foreground bg-muted", t.controlRadius)}">
            acme/docs-site
          </div>
        </div>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [open, setOpen] = useState(false);`,
      }
    ),

  empty: (t) =>
    wrapSnippet(
      "ExampleEmpty",
      `<div className="${cx("w-full max-w-md text-center space-y-3 border border-dashed border-border", t.surface, t.cardRadius, t.cardPadding)}">
      <div className="mx-auto h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm font-semibold">
        +
      </div>
      <div className="space-y-1">
        <h3 className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">
          No projects yet
        </h3>
        <p className="text-xs text-muted-foreground">
          Create your first project to organize environments and deployments.
        </p>
      </div>
      <button type="button" className="${t.primaryButton}">
        Create project
      </button>
    </div>`
    ),

  item: (t) =>
    wrapSnippet(
      "ExampleItem",
      `<div className="${cx("w-full max-w-md flex items-center justify-between", t.surface, t.cardRadius, t.itemPadding, t.gap)}">
      <div className="${cx("flex items-center min-w-0", t.gap)}">
        <div className="${cx("h-9 w-9 shrink-0 bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold", t.controlRadius)}">
          API
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">Production webhook</p>
          <p className="text-xs text-muted-foreground truncate">Last delivered 2 minutes ago</p>
        </div>
      </div>
      <button type="button" className="${t.outlineButton}">
        Configure
      </button>
    </div>`
    ),

  kbd: (t) =>
    wrapSnippet(
      "ExampleKbd",
      `<div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span>Open command menu</span>
      <kbd className="${cx("px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground bg-muted border border-border", t.controlRadius)}">
        ⌘
      </kbd>
      <kbd className="${cx("px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground bg-muted border border-border", t.controlRadius)}">
        K
      </kbd>
    </div>`
    ),

  pagination: (t) =>
    wrapSnippet(
      "ExamplePagination",
      `<nav aria-label="Pagination" className="inline-flex items-center gap-1">
      <button type="button" className="${t.outlineButton}">
        Previous
      </button>
      {[1, 2, 3].map((page) => (
        <button
          key={page}
          type="button"
          aria-current={page === 2 ? "page" : undefined}
          className="${cx("inline-flex items-center justify-center font-medium transition-colors", t.iconButton, t.buttonRadius, t.focusRing)} " +
            (page === 2 ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")
        >
          {page}
        </button>
      ))}
      <button type="button" className="${t.outlineButton}">
        Next
      </button>
    </nav>`
    ).replace(
      `className="${cx("inline-flex items-center justify-center font-medium transition-colors", t.iconButton, t.buttonRadius, t.focusRing)} " +\n            (page === 2 ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")`,
      `className={\`${cx("inline-flex items-center justify-center font-medium transition-colors", t.iconButton, t.buttonRadius, t.focusRing)} \${page === 2 ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}\`}`
    ),

  progress: (t) =>
    wrapSnippet(
      "ExampleProgress",
      `<div className="w-full max-w-sm space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="${cx("font-medium text-foreground", t.labelCase)}">Storage usage</span>
        <span className="font-mono text-muted-foreground">68%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={68}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Storage usage"
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full w-[68%] rounded-full bg-primary transition-all" />
      </div>
    </div>`
    ),

  resizable: (t) =>
    wrapSnippet(
      "ExampleResizable",
      `<div className="${cx("w-full max-w-lg grid grid-cols-[1fr_auto_1.5fr] overflow-hidden", t.surface, t.cardRadius)}">
      <div className="${t.cardPadding}">
        <p className="${cx("text-xs font-medium text-muted-foreground", t.labelCase)}">Navigator</p>
        <p className="mt-1 text-sm text-foreground">12 files</p>
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        tabIndex={0}
        className="w-1.5 bg-border hover:bg-primary/40 cursor-col-resize transition-colors"
      />
      <div className="${t.cardPadding}">
        <p className="${cx("text-xs font-medium text-muted-foreground", t.labelCase)}">Inspector</p>
        <p className="mt-1 text-sm text-foreground">Select an item to edit properties.</p>
      </div>
    </div>`
    ),

  "scroll-area": (t) =>
    wrapSnippet(
      "ExampleScrollArea",
      `<div className="${cx("w-full max-w-xs overflow-hidden", t.surface, t.cardRadius)}">
      <div className="px-4 py-2.5 border-b border-border">
        <h4 className="${cx("text-xs font-semibold text-foreground", t.labelCase)}">
          Release versions
        </h4>
      </div>
      <div className="max-h-40 overflow-y-auto divide-y divide-border/60">
        {["v2.4.0", "v2.3.1", "v2.3.0", "v2.2.4", "v2.2.0", "v2.1.0"].map((tag) => (
          <div key={tag} className="${cx("font-mono text-xs text-foreground", t.itemPadding)}">
            {tag}
          </div>
        ))}
      </div>
    </div>`
    ),

  separator: (t) =>
    wrapSnippet(
      "ExampleSeparator",
      `<div className="w-full max-w-sm space-y-3">
      <div>
        <h4 className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">Workspace tokens</h4>
        <p className="text-xs text-muted-foreground">Shared typography, color, and spacing scale.</p>
      </div>
      <hr role="separator" className="border-t border-border" />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>Colors</span>
        <span aria-hidden="true" className="h-3.5 w-px bg-border" />
        <span>Typography</span>
        <span aria-hidden="true" className="h-3.5 w-px bg-border" />
        <span>Elevation</span>
      </div>
    </div>`
    ),

  sidebar: (t) =>
    wrapSnippet(
      "ExampleSidebar",
      `<aside aria-label="Workspace navigation" className="${cx("w-60 space-y-4", t.surface, t.cardRadius, t.cardPadding)}">
      <div className="${cx("text-xs font-semibold text-muted-foreground", t.labelCase)}">
        Workspace
      </div>
      <nav className="space-y-1">
        {[
          { label: "Dashboard", active: true },
          { label: "Analytics", active: false },
          { label: "Customers", active: false },
          { label: "Settings", active: false },
        ].map((item) => (
          <a
            key={item.label}
            href={\`#\${item.label.toLowerCase()}\`}
            aria-current={item.active ? "page" : undefined}
            className={\`block font-medium transition-colors ${cx(t.itemPadding, t.controlRadius)} \${
              item.active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }\`}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </aside>`
    ),

  skeleton: (t) =>
    wrapSnippet(
      "ExampleSkeleton",
      `<div role="status" aria-label="Loading content" className="${cx("w-full max-w-sm flex items-center", t.surface, t.cardRadius, t.cardPadding, t.gap)}">
      <div className="h-10 w-10 rounded-full bg-muted animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-2/3 rounded bg-muted animate-pulse" />
        <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
      </div>
    </div>`
    ),

  spinner: (t) =>
    wrapSnippet(
      "ExampleSpinner",
      `<div role="status" aria-live="polite" className="${cx("inline-flex items-center text-sm text-muted-foreground", t.gap)}">
      <span
        aria-hidden="true"
        className="h-4 w-4 rounded-full border-2 border-muted border-t-primary animate-spin"
      />
      <span>Syncing changes...</span>
    </div>`
    ),

  tabs: (t) =>
    wrapSnippet(
      "ExampleTabs",
      `<div className="w-full max-w-md space-y-3">
      <div role="tablist" aria-label="Project sections" className="${cx("inline-flex p-1 bg-muted border border-border gap-1", t.controlRadius)}">
        {["Overview", "Activity", "Settings"].map((tab) => {
          const selected = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab)}
              className={\`px-3 py-1.5 text-xs font-medium transition-colors ${cx(t.buttonRadius, t.uiCase, t.focusRing)} \${
                selected
                  ? "${cx("bg-background text-foreground", t.shadow || "shadow-sm")}"
                  : "text-muted-foreground hover:text-foreground"
              }\`}
            >
              {tab}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="${cx("text-sm text-muted-foreground", t.surface, t.cardRadius, t.cardPadding)}">
        Showing content for <span className="font-medium text-foreground">{activeTab}</span>.
      </div>
    </div>`,
      {
        useState: true,
        prelude: `const [activeTab, setActiveTab] = useState("Overview");`,
      }
    ),

  typography: (t) =>
    wrapSnippet(
      "ExampleTypography",
      `<article className="max-w-prose space-y-3">
      <h2 className="${cx("text-2xl font-semibold tracking-tight text-foreground", t.labelCase)}">
        Design with semantic tokens
      </h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Consistent hierarchy helps readers scan interfaces quickly across dashboards, documentation, and editorial content.
      </p>
      <blockquote className="border-l-2 border-primary pl-4 text-sm italic text-foreground">
        Good systems stay invisible until you need to scale them.
      </blockquote>
    </article>`
    ),
});
