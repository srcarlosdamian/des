export type AtomicLevel = "Atom" | "Molecule" | "Organism";

export interface CatalogItem {
  id: string;
  name: string;
  atomic: AtomicLevel;
  shortDesc: string;
  isNew?: boolean;
}

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  { id: "accordion", name: "Accordion", atomic: "Molecule", shortDesc: "Vertically stacked collapsible disclosure sections." },
  { id: "alert", name: "Alert", atomic: "Molecule", shortDesc: "Inline callout for status or feedback messages." },
  { id: "alert-dialog", name: "Alert Dialog", atomic: "Organism", shortDesc: "Confirmation modal for destructive or critical actions." },
  { id: "aspect-ratio", name: "Aspect Ratio", atomic: "Atom", shortDesc: "Displays content within a fixed geometric ratio." },
  { id: "attachment", name: "Attachment", atomic: "Molecule", shortDesc: "Compact card for uploaded files and media payloads." },
  { id: "avatar", name: "Avatar", atomic: "Atom", shortDesc: "User or agent image element with initials fallback." },
  { id: "badge", name: "Badge", atomic: "Atom", shortDesc: "Compact semantic status labels and editorial pills." },
  { id: "breadcrumb", name: "Breadcrumb", atomic: "Molecule", shortDesc: "Hierarchical path trail to the current location." },
  { id: "bubble", name: "Bubble", atomic: "Molecule", shortDesc: "Stylized chat surface for conversational turns." },
  { id: "button", name: "Button", atomic: "Atom", shortDesc: "Interactive action triggers across multiple emphasis hierarchies." },
  { id: "calendar", name: "Calendar", atomic: "Organism", shortDesc: "Interactive monthly date grid with tabular numbers." },
  { id: "card", name: "Card", atomic: "Molecule", shortDesc: "Modular surface container for KPIs, notes, and projects." },
  { id: "chart", name: "Chart", atomic: "Organism", shortDesc: "Data visualizations bound to active theme tokens." },
  { id: "checkbox", name: "Checkbox", atomic: "Atom", shortDesc: "Boolean control for multiple-choice selection." },
  { id: "code-block", name: "Code Block", atomic: "Molecule", shortDesc: "Formatted code snippet with one-click copy.", isNew: true },
  { id: "collapsible", name: "Collapsible", atomic: "Molecule", shortDesc: "Interactive primitive that expands and collapses content." },
  { id: "combobox", name: "Combobox", atomic: "Molecule", shortDesc: "Autocomplete dropdown with instant search filtering." },
  { id: "command", name: "Command", atomic: "Organism", shortDesc: "Fast keyboard-first command palette and search menu." },
  { id: "context-menu", name: "Context Menu", atomic: "Molecule", shortDesc: "Floating action menu triggered on right-click." },
  { id: "date-picker", name: "Date Picker", atomic: "Molecule", shortDesc: "Formatted date input control." },
  { id: "dialog", name: "Dialog", atomic: "Organism", shortDesc: "Modal window overlaid on the primary canvas." },
  { id: "drawer", name: "Drawer", atomic: "Organism", shortDesc: "Bottom slide-up panel with grabber handle." },
  { id: "dropdown-menu", name: "Dropdown Menu", atomic: "Molecule", shortDesc: "Contextual menu of actions triggered by a button." },
  { id: "empty", name: "Empty", atomic: "Molecule", shortDesc: "Clean empty-state placeholder with primary action." },
  { id: "hover-card", name: "Hover Card", atomic: "Molecule", shortDesc: "Preview card revealed when hovering over a link." },
  { id: "input", name: "Input", atomic: "Atom", shortDesc: "Single-line inputs, color pickers, and grouped prefix/suffix controls." },
  { id: "input-otp", name: "Input OTP", atomic: "Molecule", shortDesc: "Segmented one-time passcode verification input." },
  { id: "item", name: "Item", atomic: "Molecule", shortDesc: "Structured list row with icon tile, title, and metadata." },
  { id: "kbd", name: "Kbd", atomic: "Atom", shortDesc: "Visual representation of keyboard shortcuts." },
  { id: "label", name: "Label", atomic: "Atom", shortDesc: "Accessible caption linked to a form control." },
  { id: "marker", name: "Marker", atomic: "Atom", shortDesc: "Inline timestamp or milestone divider in threads." },
  { id: "menubar", name: "Menubar", atomic: "Organism", shortDesc: "Desktop-style horizontal menu bar." },
  { id: "message", name: "Message", atomic: "Organism", shortDesc: "Complete chat turn row with avatar, header, and bubble." },
  { id: "message-scroller", name: "Message Scroller", atomic: "Organism", shortDesc: "Scrollable conversation viewport with jump-to-bottom." },
  { id: "native-select", name: "Native Select", atomic: "Atom", shortDesc: "Styled native HTML select dropdown." },
  { id: "navigation-menu", name: "Navigation Menu", atomic: "Organism", shortDesc: "Top-level navigation links with expandable panels." },
  { id: "pagination", name: "Pagination", atomic: "Molecule", shortDesc: "Page navigation controls for multi-page datasets." },
  { id: "popover", name: "Popover", atomic: "Molecule", shortDesc: "Non-modal floating inspector anchored to a trigger." },
  { id: "progress", name: "Progress", atomic: "Atom", shortDesc: "Linear completion bar for tasks and uploads." },
  { id: "questionnaire", name: "Questionnaire", atomic: "Organism", shortDesc: "Guided clarification prompt for AI and onboarding flows." },
  { id: "radio-group", name: "Radio Group", atomic: "Atom", shortDesc: "Mutually exclusive single-choice options." },
  { id: "resizable", name: "Resizable", atomic: "Organism", shortDesc: "Split panels with adjustable drag handle." },
  { id: "scroll-area", name: "Scroll Area", atomic: "Atom", shortDesc: "Scrollable container with 5px minimalist scrollbars." },
  { id: "select", name: "Select", atomic: "Molecule", shortDesc: "Custom dropdown list of selectable options." },
  { id: "separator", name: "Separator", atomic: "Atom", shortDesc: "1px hairline divider separating content groups." },
  { id: "sheet", name: "Sheet", atomic: "Organism", shortDesc: "Side slide-over panel anchored to the viewport edge." },
  { id: "sidebar", name: "Sidebar", atomic: "Organism", shortDesc: "Light-gray borderless navigation rail." },
  { id: "skeleton", name: "Skeleton", atomic: "Atom", shortDesc: "Pulsing layout placeholder during data loading." },
  { id: "slider", name: "Slider", atomic: "Atom", shortDesc: "Draggable range control for continuous values." },
  { id: "spinner", name: "Spinner", atomic: "Atom", shortDesc: "Animated vector loading indicator." },
  { id: "switch", name: "Switch", atomic: "Atom", shortDesc: "Two-state toggle switch for immediate preferences." },
  { id: "table", name: "Table", atomic: "Organism", shortDesc: "Semantic tables and data grids with search, sort, selection, and pagination." },
  { id: "tabs", name: "Tabs", atomic: "Molecule", shortDesc: "Segmented view switcher over a shell surface." },
  { id: "textarea", name: "Textarea", atomic: "Atom", shortDesc: "Multi-line plain text input field." },
  { id: "toast", name: "Toast", atomic: "Molecule", shortDesc: "Brief non-blocking notification popups." },
  { id: "toggle", name: "Toggle", atomic: "Atom", shortDesc: "Two-state pressed/unpressed action button." },
  { id: "toggle-group", name: "Toggle Group", atomic: "Molecule", shortDesc: "Coordinated set of two-state toggle buttons." },
  { id: "tooltip", name: "Tooltip", atomic: "Atom", shortDesc: "Contextual micro-label revealed on hover or focus." },
  { id: "trace", name: "Trace", atomic: "Organism", shortDesc: "Execution tree for AI reasoning steps and tool latency.", isNew: true },
  { id: "typography", name: "Typography", atomic: "Atom", shortDesc: "Editorial prose styles for headings, quotes, and copy." },
];

export const ALL_66_COMPONENTS = ALL_CATALOG_ITEMS.map((c) => ({
  id: c.id,
  name: c.name,
  group: c.atomic,
  isNew: c.isNew,
}));
