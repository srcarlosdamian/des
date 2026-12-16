import { createDomainBuilders, cx, wrapSnippet } from "./tokens";

export type FormControlId =
  | "button"
  | "calendar"
  | "checkbox"
  | "combobox"
  | "date-picker"
  | "input"
  | "label"
  | "native-select"
  | "radio-group"
  | "select"
  | "slider"
  | "switch"
  | "textarea"
  | "toggle"
  | "toggle-group";

export const formControlSnippets = createDomainBuilders<FormControlId>({
  button: (t) =>
    wrapSnippet(
      "ExampleButton",
      `<div className="${cx("flex flex-wrap items-center", t.gap)}">
      <button type="button" className="${t.primaryButton}">
        Save changes
      </button>
      <button type="button" className="${t.outlineButton}">
        Cancel
      </button>
      <button type="button" className="${t.ghostButton}">
        Learn more
      </button>
      <button type="button" className="${t.destructiveButton}">
        Delete
      </button>
    </div>`
    ),

  calendar: (t) =>
    wrapSnippet(
      "ExampleCalendar",
      `<div role="grid" aria-label="October 2026" className="${cx("w-full max-w-xs", t.surface, t.cardRadius, t.cardPadding, "space-y-3")}">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" className="${cx("inline-flex items-center justify-center", t.iconButton, t.buttonRadius, "border border-border hover:bg-muted", t.focusRing)}">
          &lt;
        </button>
        <span className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">October 2026</span>
        <button type="button" aria-label="Next month" className="${cx("inline-flex items-center justify-center", t.iconButton, t.buttonRadius, "border border-border hover:bg-muted", t.focusRing)}">
          &gt;
        </button>
      </div>
      <div className="${cx("grid grid-cols-7 text-center text-xs text-muted-foreground", t.labelCase)}">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day} className="py-1 font-medium">{day}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: 14 }, (_, i) => i + 1).map((day) => {
          const isSelected = day === selected;
          return (
            <button
              key={day}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelected(day)}
              className={\`h-8 w-8 mx-auto ${t.buttonRadius} transition-colors ${t.focusRing} \${
                isSelected
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-foreground hover:bg-muted"
              }\`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>`,
      {
        useState: true,
        prelude: `const [selected, setSelected] = useState(8);`,
      }
    ),

  checkbox: (t) =>
    wrapSnippet(
      "ExampleCheckbox",
      `<label className="${cx("inline-flex items-start cursor-pointer select-none", t.gap)}">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        className="${cx("mt-0.5 h-4 w-4 accent-primary border border-input bg-background", t.controlRadius, t.focusRing)}"
      />
      <span className="space-y-0.5">
        <span className="${cx("block text-sm font-medium text-foreground", t.labelCase)}">
          Product updates
        </span>
        <span className="block text-xs text-muted-foreground">
          Receive release notes and weekly changelog summaries.
        </span>
      </span>
    </label>`,
      {
        useState: true,
        prelude: `const [checked, setChecked] = useState(true);`,
      }
    ),

  combobox: (t) =>
    wrapSnippet(
      "ExampleCombobox",
      `<div className="relative w-full max-w-xs space-y-1.5">
      <label htmlFor="framework-search" className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Framework
      </label>
      <input
        id="framework-search"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls="framework-listbox"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        placeholder="Search frameworks..."
        className="${t.input}"
      />
      {open && (
        <ul
          id="framework-listbox"
          role="listbox"
          className="${cx("w-full p-1 space-y-0.5", t.popoverSurface, t.controlRadius)}"
        >
          {filtered.map((item) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={selected === item}
                onClick={() => {
                  setSelected(item);
                  setQuery(item);
                  setOpen(false);
                }}
                className={\`w-full text-left ${cx(t.itemPadding, t.controlRadius, "transition-colors")} \${
                  selected === item
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-muted"
                }\`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const options = ["Next.js", "Vite", "Remix", "Astro"];
  const [query, setQuery] = useState("Vite");
  const [selected, setSelected] = useState("Vite");
  const [open, setOpen] = useState(false);
  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));`,
      }
    ),

  "date-picker": (t) =>
    wrapSnippet(
      "ExampleDatePicker",
      `<div className="w-full max-w-xs space-y-1.5">
      <label htmlFor="due-date" className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Target launch date
      </label>
      <input
        id="due-date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="${t.input}"
      />
    </div>`,
      {
        useState: true,
        prelude: `const [date, setDate] = useState("2026-10-24");`,
      }
    ),

  input: (t) =>
    wrapSnippet(
      "ExampleInput",
      `<div className="w-full max-w-xs space-y-1.5">
      <label htmlFor="work-email" className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Work email
      </label>
      <input
        id="work-email"
        type="email"
        placeholder="alex@company.com"
        className="${t.input}"
      />
    </div>`
    ),

  label: (t) =>
    wrapSnippet(
      "ExampleLabel",
      `<div className="w-full max-w-xs space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="account-password" className="${cx("text-xs font-medium text-foreground", t.labelCase)}">
          Password
        </label>
        <a href="#reset" className="text-xs text-primary hover:underline">
          Forgot password?
        </a>
      </div>
      <input
        id="account-password"
        type="password"
        placeholder="Enter your password"
        className="${t.input}"
      />
    </div>`
    ),

  "native-select": (t) =>
    wrapSnippet(
      "ExampleNativeSelect",
      `<div className="w-full max-w-xs space-y-1.5">
      <label htmlFor="billing-currency" className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Currency
      </label>
      <select
        id="billing-currency"
        defaultValue="USD"
        className="${t.input}"
      >
        <option value="USD">USD — US Dollar</option>
        <option value="EUR">EUR — Euro</option>
        <option value="GBP">GBP — British Pound</option>
        <option value="JPY">JPY — Japanese Yen</option>
      </select>
    </div>`
    ),

  "radio-group": (t) =>
    wrapSnippet(
      "ExampleRadioGroup",
      `<fieldset className="w-full max-w-sm space-y-2">
      <legend className="${cx("text-xs font-medium text-foreground mb-1.5", t.labelCase)}">
        Deployment region
      </legend>
      {[
        { id: "us-east", title: "US East", desc: "Virginia · 12 ms latency" },
        { id: "eu-west", title: "EU West", desc: "Frankfurt · 24 ms latency" },
      ].map((option) => {
        const active = region === option.id;
        return (
          <label
            key={option.id}
            className={\`flex items-start ${cx(t.gap, t.itemPadding, t.controlRadius, "border cursor-pointer transition-colors")} \${
              active ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-muted/50"
            }\`}
          >
            <input
              type="radio"
              name="region"
              value={option.id}
              checked={active}
              onChange={() => setRegion(option.id)}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-foreground">{option.title}</span>
              <span className="block text-xs text-muted-foreground">{option.desc}</span>
            </span>
          </label>
        );
      })}
    </fieldset>`,
      {
        useState: true,
        prelude: `const [region, setRegion] = useState("us-east");`,
      }
    ),

  select: (t) =>
    wrapSnippet(
      "ExampleSelect",
      `<div className="relative w-full max-w-xs space-y-1.5">
      <span className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Member role
      </span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="${cx("w-full flex items-center justify-between", t.outlineButton)}"
      >
        <span>{role}</span>
        <span aria-hidden="true" className="text-muted-foreground">▾</span>
      </button>
      {open && (
        <ul role="listbox" className="${cx("w-full p-1 space-y-0.5", t.popoverSurface, t.controlRadius)}">
          {["Owner", "Editor", "Viewer"].map((item) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={role === item}
                onClick={() => {
                  setRole(item);
                  setOpen(false);
                }}
                className={\`w-full text-left ${cx(t.itemPadding, t.controlRadius, "transition-colors")} \${
                  role === item
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-muted"
                }\`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>`,
      {
        useState: true,
        prelude: `const [role, setRole] = useState("Editor");
  const [open, setOpen] = useState(false);`,
      }
    ),

  slider: (t) =>
    wrapSnippet(
      "ExampleSlider",
      `<div className="w-full max-w-xs space-y-2">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor="opacity-slider" className="${cx("font-medium text-foreground", t.labelCase)}">
          Volume
        </label>
        <span className="font-mono text-muted-foreground">{value}%</span>
      </div>
      <input
        id="opacity-slider"
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="${cx("w-full accent-primary cursor-pointer", t.focusRing)}"
      />
    </div>`,
      {
        useState: true,
        prelude: `const [value, setValue] = useState(65);`,
      }
    ),

  switch: (t) =>
    wrapSnippet(
      "ExampleSwitch",
      `<div className="${cx("flex items-center justify-between max-w-xs", t.gap)}">
      <span id="switch-label" className="${cx("text-sm font-medium text-foreground", t.labelCase)}">
        Auto-save drafts
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-labelledby="switch-label"
        onClick={() => setEnabled((v) => !v)}
        className={\`w-10 h-6 rounded-full p-0.5 transition-colors ${t.focusRing} \${
          enabled ? "bg-primary" : "bg-muted border border-border"
        }\`}
      >
        <span
          className={\`block h-5 w-5 rounded-full bg-background shadow-sm transition-transform \${
            enabled ? "translate-x-4" : "translate-x-0"
          }\`}
        />
      </button>
    </div>`,
      {
        useState: true,
        prelude: `const [enabled, setEnabled] = useState(true);`,
      }
    ),

  textarea: (t) =>
    wrapSnippet(
      "ExampleTextarea",
      `<div className="w-full max-w-md space-y-1.5">
      <label htmlFor="project-notes" className="${cx("block text-xs font-medium text-foreground", t.labelCase)}">
        Project summary
      </label>
      <textarea
        id="project-notes"
        rows={4}
        placeholder="Describe goals, key milestones, and target audience..."
        className="${cx(t.input, "h-auto py-2.5 resize-y")}"
      />
    </div>`
    ),

  toggle: (t) =>
    wrapSnippet(
      "ExampleToggle",
      `<button
      type="button"
      aria-pressed={pressed}
      onClick={() => setPressed((v) => !v)}
      className={\`inline-flex items-center justify-center font-medium transition-colors ${cx(t.control, t.buttonRadius, t.uiCase, t.focusRing)} \${
        pressed
          ? "bg-primary/10 text-primary border border-primary/25"
          : "bg-transparent text-foreground border border-border hover:bg-muted"
      }\`}
    >
      Pin to top
    </button>`,
      {
        useState: true,
        prelude: `const [pressed, setPressed] = useState(true);`,
      }
    ),

  "toggle-group": (t) =>
    wrapSnippet(
      "ExampleToggleGroup",
      `<div role="group" aria-label="Timeframe" className="${cx("inline-flex p-1 bg-muted border border-border", t.controlRadius, "gap-1")}">
      {["7d", "30d", "90d"].map((range) => {
        const active = timeframe === range;
        return (
          <button
            key={range}
            type="button"
            aria-pressed={active}
            onClick={() => setTimeframe(range)}
            className={\`px-3 py-1 text-xs font-medium transition-colors ${cx(t.buttonRadius, t.uiCase, t.focusRing)} \${
              active
                ? "${cx("bg-background text-foreground", t.shadow || "shadow-sm")}"
                : "text-muted-foreground hover:text-foreground"
            }\`}
          >
            {range}
          </button>
        );
      })}
    </div>`,
      {
        useState: true,
        prelude: `const [timeframe, setTimeframe] = useState("30d");`,
      }
    ),
});
