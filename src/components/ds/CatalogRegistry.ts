export type AtomicLevel = "Atom" | "Molecule" | "Organism";

export interface CatalogItem {
  id: string;
  name: string;
  atomic: AtomicLevel;
  shortDesc: string;
  whenToUse: string[];
  isNew?: boolean;
}

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "accordion",
    name: "Accordion",
    atomic: "Molecule",
    shortDesc: "Expandable sections to hide details until needed, like FAQs or settings.",
    whenToUse: [
      "FAQ sections where users only open the questions they care about.",
      "Settings panels with advanced options tucked away by default.",
      "Product specs, shipping details, or multi-step checklists.",
    ],
  },
  {
    id: "alert",
    name: "Alert",
    atomic: "Molecule",
    shortDesc: "Inline banner to highlight important notices, tips, or warnings.",
    whenToUse: [
      "Showing a billing warning, trial expiration, or maintenance notice at the top of a page.",
      "Highlighting a form-level validation summary or permission requirement.",
      "Calling out a helpful tip inside onboarding or setup steps.",
    ],
  },
  {
    id: "alert-dialog",
    name: "Alert Dialog",
    atomic: "Organism",
    shortDesc: "Confirmation popup before risky actions like deleting data.",
    whenToUse: [
      "Confirming destructive actions like deleting an account, project, or workspace.",
      "Warning users before discarding unsaved form changes.",
      "Requiring explicit consent before billing or irreversible state changes.",
    ],
  },
  {
    id: "aspect-ratio",
    name: "Aspect Ratio",
    atomic: "Atom",
    shortDesc: "Keeps images and videos locked to a clean shape like 16:9 or square.",
    whenToUse: [
      "Video embeds, hero thumbnails, and portfolio cards that must stay 16:9.",
      "Square 1:1 product photos or gallery grids that shouldn't stretch.",
      "Preventing layout shift while media is loading.",
    ],
  },
  {
    id: "attachment",
    name: "Attachment",
    atomic: "Molecule",
    shortDesc: "File card for showing uploaded PDFs, images, or downloads.",
    whenToUse: [
      "Displaying files attached to an AI chat prompt, email, or support ticket.",
      "Listing downloadable invoices, contracts, or exported reports.",
      "Showing upload previews with file size and a remove button.",
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    atomic: "Atom",
    shortDesc: "User or AI profile photo with automatic initials fallback.",
    whenToUse: [
      "Account menus, comment threads, and chat messages.",
      "Overlapping team member stacks on project cards.",
      "Showing an AI assistant or workspace icon when no photo exists.",
    ],
  },
  {
    id: "badge",
    name: "Badge",
    atomic: "Atom",
    shortDesc: "Small status pill for tags, counts, plans, or live labels.",
    whenToUse: [
      "Status indicators like Active, Pending, Beta, or Failed in tables and cards.",
      "Plan tags like Pro, New, or v2.4 next to headings.",
      "Unread notification counts or compact category labels.",
    ],
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    atomic: "Molecule",
    shortDesc: "Click-back trail showing where you are inside nested pages.",
    whenToUse: [
      "Dashboards, docs, and admin panels with 3+ levels of pages.",
      "E-commerce categories so shoppers can jump back up a level.",
      "File browsers and project settings with nested sub-views.",
    ],
  },
  {
    id: "bubble",
    name: "Bubble",
    atomic: "Molecule",
    shortDesc: "Chat message container for user and AI replies.",
    whenToUse: [
      "AI chatbots, customer support widgets, and team messaging.",
      "Separating user prompts from assistant responses visually.",
      "Inline feedback or quick-reply previews inside cards.",
    ],
  },
  {
    id: "button",
    name: "Button",
    atomic: "Atom",
    shortDesc: "Clickable action triggers from main CTAs to subtle links.",
    whenToUse: [
      "Primary CTAs like Save, Continue, or Upgrade (1 main CTA per section).",
      "Secondary/outline/ghost actions like Cancel, Filter, or Edit.",
      "Compact icon-only buttons in toolbars, cards, and table rows.",
    ],
  },
  {
    id: "calendar",
    name: "Calendar",
    atomic: "Organism",
    shortDesc: "Monthly date grid for bookings, filters, and schedules.",
    whenToUse: [
      "Booking appointments, hotel stays, or event dates.",
      "Filtering analytics or order history by a date or range.",
      "Embedding an always-visible schedule picker in a dashboard.",
    ],
  },
  {
    id: "card",
    name: "Card",
    atomic: "Molecule",
    shortDesc: "Flexible container to group metrics, pricing, profiles, or content.",
    whenToUse: [
      "KPI stat blocks, pricing tiers, and feature highlights.",
      "Grouping a related form section or settings block.",
      "Dashboard widgets, blog previews, and project summaries.",
    ],
  },
  {
    id: "chart",
    name: "Chart",
    atomic: "Organism",
    shortDesc: "Line, bar, and area graphs styled with your brand colors.",
    whenToUse: [
      "Revenue, traffic, or usage trends over time.",
      "Comparing categories side-by-side in analytics dashboards.",
      "Mini sparklines inside KPI cards.",
    ],
  },
  {
    id: "checkbox",
    name: "Checkbox",
    atomic: "Atom",
    shortDesc: "Tick box for picking multiple options or accepting terms.",
    whenToUse: [
      "Selecting multiple items in a list, filter sidebar, or data table.",
      "Accepting terms and conditions in signup or checkout forms.",
      "Task lists and multi-option preferences saved on submit.",
    ],
  },
  {
    id: "code-block",
    name: "Code Block",
    atomic: "Molecule",
    shortDesc: "Formatted code box with a one-click copy button.",
    whenToUse: [
      "Sharing install commands, API snippets, or CSS tokens in docs.",
      "Displaying AI-generated code replies inside chat interfaces.",
      "Showing webhook payloads, JSON configs, or CLI examples.",
    ],
    isNew: true,
  },
  {
    id: "collapsible",
    name: "Collapsible",
    atomic: "Molecule",
    shortDesc: "Single toggle block to show or hide extra details on demand.",
    whenToUse: [
      "Hiding secondary items in a list behind a 'Show more' button.",
      "Expandable sidebar groups or advanced form options.",
      "Inspecting raw logs or metadata without cluttering the screen.",
    ],
  },
  {
    id: "combobox",
    name: "Combobox",
    atomic: "Molecule",
    shortDesc: "Searchable dropdown for picking from long lists or tags.",
    whenToUse: [
      "Selecting a country, timezone, framework, or assignee from 20+ items.",
      "Multi-select tag or label pickers with instant search.",
      "Any dropdown where scrolling manually would feel slow.",
    ],
  },
  {
    id: "command",
    name: "Command",
    atomic: "Organism",
    shortDesc: "Keyboard-first ⌘K search menu to jump anywhere or run actions.",
    whenToUse: [
      "Global ⌘K quick-switcher in SaaS apps, docs, and dashboards.",
      "Power-user action palettes to trigger commands without using the mouse.",
      "Fast searchable navigation across pages, users, or records.",
    ],
  },
  {
    id: "context-menu",
    name: "Context Menu",
    atomic: "Molecule",
    shortDesc: "Right-click menu with quick actions and shortcuts.",
    whenToUse: [
      "Canvas editors, file managers, or tables where right-click actions feel natural.",
      "Power shortcuts like Copy, Duplicate, Rename, or Delete on items.",
      "Desktop-like web apps that need extra actions without cluttering cards.",
    ],
  },
  {
    id: "date-picker",
    name: "Date Picker",
    atomic: "Molecule",
    shortDesc: "Clean input that opens a calendar to pick a date.",
    whenToUse: [
      "Due dates, birthdates, or invoice dates inside forms.",
      "Scheduling posts, reminders, or report start/end dates.",
      "When you want a compact field instead of an always-open calendar.",
    ],
  },
  {
    id: "dialog",
    name: "Dialog",
    atomic: "Organism",
    shortDesc: "Focused modal window for forms, previews, or quick edits.",
    whenToUse: [
      "Inviting team members, creating a project, or editing a record in place.",
      "Sharing links, API keys, or export previews without leaving the page.",
      "Short focused tasks that need the user's full attention.",
    ],
  },
  {
    id: "drawer",
    name: "Drawer",
    atomic: "Organism",
    shortDesc: "Slide-up panel from the bottom, ideal for mobile actions or filters.",
    whenToUse: [
      "Mobile action sheets, filters, or menus triggered with a thumb.",
      "Quick previews or checkout summaries on smaller viewports.",
      "Swipe-dismissable overlays instead of centered desktop modals.",
    ],
  },
  {
    id: "dropdown-menu",
    name: "Dropdown Menu",
    atomic: "Molecule",
    shortDesc: "Button menu for account actions, filters, or row options.",
    whenToUse: [
      "Three-dot ('...') action menus on cards and table rows.",
      "User profile menus with Settings, Billing, and Log out.",
      "Quick toggleable view options or sorting menus.",
    ],
  },
  {
    id: "empty",
    name: "Empty",
    atomic: "Molecule",
    shortDesc: "Friendly placeholder when a list, inbox, or search has no items yet.",
    whenToUse: [
      "First-time onboarding screens before the user creates their first item.",
      "Zero-results states when a search or filter matches nothing.",
      "Empty folders, carts, or notification trays with a clear next CTA.",
    ],
  },
  {
    id: "hover-card",
    name: "Hover Card",
    atomic: "Molecule",
    shortDesc: "Quick preview popup when hovering over a user, link, or item.",
    whenToUse: [
      "Previewing a user's bio and stats when hovering over their @handle.",
      "Showing link, commit, or product details without navigating away.",
      "Rich contextual previews where a plain text Tooltip isn't enough.",
    ],
  },
  {
    id: "input",
    name: "Input",
    atomic: "Atom",
    shortDesc: "Single-line text, color, URL group, and OTP code fields.",
    whenToUse: [
      "Emails, passwords, search bars, and short form answers.",
      "Prefix/suffix groups like https:// URLs, prices ($ USD), or ⌘K search.",
      "6-digit OTP verification codes and hex color pickers.",
    ],
  },
  {
    id: "item",
    name: "Item",
    atomic: "Molecule",
    shortDesc: "Reusable list row with an icon or avatar, title, and action.",
    whenToUse: [
      "Settings rows, team member lists, and notification items.",
      "Search results or sidebar cards with a thumbnail/icon + description.",
      "Clickable list links with a trailing chevron or action button.",
    ],
  },
  {
    id: "kbd",
    name: "Kbd",
    atomic: "Atom",
    shortDesc: "Keyboard shortcut badge like ⌘K or Esc inside menus and buttons.",
    whenToUse: [
      "Hinting shortcuts like ⌘K inside search bars or command triggers.",
      "Showing hotkeys next to menu items, buttons, and tooltips.",
      "Documenting keyboard navigation in help modals.",
    ],
  },
  {
    id: "label",
    name: "Label",
    atomic: "Atom",
    shortDesc: "Clear field title paired with inputs, links, or checkboxes.",
    whenToUse: [
      "Every form input, select, or textarea so users know what to enter.",
      "Pairing a field title with an inline link like 'Forgot password?'.",
      "Accessible clickable text next to checkboxes, radios, and switches.",
    ],
  },
  {
    id: "marker",
    name: "Marker",
    atomic: "Atom",
    shortDesc: "Inline timestamp, checkpoint, or status note inside a thread.",
    whenToUse: [
      "Date dividers ('Today · 16:30' or 'New messages') in chat feeds.",
      "Compact inline status notes like 'Explored 4 files' in AI agents.",
      "Bordered milestone/checkpoint rows inside activity timelines.",
    ],
  },
  {
    id: "menubar",
    name: "Menubar",
    atomic: "Organism",
    shortDesc: "Desktop-style top menu bar like File, Edit, and View.",
    whenToUse: [
      "Productivity tools, editors, or design apps with File/Edit/View menus.",
      "Grouping nested commands, checkboxes, and profiles in one bar.",
      "Web apps that feel like native desktop software.",
    ],
  },
  {
    id: "message",
    name: "Message",
    atomic: "Organism",
    shortDesc: "Full chat turn with avatar, name, timestamp, and bubble.",
    whenToUse: [
      "AI chat interfaces, copilot sidebars, and customer support threads.",
      "Comment feeds showing who spoke, when, and their message.",
      "Pairing text replies with attachments or code blocks.",
    ],
  },
  {
    id: "message-scroller",
    name: "Message Scroller",
    atomic: "Organism",
    shortDesc: "Auto-scrolling chat area with a jump-to-bottom button.",
    whenToUse: [
      "Long AI or team conversations that stream new messages at the bottom.",
      "Showing a floating 'Jump to latest' button when the user scrolls up.",
      "Keeping chat height bounded inside a sidebar or modal.",
    ],
  },
  {
    id: "native-select",
    name: "Native Select",
    atomic: "Atom",
    shortDesc: "Lightweight OS-native dropdown for simple mobile-friendly forms.",
    whenToUse: [
      "Simple forms where speed and native mobile pickers matter most.",
      "Short option lists like Country, Currency, or Month.",
      "When you don't need custom icons or search inside the dropdown.",
    ],
  },
  {
    id: "navigation-menu",
    name: "Navigation Menu",
    atomic: "Organism",
    shortDesc: "Top navbar links that open rich multi-column dropdowns.",
    whenToUse: [
      "Marketing site headers with Products, Solutions, and Docs mega-menus.",
      "Top-level app navigation where links need short descriptions.",
      "Replacing crowded navbars with organized expandable panels.",
    ],
  },
  {
    id: "pagination",
    name: "Pagination",
    atomic: "Molecule",
    shortDesc: "Page numbers and Next/Prev controls for long lists or tables.",
    whenToUse: [
      "Tables, search results, and product catalogs split into pages.",
      "When users need to jump directly to a page number or track total pages.",
      "Keeping heavy datasets fast without infinite scroll.",
    ],
  },
  {
    id: "popover",
    name: "Popover",
    atomic: "Molecule",
    shortDesc: "Floating panel anchored to a button for quick filters or settings.",
    whenToUse: [
      "Filter controls, dimension editors, or quick forms tied to a button.",
      "Color pickers or date pickers that open right below the trigger.",
      "Interactive controls that don't need a full-screen dark modal.",
    ],
  },
  {
    id: "progress",
    name: "Progress",
    atomic: "Atom",
    shortDesc: "Progress bar showing upload, setup, or task completion.",
    whenToUse: [
      "File uploads, onboarding completion, or multi-step setup wizards.",
      "Usage quotas like storage used, API credits, or monthly limits.",
      "Giving clear feedback on operations with a known percentage.",
    ],
  },
  {
    id: "questionnaire",
    name: "Questionnaire",
    atomic: "Organism",
    shortDesc: "Guided step-by-step prompt to collect user or AI preferences.",
    whenToUse: [
      "AI clarification prompts asking the user to pick a direction.",
      "Onboarding flows that tailor the workspace to the user's role.",
      "Short interactive surveys with clear single-click options.",
    ],
  },
  {
    id: "radio-group",
    name: "Radio Group",
    atomic: "Atom",
    shortDesc: "Single-choice options where only one item can be picked.",
    whenToUse: [
      "Picking one plan, shipping speed, or notification frequency.",
      "When there are 2–5 options and seeing all choices at once helps.",
      "Card-style option selectors (like Kubernetes vs Virtual Machine).",
    ],
  },
  {
    id: "resizable",
    name: "Resizable",
    atomic: "Organism",
    shortDesc: "Split-screen panels users can drag to resize.",
    whenToUse: [
      "Code editors, AI playgrounds, and email clients with side-by-side panes.",
      "Master-detail layouts where users want more room for preview or sidebar.",
      "Dashboards with adjustable inspector panels.",
    ],
  },
  {
    id: "scroll-area",
    name: "Scroll Area",
    atomic: "Atom",
    shortDesc: "Scrollable box with slim, themed scrollbars.",
    whenToUse: [
      "Long tag lists, sidebars, or activity feeds inside fixed-height cards.",
      "Keeping scrollbars clean and consistent across macOS and Windows.",
      "Horizontal carousels or code previews that shouldn't look clunky.",
    ],
  },
  {
    id: "select",
    name: "Select",
    atomic: "Molecule",
    shortDesc: "Styled custom dropdown for picking one option from a list.",
    whenToUse: [
      "Forms and toolbars that need a dropdown matching your exact radii and theme.",
      "Choosing a status, role, theme mode, or category.",
      "When you want custom styling instead of the browser's default menu.",
    ],
  },
  {
    id: "separator",
    name: "Separator",
    atomic: "Atom",
    shortDesc: "Subtle line to divide sections, toolbars, or menu groups.",
    whenToUse: [
      "Separating logical groups inside menus, sidebars, or forms.",
      "Vertical dividers between inline stats or toolbar button groups.",
      "Creating breathing room without wrapping everything in heavy boxes.",
    ],
  },
  {
    id: "sheet",
    name: "Sheet",
    atomic: "Organism",
    shortDesc: "Side slide-over panel for details, carts, or mobile navigation.",
    whenToUse: [
      "Shopping carts, notification drawers, or record detail inspectors.",
      "Mobile hamburger navigation menus sliding in from the side.",
      "Editing settings while still keeping the main page visible behind.",
    ],
  },
  {
    id: "sidebar",
    name: "Sidebar",
    atomic: "Organism",
    shortDesc: "Persistent left navigation rail for dashboards and docs.",
    whenToUse: [
      "SaaS apps, admin panels, and documentation sites with 5+ sections.",
      "Collapsible workspace navigation with grouped links and user footer.",
      "Keeping primary navigation steady while main content changes.",
    ],
  },
  {
    id: "skeleton",
    name: "Skeleton",
    atomic: "Atom",
    shortDesc: "Animated loading placeholder while real data is fetching.",
    whenToUse: [
      "Showing the shape of cards, avatars, and table rows before data loads.",
      "Reducing perceived wait time instead of showing a blank screen.",
      "Preventing layout jumps when async content arrives.",
    ],
  },
  {
    id: "slider",
    name: "Slider",
    atomic: "Atom",
    shortDesc: "Drag bar to pick a number, price range, volume, or opacity.",
    whenToUse: [
      "Adjusting brightness, volume, zoom, blur, or border radius live.",
      "Filtering products by min/max price range.",
      "Any continuous value where dragging feels better than typing.",
    ],
  },
  {
    id: "spinner",
    name: "Spinner",
    atomic: "Atom",
    shortDesc: "Spinning loader for buttons, inline saves, or loading states.",
    whenToUse: [
      "Inside a button while submitting a form or generating AI output.",
      "Inline 'Saving...' or 'Syncing...' indicators.",
      "Short waits where the exact percentage isn't known.",
    ],
  },
  {
    id: "switch",
    name: "Switch",
    atomic: "Atom",
    shortDesc: "Instant on/off toggle for settings and preferences.",
    whenToUse: [
      "Settings that take effect immediately without clicking Save.",
      "Enabling/disabling dark mode, notifications, or feature flags.",
      "Clear binary states like Active / Inactive.",
    ],
  },
  {
    id: "table",
    name: "Table",
    atomic: "Organism",
    shortDesc: "Data table with search, sorting, row selection, and pagination.",
    whenToUse: [
      "Orders, users, invoices, or logs that users compare row by row.",
      "Bulk actions like selecting multiple rows to export or delete.",
      "Tabular numbers (prices, dates, IDs) aligned cleanly in columns.",
    ],
  },
  {
    id: "tabs",
    name: "Tabs",
    atomic: "Molecule",
    shortDesc: "Horizontal switcher to flip between views without leaving the page.",
    whenToUse: [
      "Switching between Overview, Analytics, and Settings on one page.",
      "Code/Preview toggles or Desktop/Mobile view switchers.",
      "Organizing 2–5 related views under a shared header.",
    ],
  },
  {
    id: "textarea",
    name: "Textarea",
    atomic: "Atom",
    shortDesc: "Multi-line text box for bios, prompts, notes, or comments.",
    whenToUse: [
      "AI prompt boxes, user bios, feedback forms, and support messages.",
      "Long-form descriptions where a single-line Input would clip text.",
      "Pairing with a character counter or submit button.",
    ],
  },
  {
    id: "toast",
    name: "Toast",
    atomic: "Molecule",
    shortDesc: "Brief popup notification confirming saves, copies, or errors.",
    whenToUse: [
      "Confirming 'Copied to clipboard' or 'Settings saved' without blocking the UI.",
      "Quick undoable notifications after deleting or archiving an item.",
      "Non-critical background alerts that auto-dismiss in a few seconds.",
    ],
  },
  {
    id: "toggle",
    name: "Toggle",
    atomic: "Atom",
    shortDesc: "Pressable on/off button for toolbar states like Bold or Pin.",
    whenToUse: [
      "Rich-text editor toolbars (Bold, Italic, Underline, Code).",
      "Favorite, Bookmark, or Pin buttons that stay visibly pressed.",
      "Compact toolbar switches where a Switch feels too wide.",
    ],
  },
  {
    id: "toggle-group",
    name: "Toggle Group",
    atomic: "Molecule",
    shortDesc: "Segmented button group to pick view modes or alignments.",
    whenToUse: [
      "Grid vs List view switchers, or text alignment (Left / Center / Right).",
      "Timeframe filters like 7d / 30d / 90d.",
      "Compact mutually-exclusive options in a toolbar.",
    ],
  },
  {
    id: "tooltip",
    name: "Tooltip",
    atomic: "Atom",
    shortDesc: "Small hint label that appears when hovering over an icon or button.",
    whenToUse: [
      "Explaining icon-only buttons like Copy, Filter, or Settings.",
      "Showing keyboard shortcuts or exact full values on hover.",
      "Brief 1-line hints without cluttering the layout.",
    ],
  },
  {
    id: "trace",
    name: "Trace",
    atomic: "Organism",
    shortDesc: "Step-by-step tree showing AI tool calls, status, and timing.",
    whenToUse: [
      "AI agent UIs showing reasoning steps, tool runs, and latency.",
      "Debugging pipelines or multi-step background workflows.",
      "Giving users transparency into what an AI assistant just did.",
    ],
    isNew: true,
  },
  {
    id: "typography",
    name: "Typography",
    atomic: "Atom",
    shortDesc: "Ready-to-use text styles for headings, paragraphs, and quotes.",
    whenToUse: [
      "Editorial pages, blog posts, changelogs, and documentation.",
      "Ensuring consistent H1–H4 hierarchy, line-height, and tracking.",
      "Styling blockquotes, inline code, and lead paragraphs.",
    ],
  },
];

export const ALL_66_COMPONENTS = ALL_CATALOG_ITEMS.map((c) => ({
  id: c.id,
  name: c.name,
  group: c.atomic,
  isNew: c.isNew,
}));
