import { createDomainBuilders, cx, wrapSnippet } from "./tokens";

export type DataAiId =
  | "attachment"
  | "chart"
  | "code-block"
  | "marker"
  | "message"
  | "questionnaire"
  | "table"
  | "trace";

export const dataAiSnippets = createDomainBuilders<DataAiId>({
  attachment: (t) =>
    wrapSnippet(
      "ExampleAttachment",
      `<div className="${cx("w-full max-w-xs flex items-center justify-between", t.surface, t.cardRadius, t.itemPadding, t.gap)}">
      <div className="${cx("flex items-center min-w-0", t.gap)}">
        <div className="${cx("h-9 w-9 shrink-0 bg-muted text-foreground flex items-center justify-center text-xs font-mono font-semibold", t.controlRadius)}">
          PDF
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground truncate">Q4-Report.pdf</p>
          <p className="text-[11px] font-mono text-muted-foreground">248 KB</p>
        </div>
      </div>
      <button type="button" aria-label="Remove attachment" className="${cx("inline-flex items-center justify-center text-muted-foreground hover:bg-muted", t.iconButton, t.buttonRadius)}">
        ✕
      </button>
    </div>`
    ),

  chart: (t) =>
    wrapSnippet(
      "ExampleChart",
      `<figure aria-label="Weekly requests chart" className="${cx("w-full max-w-md space-y-4", t.surface, t.cardRadius, t.cardPadding)}">
      <figcaption className="flex items-center justify-between">
        <span className="${cx("text-sm font-semibold text-foreground", t.labelCase)}">
          Weekly requests
        </span>
        <span className="text-xs font-mono text-muted-foreground">+14.2%</span>
      </figcaption>
      <div className="grid grid-cols-7 items-end gap-2 h-28 pt-2">
        {[
          { day: "Mon", pct: 45 },
          { day: "Tue", pct: 62 },
          { day: "Wed", pct: 54 },
          { day: "Thu", pct: 80 },
          { day: "Fri", pct: 92 },
          { day: "Sat", pct: 68 },
          { day: "Sun", pct: 74 },
        ].map((bar) => (
          <div key={bar.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
            <div
              style={{ height: \`\${bar.pct}%\` }}
              className="${cx("w-full bg-primary/85 hover:bg-primary transition-colors", t.controlRadius)}"
            />
            <span className="text-[10px] font-mono text-muted-foreground">{bar.day}</span>
          </div>
        ))}
      </div>
    </figure>`
    ),

  "code-block": (t) =>
    wrapSnippet(
      "ExampleCodeBlock",
      `<div className="${cx("w-full max-w-md overflow-hidden", t.surface, t.cardRadius)}">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/40">
        <span className="text-xs font-mono text-muted-foreground">terminal</span>
        <button
          type="button"
          onClick={() => setCopied(true)}
          className="${t.ghostButton}"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
        <code>npm install tailwindcss lucide-react</code>
      </pre>
    </div>`,
      {
        useState: true,
        prelude: `const [copied, setCopied] = useState(false);`,
      }
    ),

  marker: (t) =>
    wrapSnippet(
      "ExampleMarker",
      `<div role="separator" aria-label="Today at 16:30" className="flex items-center gap-3 w-full max-w-md">
      <span className="h-px flex-1 bg-border" />
      <span className="${cx("px-2.5 py-0.5 rounded-full text-[11px] font-mono text-muted-foreground bg-muted border border-border", t.labelCase)}">
        Today · 16:30
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>`
    ),

  message: (t) =>
    wrapSnippet(
      "ExampleMessage",
      `<div className="w-full max-w-md space-y-3">
      <div className="flex justify-end">
        <div className="${cx("max-w-[80%] px-3.5 py-2.5 text-sm bg-primary text-primary-foreground", t.cardRadius)}">
          Summarize the latest deployment checks.
        </div>
      </div>
      <div className="${cx("flex items-start", t.gap)}">
        <div className="h-8 w-8 rounded-full bg-muted text-foreground flex items-center justify-center text-xs font-semibold shrink-0">
          AI
        </div>
        <div className="${cx("flex-1 space-y-2", t.surface, t.cardRadius, t.cardPadding)}">
          <p className="text-sm text-foreground leading-relaxed">
            All 42 unit tests and production bundle checks passed with zero warnings.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <button type="button" className="hover:text-foreground transition-colors">Copy</button>
            <button type="button" className="hover:text-foreground transition-colors">Retry</button>
          </div>
        </div>
      </div>
    </div>`
    ),

  questionnaire: (t) =>
    wrapSnippet(
      "ExampleQuestionnaire",
      `<div className="${cx("w-full max-w-md space-y-4", t.surface, t.cardRadius, t.cardPadding)}">
      <div className="space-y-1">
        <p className="${cx("text-xs font-medium text-primary", t.labelCase)}">Step 1 of 3</p>
        <h3 className="text-base font-semibold text-foreground">
          What are you building today?
        </h3>
      </div>
      <div className="space-y-2">
        {["SaaS dashboard", "Marketing site", "Internal tool"].map((choice) => {
          const active = selected === choice;
          return (
            <button
              key={choice}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(choice)}
              className={\`w-full text-left font-medium border transition-colors ${cx(t.itemPadding, t.controlRadius, t.focusRing)} \${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }\`}
            >
              {choice}
            </button>
          );
        })}
      </div>
      <div className="flex justify-end">
        <button type="button" className="${t.primaryButton}">Continue</button>
      </div>
    </div>`,
      {
        useState: true,
        prelude: `const [selected, setSelected] = useState("SaaS dashboard");`,
      }
    ),

  table: (t) =>
    wrapSnippet(
      "ExampleTable",
      `<div className="${cx("w-full overflow-x-auto", t.surface, t.cardRadius)}">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="${cx("border-b border-border text-left text-xs text-muted-foreground", t.labelCase)}">
            <th scope="col" className="${t.itemPadding}">Project</th>
            <th scope="col" className="${t.itemPadding}">Status</th>
            <th scope="col" className="${cx(t.itemPadding, "text-right")}">Latency</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          <tr>
            <td className="${cx(t.itemPadding, "font-medium text-foreground")}">API Gateway</td>
            <td className="${t.itemPadding}">
              <span className="${cx("inline-flex px-2 py-0.5 rounded-full text-xs font-medium", t.tonalSurface)}">
                Healthy
              </span>
            </td>
            <td className="${cx(t.itemPadding, "text-right font-mono text-muted-foreground")}">18 ms</td>
          </tr>
          <tr>
            <td className="${cx(t.itemPadding, "font-medium text-foreground")}">Edge Worker</td>
            <td className="${t.itemPadding}">
              <span className="${cx("inline-flex px-2 py-0.5 rounded-full text-xs font-medium", t.tonalSurface)}">
                Healthy
              </span>
            </td>
            <td className="${cx(t.itemPadding, "text-right font-mono text-muted-foreground")}">11 ms</td>
          </tr>
        </tbody>
      </table>
    </div>`
    ),

  trace: (t) =>
    wrapSnippet(
      "ExampleTrace",
      `<ol aria-label="Execution trace" className="${cx("w-full max-w-md divide-y divide-border overflow-hidden", t.surface, t.cardRadius)}">
      {[
        { step: "Fetch workspace config", duration: "42 ms", status: "Done" },
        { step: "Resolve theme tokens", duration: "14 ms", status: "Done" },
        { step: "Validate output schema", duration: "9 ms", status: "Done" },
      ].map((item) => (
        <li key={item.step} className="${cx("flex items-center justify-between", t.itemPadding, t.gap)}">
          <div className="flex items-center gap-2.5 min-w-0">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary shrink-0" />
            <span className="text-sm text-foreground truncate">{item.step}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-muted-foreground">
            <span>{item.duration}</span>
            <span className="${cx("px-2 py-0.5 rounded-full text-[11px]", t.tonalSurface)}">{item.status}</span>
          </div>
        </li>
      ))}
    </ol>`
    ),
});
