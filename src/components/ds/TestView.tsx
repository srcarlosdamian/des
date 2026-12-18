import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDesignSystem } from "@/context/DesignSystemContext";
import { tr, trFormat } from "@/lib/i18n";
import { resolveAccessiblePair, resolveModePrimary } from "@/lib/colorEngine";
import { resolveExportSurfaces } from "@/lib/exporters";
import { cn } from "@/lib/utils";
import { Badge, Card, Input, RangeSlider, Select } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type ViewportMode = "desktop" | "mobile";
type TestSection = "all" | "cards" | "website" | "branding" | "dashboard" | "components" | "dual";

const ORDERS_DATA = [
  { id: "#29788", date: "Today at 5:13 p.m.", status: "Shipped" as const, customer: "Lucas Johnson", total: "$226.16" },
  { id: "#29787", date: "Today at 11:46 a.m.", status: "Shipped" as const, customer: "Ava Martinez", total: "$105.92" },
  { id: "#29786", date: "Today at 6:19 a.m.", status: "Pending" as const, customer: "Liam Brown", total: "$199.14" },
  { id: "#29785", date: "Yesterday at 7:25 p.m.", status: "Pending" as const, customer: "Sofia Taylor", total: "$38.18" },
  { id: "#29784", date: "Dec 10 at 4:10 p.m.", status: "Shipped" as const, customer: "Ethan Anderson", total: "$160.83" },
];

const FAQ_ITEMS = [
  {
    q: "How does this system adapt to my vibe coding workflow?",
    a: "Every token you tune in the right inspector updates these live blocks immediately, and Export → Include lets you pick only the components your AI prompt needs.",
  },
  {
    q: "Can I use strong dark banners even in a light preset?",
    a: "Yes. Primary, dark ink, and soft tinted surfaces work together while preserving accessible foreground contrast automatically.",
  },
  {
    q: "Are all cards, inputs, tables, and buttons real components?",
    a: "Every control here uses our master Button, Badge, Card, Input, Select, LiveIcon, and Table CSS variables without hardcoded overrides.",
  },
  {
    q: "Does Mobile view test responsive stacking?",
    a: "Switch to Mobile at the top right to preview all grids, tables, banners, and forms inside a 390px device frame.",
  },
];

export const TestView: React.FC = () => {
  const { config, scales } = useDesignSystem();
  const lang = config.language;
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [section, setSection] = useState<TestSection>("all");

  const [orderQuery, setOrderQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [chatDraft, setChatDraft] = useState("");
  const [computeEnv, setComputeEnv] = useState<"k8s" | "vm">("k8s");
  const [gpuCount, setGpuCount] = useState(8);
  const [wallpaperTint, setWallpaperTint] = useState(true);
  const [cardMonth, setCardMonth] = useState("08");
  const [sameAddress, setSameAddress] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [alertVisible, setAlertVisible] = useState(true);
  const [wifiOn, setWifiOn] = useState(true);
  const [focusOn, setFocusOn] = useState(true);
  const [brightness, setBrightness] = useState(76);
  const [isPlaying, setIsPlaying] = useState(true);
  const [pipelineFilter, setPipelineFilter] = useState<"all" | "prod" | "canary" | "paused">("all");

  const isMobile = viewport === "mobile";
  const show = (key: Exclude<TestSection, "all">) =>
    section === "all" || section === key;

  const filteredOrders = ORDERS_DATA.filter(
    (o) =>
      !orderQuery.trim() ||
      o.id.toLowerCase().includes(orderQuery.toLowerCase()) ||
      o.customer.toLowerCase().includes(orderQuery.toLowerCase()) ||
      o.status.toLowerCase().includes(orderQuery.toLowerCase()) ||
      tr("es", o.status).toLowerCase().includes(orderQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-16">
      {/* Header + Section Tabs + Desktop/Mobile Switcher */}
      <header className="space-y-4 border-b border-border pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="ds-heading text-3xl font-bold tracking-tight text-foreground">
              {tr(lang, "Test")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {tr(
                lang,
                "Real-world website, branding, dashboard, and component stress-test powered by your active tokens."
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={tr(lang, "Viewport preview")}
            className="inline-flex items-center p-1 rounded-control bg-muted border border-border/60"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewport === "desktop"}
              data-inspect-badge="Viewport"
              data-inspect="Previews all sections at full desktop width so you can check multi-column grids and spacing."
              onClick={() => setViewport("desktop")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-item text-xs font-medium transition-all cursor-pointer",
                viewport === "desktop"
                  ? "bg-background text-foreground shadow-control"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Monitor size={13} strokeWidth={1.75} />
              <span>{tr(lang, "Desktop")}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewport === "mobile"}
              data-inspect-badge="Viewport"
              data-inspect="Locks the canvas to a 390px phone frame to verify responsive stacking, tables, and touch targets."
              onClick={() => setViewport("mobile")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-item text-xs font-medium transition-all cursor-pointer",
                viewport === "mobile"
                  ? "bg-background text-foreground shadow-control"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Smartphone size={13} strokeWidth={1.75} />
              <span>{tr(lang, "Mobile")}</span>
            </button>
          </div>
        </div>

        {/* Section Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                id: "all",
                label: "All",
                tip: "Shows every stress-test section together to audit overall visual cohesion.",
              },
              {
                id: "cards",
                label: "Cards",
                tip: "Tests editorial photo cards, tonal surfaces, charts, and metric sparklines with your tokens.",
              },
              {
                id: "website",
                label: "Website & FAQ",
                tip: "Tests hero banners, dark contrast blocks, inline alerts, and accordion FAQs.",
              },
              {
                id: "branding",
                label: "Branding & Logos",
                tip: "Tests your brand mark, Primary/Secondary fills, card gradient, apparel, and mobile UI in use.",
              },
              {
                id: "dashboard",
                label: "Dashboard & Table",
                tip: "Tests data tables, search filters, status badges, and dense operational controls.",
              },
              {
                id: "components",
                label: "Components",
                tip: "Tests interactive forms, sliders, dialogs, and controls working together on one screen.",
              },
              {
                id: "dual",
                label: "Dual L/D",
                tip: "Compares Light (:root) and Dark (.dark) side-by-side at once to catch contrast or border issues before exporting.",
              },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.id}
              size="xs"
              variant={section === tab.id ? "default" : "ghost"}
              data-inspect-badge="Test Section"
              data-inspect-title={tab.label}
              data-inspect={tab.tip}
              onClick={() => setSection(tab.id)}
            >
              {tr(lang, tab.label)}
            </Button>
          ))}
        </div>
      </header>

      {/* Preview Canvas */}
      <div
        className={cn(
          "transition-all duration-300 mx-auto",
          isMobile
            ? "max-w-[390px] rounded-[28px] border border-border bg-background shadow-elevated p-4"
            : "w-full"
        )}
      >
        <div className="space-y-10">
          {show("dual") && (() => {
            const surfaces = resolveExportSurfaces(config, scales);
            const lightFg = scales.neutral[10]?.hsl ?? "0 0% 11%";
            const lightMutedFg = scales.neutral[6]?.hsl ?? "0 0% 42%";
            const darkFg = scales.neutral[0]?.hsl ?? "0 0% 96%";
            const darkMutedFg = scales.neutral[3]?.hsl ?? "0 0% 66%";
            const basePrimaryHex =
              scales.primary.find((e) => e.step === config.primaryStepUsed)?.hex ??
              config.primaryHex;
            const modes = [
              { id: "light" as const, label: "Light Mode (:root)", s: surfaces.light, fg: lightFg, mutedFg: lightMutedFg },
              { id: "dark" as const, label: "Dark Mode (.dark)", s: surfaces.dark, fg: darkFg, mutedFg: darkMutedFg },
            ];
            return (
              <section className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="ds-heading text-lg text-foreground">
                    {tr(lang, "Dual Light + Dark Validation")}
                  </h2>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {tr(lang, "Both :root and .dark blocks are included in DESIGN.md & CSS export")}
                  </span>
                </div>
                <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2")}>
                  {modes.map(({ id, label, s, fg, mutedFg }) => {
                    const darkInkHex =
                      scales.neutral.find((e) => e.step === "950")?.hex ?? "#151617";
                    const basePair = resolveAccessiblePair(
                      basePrimaryHex,
                      darkInkHex,
                      config.primaryInkMode
                    );
                    const modePrimary = resolveModePrimary(
                      scales.primary,
                      basePair.bgHex,
                      basePair.fgHex,
                      s.bgHex,
                      id
                    );
                    const ratio = modePrimary.ratio;
                    const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Low";
                    const isLow = ratio < 4.5;
                    return (
                      <div
                        key={id}
                        className={cn(
                          id === "dark" && "dark",
                          "rounded-card p-5 space-y-4 border border-border/70 transition-colors"
                        )}
                        style={{
                          ["--background" as string]: s.bgHsl,
                          ["--foreground" as string]: fg,
                          ["--card" as string]: s.cardHsl,
                          ["--card-foreground" as string]: fg,
                          ["--primary" as string]: modePrimary.hsl,
                          ["--primary-foreground" as string]: modePrimary.fgHsl,
                          ["--muted" as string]: s.mutedHsl,
                          ["--muted-foreground" as string]: mutedFg,
                          ["--accent" as string]: s.accentHsl,
                          ["--accent-foreground" as string]: fg,
                          ["--secondary" as string]: s.mutedHsl,
                          ["--secondary-foreground" as string]: fg,
                          ["--primary-soft" as string]: s.mutedHsl,
                          ["--primary-soft-fg" as string]: fg,
                          ["--border" as string]: s.borderHsl,
                          ["--input" as string]: s.borderHsl,
                          ["--input-bg" as string]:
                            config.inputVariant === "filled-underline"
                              ? `hsl(${s.mutedHsl})`
                              : "transparent",
                          backgroundColor: `hsl(${s.bgHsl})`,
                          color: `hsl(${fg})`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold">
                            {tr(lang, label)}
                          </span>
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full font-mono text-[10px] font-medium",
                              isLow
                                ? "bg-amber-500/20 text-amber-500"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {grade === "Low" ? tr(lang, "Low") : grade} · {ratio}:1
                          </span>
                        </div>

                        <div
                          style={{
                            borderWidth: "var(--border-width)",
                            backgroundColor: `hsl(${s.cardHsl})`,
                            borderColor: `hsl(${s.borderHsl})`,
                          }}
                          className="rounded-card border-solid p-4 shadow-card space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="ds-heading text-base font-semibold">
                              {trFormat(lang, "{name} Preview", { name: config.systemName })}
                            </h3>
                            <Badge variant="soft">{tr(lang, "Active")}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {trFormat(
                              lang,
                              "Body ink, card contrast, input border, and primary CTA rendered with your {mode} tokens.",
                              { mode: tr(lang, id === "light" ? "light" : "dark") }
                            )}
                          </p>
                          <Input
                            readOnly
                            value="design@carlosdamian.com"
                            aria-label={`${id} sample input`}
                            style={{ borderColor: `hsl(${s.borderHsl})` }}
                          />
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Button size="sm">{tr(lang, "Primary CTA")}</Button>
                            <Button
                              size="sm"
                              variant="outline"
                              style={{ borderColor: `hsl(${s.borderHsl})` }}
                            >
                              {tr(lang, "Secondary")}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* 0. EDITORIAL & METRIC BENTO CARDS */}
          {show("cards") && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="ds-heading text-lg text-foreground">Cards</h2>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Editorial media · Metrics · Sparklines · Product
                </span>
              </div>

              <div
                className={cn(
                  "grid gap-4",
                  isMobile ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-4"
                )}
              >
                {/* 1. Photo + Tonal Card: Track your expenses */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card bg-primary/15 border-solid border-border p-3.5 shadow-card flex flex-col justify-between gap-4 min-h-[268px]"
                >
                  <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-muted">
                    <img
                      src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=640&q=80"
                      alt="Tracking expenses on mobile"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="relative z-10 ds-heading text-xl text-foreground leading-tight px-0.5 pb-1">
                    Track your expenses
                  </h3>
                </div>

                {/* 2. Segmented Bar Chart Card */}
                <Card className="p-4 flex flex-col justify-between gap-4 min-h-[268px]">
                  <div className="space-y-1">
                    <div className="text-[11px] font-medium text-muted-foreground">Expenses</div>
                    <div className="ds-heading text-xl text-foreground font-mono tabular-nums">
                      $12,543
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-2 items-end h-36 pt-2">
                    {[
                      { m: "Jan", segs: [42, 22, 18] },
                      { m: "Feb", segs: [36, 16, 20] },
                      { m: "Mar", segs: [18, 14, 12] },
                      { m: "Apr", segs: [44, 20, 14] },
                      { m: "May", segs: [48, 24, 18] },
                      { m: "Jun", segs: [28, 18, 12] },
                    ].map((col) => (
                      <div key={col.m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <div className="w-full max-w-[14px] flex flex-col-reverse gap-1">
                          {col.segs.map((h, i) => (
                            <span
                              key={i}
                              style={{ height: `${h}px` }}
                              className={cn(
                                "w-full rounded-full",
                                i === 0
                                  ? "bg-primary"
                                  : i === 1
                                    ? "bg-primary/75"
                                    : "bg-primary/45"
                              )}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {col.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 3. Photo + Rich Tonal Card: Gain control */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card bg-primary/25 border-solid border-border p-3.5 shadow-card flex flex-col justify-between gap-4 min-h-[268px]"
                >
                  <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-muted">
                    <img
                      src="https://images.unsplash.com/photo-1617802690992-15d93263d3a9?auto=format&fit=crop&w=640&q=80"
                      alt="Spatial computing headset"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="relative z-10 ds-heading text-xl text-foreground leading-tight px-0.5 pb-1">
                    Gain control
                  </h3>
                </div>

                {/* 4. Donut Chart Card */}
                <Card className="p-4 flex flex-col justify-between gap-3 min-h-[268px]">
                  <div className="text-[11px] font-medium text-muted-foreground">Expenses</div>
                  <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="12"
                        strokeDasharray="82 157"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="hsl(var(--primary) / 0.6)"
                        strokeWidth="12"
                        strokeDasharray="74 165"
                        strokeDashoffset="-88"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="hsl(var(--primary) / 0.3)"
                        strokeWidth="12"
                        strokeDasharray="62 177"
                        strokeDashoffset="-168"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute font-mono text-xs font-semibold text-foreground tabular-nums">
                      $ 14,919
                    </span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    {[
                      { label: "Groceries", val: "$ 4,973", cls: "bg-primary" },
                      { label: "Household", val: "$ 4,973", cls: "bg-primary/60" },
                      { label: "Travel", val: "$ 4,973", cls: "bg-primary/30" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className={cn("h-2 w-2 rounded-full", row.cls)} />
                          <span>{row.label}</span>
                        </span>
                        <span className="font-mono text-foreground tabular-nums">{row.val}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 5. Blog List Card with Thumbnails */}
                <Card className="p-4 flex flex-col justify-between gap-3 min-h-[268px]">
                  <div className="text-[11px] font-medium text-muted-foreground">Blog</div>
                  <div className="space-y-3">
                    {[
                      {
                        title: "Productivity Hacks for Life on the Road",
                        tag: "Work",
                        img: "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=200&q=80",
                      },
                      {
                        title: "The Ultimate Digital Nomad Toolkit",
                        tag: "Travel",
                        img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=200&q=80",
                      },
                      {
                        title: "Design in Cross-Functional Teams",
                        tag: "Design",
                        img: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80",
                      },
                    ].map((post) => (
                      <div key={post.title} className="flex items-start gap-2.5">
                        <img
                          src={post.img}
                          alt={post.title}
                          loading="lazy"
                          className="h-11 w-11 rounded-[calc(var(--radius-card)*0.55)] object-cover bg-muted shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="text-[11px] font-medium text-foreground leading-snug line-clamp-2">
                            {post.title}
                          </div>
                          <Badge variant="soft" className="text-[10px] px-1.5 py-0">
                            {post.tag}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 6. Photo + Tonal Card: Create budgets */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card bg-primary/20 border-solid border-border p-3.5 shadow-card flex flex-col justify-between gap-4 min-h-[268px]"
                >
                  <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-muted">
                    <img
                      src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=640&q=80"
                      alt="Team planning budgets together"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="relative z-10 ds-heading text-xl text-foreground leading-tight px-0.5 pb-1">
                    Create budgets
                  </h3>
                </div>

                {/* 7. Stacked Sparkline Metric Cards */}
                <div className="flex flex-col justify-between gap-2.5 min-h-[268px]">
                  {[
                    {
                      label: "Income",
                      val: "$15,989",
                      sub: "$18,871 last period",
                      pts: "0,18 22,12 45,16 68,8 90,14 110,6",
                    },
                    {
                      label: "Expenses",
                      val: "$12,543",
                      sub: "$10,221 last period",
                      pts: "0,14 22,18 45,11 68,15 90,9 110,12",
                    },
                    {
                      label: "Savings",
                      val: "$5,210",
                      sub: "$10,221 last period",
                      pts: "0,8 22,15 45,19 68,14 90,10 110,7",
                    },
                  ].map((m) => (
                    <Card key={m.label} className="p-3 flex items-center justify-between gap-3 flex-1">
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-medium text-muted-foreground">
                          {m.label}
                        </div>
                        <div className="font-mono text-sm font-semibold text-foreground tabular-nums">
                          {m.val}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate">{m.sub}</div>
                      </div>
                      <svg viewBox="0 0 110 24" className="w-20 h-8 shrink-0 overflow-visible">
                        <polyline
                          fill="none"
                          stroke="hsl(var(--primary))"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={m.pts}
                        />
                      </svg>
                    </Card>
                  ))}
                </div>

                {/* 8. Product Showcase Card */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card bg-primary/15 border-solid border-border p-4 shadow-card flex flex-col items-center justify-between text-center gap-3 min-h-[268px]"
                >
                  <div className="w-full aspect-[4/3] overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-muted">
                    <img
                      src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=640&q=80"
                      alt="MacBook Pro 14 inch"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2.5 pb-1">
                    <h3 className="ds-heading text-lg text-foreground leading-tight">
                      MacBook Pro 14 inch
                    </h3>
                    <Button size="sm" onClick={() => toast.success("Added to bag")}>
                      Shop now
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 1. WEBSITE & BENTO + STRONG BANNERS + FAQ */}
          {show("website") && (
            <section className="space-y-6">
              {/* Strong Contrast Hero + Dark Surface Banner */}
              <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "lg:grid-cols-3")}>
                <div
                  className={cn(
                    "rounded-card p-6 sm:p-7 shadow-card flex flex-col justify-between gap-6",
                    config.colorUsage === "minimal"
                      ? "bg-card text-foreground border-solid border-[length:var(--border-width)] border-border"
                      : "bg-primary text-primary-foreground",
                    !isMobile && "lg:col-span-2"
                  )}
                >
                  <div className="space-y-3">
                    <span
                      className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium",
                        config.colorUsage === "minimal"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary-foreground/15"
                      )}
                    >
                      {config.systemName} · {tr(lang, "Vibe Coding Kit")}
                    </span>
                    <h2 className="ds-heading text-2xl sm:text-3xl font-bold tracking-tight">
                      {tr(lang, "Take control of your product UI")}
                    </h2>
                    <p
                      className={cn(
                        "text-xs sm:text-sm max-w-lg leading-relaxed",
                        config.colorUsage === "minimal"
                          ? "text-muted-foreground"
                          : "opacity-90"
                      )}
                    >
                      {tr(
                        lang,
                        "Test strong brand fills, soft surfaces, typography hierarchy, and real components in one place before exporting your AI spec."
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      size="sm"
                      variant={config.colorUsage === "minimal" ? "default" : "surface"}
                      onClick={() => setDialogOpen(true)}
                    >
                      {tr(lang, "Get started")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className={
                        config.colorUsage === "minimal"
                          ? "text-foreground hover:bg-accent"
                          : "text-primary-foreground hover:bg-primary-foreground/15"
                      }
                      onClick={() => toast.info(tr(lang, "Opened live documentation"))}
                    >
                      {tr(lang, "View components")}
                    </Button>
                  </div>
                </div>

                {/* Strong Dark Surface Card */}
                <div className="rounded-card bg-neutral-950 text-white p-6 shadow-card flex flex-col justify-between gap-5">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-2 font-semibold text-sm min-w-0 flex-1">
                      <span className="h-7 w-7 shrink-0 rounded-control bg-primary text-primary-foreground ring-1 ring-white/15 flex items-center justify-center">
                        <LiveIcon name="layers" size={14} scaleWithSystem={false} />
                      </span>
                      <span className="truncate">{config.systemName}</span>
                    </span>
                    <span className="font-mono text-[10px] text-white/60 shrink-0 whitespace-nowrap">{tr(lang, "DARK CARD")}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="ds-heading text-lg font-semibold">
                      {tr(lang, "Launch your system in minutes")}
                    </div>
                    <p className="text-xs text-white/70 leading-relaxed">
                      {tr(lang, "Dark contrast blocks stay legible regardless of Light or Dark mode.")}
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant="default"
                    className="w-full ring-1 ring-white/15"
                    onClick={() => toast.success(tr(lang, "Copied dark banner snippet"))}
                  >
                    {tr(lang, "Try dark surface")}
                  </Button>
                </div>
              </div>

              {/* Inline Status Alert Banner (MUI / Fluent) */}
              {alertVisible ? (
                <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-8 w-8 shrink-0 rounded-control bg-primary-soft text-primary flex items-center justify-center">
                      <LiveIcon name="sparkles" size={15} scaleWithSystem={false} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                        <span>{tr(lang, "Token sync active")}</span>
                        <Badge variant="secondary">{tr(lang, "Live")}</Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {tr(lang, "Changes in the inspector update buttons, surfaces, borders, and contrast in real time.")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="xs"
                      variant="tonal"
                      onClick={() => toast.success(tr(lang, "Validated contrast & tokens"))}
                    >
                      {tr(lang, "Run check")}
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label={tr(lang, "Dismiss alert")}
                      onClick={() => setAlertVisible(false)}
                    >
                      <LiveIcon name="x" size={13} scaleWithSystem={false} />
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="flex justify-end">
                  <Button size="xs" variant="outline" onClick={() => setAlertVisible(true)}>
                    {tr(lang, "Show status alert")}
                  </Button>
                </div>
              )}

              {/* 3-Column Bento Feature Cards */}
              <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "md:grid-cols-3 md:grid-rows-[1fr_auto]")}>
                {/* Bento 1: Categorized Items */}
                <div className={cn("flex flex-col gap-3", !isMobile && "md:row-span-2 md:grid md:grid-rows-subgrid")}>
                  <div className="rounded-card ds-bento-shell bg-muted/60 border-solid border-[length:var(--border-width)] border-border/50 p-4 flex flex-col justify-center gap-2.5 h-full">
                    {[
                      { title: "Groceries", sub: "9 transactions", icon: "tag" },
                      { title: "Household", sub: "12 transactions", icon: "home" },
                      { title: "Travel", sub: "6 transactions", icon: "globe" },
                    ].map((row) => (
                      <Card
                        key={row.title}
                        className="p-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <LiveIcon name={row.icon} withContainer role="primary" size={14} />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate">
                              {tr(lang, row.title)}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {tr(lang, row.sub)}
                            </div>
                          </div>
                        </div>
                        <LiveIcon name="chevron-right" size={13} className="text-muted-foreground shrink-0" />
                      </Card>
                    ))}
                  </div>
                  <div className="space-y-1 px-1">
                    <h3 className="ds-heading text-sm font-semibold text-foreground">
                      {tr(lang, "Categorize transactions")}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tr(lang, "Clean list items with icon containers and surface elevation.")}
                    </p>
                  </div>
                </div>

                {/* Bento 2: 24/7 Chat Support */}
                <div className={cn("flex flex-col gap-3", !isMobile && "md:row-span-2 md:grid md:grid-rows-subgrid")}>
                  <div className="rounded-card ds-bento-shell bg-muted/60 border-solid border-[length:var(--border-width)] border-border/50 p-4 flex flex-col justify-between h-full">
                    <Card className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="flex items-start gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center shrink-0">
                          CS
                        </span>
                        <div className="rounded-card bg-muted px-3 py-2 text-[11px] text-foreground leading-relaxed">
                          {tr(lang, "Hi! Let us know how we can help tune your tokens today.")}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={chatDraft}
                          onChange={(e) => setChatDraft(e.target.value)}
                          placeholder={tr(lang, "Type your message...")}
                          aria-label={tr(lang, "Chat support message")}
                          className="h-8 text-xs"
                        />
                        <Button
                          size="icon-xs"
                          aria-label={tr(lang, "Send message")}
                          onClick={() => {
                            if (chatDraft.trim()) {
                              toast.success(tr(lang, "Message sent"));
                              setChatDraft("");
                            }
                          }}
                        >
                          <LiveIcon name="send" size={12} />
                        </Button>
                      </div>
                    </Card>
                  </div>
                  <div className="space-y-1 px-1">
                    <h3 className="ds-heading text-sm font-semibold text-foreground">
                      {tr(lang, "24/7 Chat Support")}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tr(lang, "Conversational bubbles paired with real inputs and action buttons.")}
                    </p>
                  </div>
                </div>

                {/* Bento 3: Spending & Savings Sparklines */}
                <div className={cn("flex flex-col gap-3", !isMobile && "md:row-span-2 md:grid md:grid-rows-subgrid")}>
                  <div className="rounded-card ds-bento-shell bg-muted/60 border-solid border-[length:var(--border-width)] border-border/50 p-4 flex flex-col justify-center gap-2.5 h-full">
                    {[
                      { label: "Expenses", val: "$15,989", prev: "$18,871 last period", path: "M2 18 L18 12 L34 15 L50 8 L66 13 L82 6", color: "hsl(var(--primary))" },
                      { label: "Savings", val: "$12,543", prev: "$10,221 last period", path: "M2 16 L18 14 L34 10 L50 12 L66 6 L82 4", color: "hsl(var(--secondary))" },
                    ].map((metric) => (
                      <Card key={metric.label} className="p-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[11px] text-muted-foreground">{tr(lang, metric.label)}</div>
                          <div className="ds-heading text-base font-bold text-foreground tabular-nums">
                            {metric.val}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{tr(lang, metric.prev)}</div>
                        </div>
                        <svg width="84" height="24" viewBox="0 0 84 24" className="shrink-0 overflow-visible">
                          <path
                            d={metric.path}
                            fill="none"
                            stroke={metric.color}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Card>
                    ))}
                  </div>
                  <div className="space-y-1 px-1">
                    <h3 className="ds-heading text-sm font-semibold text-foreground">
                      {tr(lang, "Track Spending & Savings")}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tr(lang, "Tabular metrics and sparkline charts bound to role colors.")}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 2. CAMPAIGN / AD CREATIVE + PRICING + BRANDING LOCKUPS */}
          {show("branding") && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="ds-heading text-lg font-semibold text-foreground">
                  {tr(lang, "Campaigns, Pricing & Branding")}
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {tr(lang, "Advertising, UI colors & brand lockups")}
                </span>
              </div>

              {/* Ad Creative + Pro Pricing Tier */}
              <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "lg:grid-cols-3")}>
                <div
                  className={cn(
                    "rounded-card p-6 flex flex-col justify-between gap-5 shadow-card",
                    config.colorUsage === "minimal"
                      ? "bg-card text-foreground border-solid border-[length:var(--border-width)] border-border"
                      : "bg-secondary text-secondary-foreground",
                    !isMobile && "lg:col-span-2"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={config.colorUsage === "minimal" ? "muted" : "default"}>
                      {tr(lang, "SPRING CAMPAIGN")}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => toast.success(tr(lang, "Copied promo code: SAVE25"))}
                      className={cn(
                        "font-mono text-[11px] px-2.5 py-1 rounded-control border cursor-pointer transition-opacity hover:opacity-80",
                        config.colorUsage === "minimal"
                          ? "bg-muted border-border text-foreground"
                          : "bg-background/15 border-current/20"
                      )}
                    >
                      {tr(lang, "CODE: SAVE25")}
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="ds-heading text-xl sm:text-2xl font-bold tracking-tight">
                      {tr(lang, "Ship cohesive interfaces 3x faster")}
                    </h3>
                    <p
                      className={cn(
                        "text-xs max-w-md leading-relaxed",
                        config.colorUsage === "minimal" ? "text-muted-foreground" : "opacity-85"
                      )}
                    >
                      {tr(lang, "Promotional banner testing secondary tonal contrast, badge pairing, and display typography against body copy.")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      size="sm"
                      variant={config.colorUsage === "minimal" ? "default" : "default"}
                      onClick={() => toast.success(tr(lang, "Claimed campaign offer"))}
                    >
                      {tr(lang, "Claim 25% off")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className={
                        config.colorUsage === "minimal"
                          ? undefined
                          : "text-secondary-foreground border-secondary-foreground/40 hover:bg-secondary-foreground/15 hover:text-secondary-foreground"
                      }
                      onClick={() => toast.info(tr(lang, "Previewed media kit"))}
                    >
                      {tr(lang, "Media kit")}
                    </Button>
                  </div>
                </div>

                {/* Pro Plan Pricing Card (Tailwind / shadcn) */}
                <Card className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">Pro Studio</span>
                      <Badge variant="default">{tr(lang, "Popular")}</Badge>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="ds-heading text-2xl font-bold tabular-nums text-foreground">$29</span>
                      <span className="text-xs text-muted-foreground">{tr(lang, "/ month")}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {tr(lang, "Unlimited tokens, Figma export & AI specs.")}
                    </p>
                  </div>
                  <ul className="space-y-1.5 text-xs text-foreground">
                    {["Unlimited presets", "WCAG contrast audit", "HTML & CSS export"].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                          <LiveIcon name="check" size={10} scaleWithSystem={false} />
                        </span>
                        <span>{tr(lang, feat)}</span>
                      </li>
                    ))}
                  </ul>
                  <Button size="sm" className="w-full" onClick={() => toast.success(tr(lang, "Selected Pro Studio"))}>
                    {tr(lang, "Upgrade plan")}
                  </Button>
                </Card>
              </div>

              <div className={cn("grid gap-3.5", isMobile ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-4")}>
                {/* Light Card Lockup */}
                <Card className="h-36 p-5 flex flex-col justify-between">
                  <span className="font-mono text-[10px] text-muted-foreground">{tr(lang, "LIGHT SURFACE")}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="h-8 w-8 rounded-control bg-primary text-primary-foreground flex items-center justify-center">
                      <LiveIcon name="layers" size={16} scaleWithSystem={false} />
                    </span>
                    <span className="ds-heading text-lg font-bold text-foreground truncate">
                      {config.systemName}
                    </span>
                  </div>
                </Card>

                {/* Primary Fill Lockup */}
                <div className="h-36 rounded-card bg-primary text-primary-foreground p-5 flex flex-col justify-between shadow-card">
                  <span className="font-mono text-[10px] opacity-75">{tr(lang, "PRIMARY FILL")}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="h-8 w-8 rounded-control bg-primary-foreground/15 flex items-center justify-center">
                      <LiveIcon name="layers" size={16} scaleWithSystem={false} />
                    </span>
                    <span className="ds-heading text-lg font-bold truncate">
                      {config.systemName}
                    </span>
                  </div>
                </div>

                {/* Dark Ink Lockup */}
                <div className="h-36 rounded-card bg-neutral-950 text-white p-5 flex flex-col justify-between shadow-card">
                  <span className="font-mono text-[10px] text-white/60">{tr(lang, "DARK INK")}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="h-8 w-8 rounded-control bg-primary text-primary-foreground ring-1 ring-white/15 flex items-center justify-center">
                      <LiveIcon name="layers" size={16} scaleWithSystem={false} />
                    </span>
                    <span className="ds-heading text-lg font-bold truncate">
                      {config.systemName}
                    </span>
                  </div>
                </div>

                {/* Soft Tinted + App Icon Dock */}
                <div className="h-36 rounded-card bg-primary-soft p-5 flex flex-col justify-between">
                  <span className="font-mono text-[10px] text-foreground/70">{tr(lang, "APP ICON & TINT")}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="h-10 w-10 rounded-card bg-primary text-primary-foreground shadow-control flex items-center justify-center">
                      <LiveIcon name="layers" size={18} scaleWithSystem={false} />
                    </span>
                    <span className="h-10 w-10 rounded-card bg-secondary text-secondary-foreground shadow-control flex items-center justify-center">
                      <LiveIcon name="palette" size={18} scaleWithSystem={false} />
                    </span>
                    <span className="h-10 w-10 rounded-card bg-card text-foreground shadow-control flex items-center justify-center">
                      <LiveIcon name="code" size={18} scaleWithSystem={false} />
                    </span>
                  </div>
                </div>
              </div>

              {/* Brand in Use: Live Logo Variations (Card, Apparel, Mobile UI, Poster, Pattern) */}
              <div
                className={cn(
                  "grid gap-4",
                  isMobile ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"
                )}
              >
                {/* 1. Graphic Brand Poster (CSS vars + rings + oversized symbol) */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card bg-primary/20 border-solid border-border p-5 shadow-card flex flex-col items-center justify-between text-center min-h-[240px]"
                >
                  {/* Decorative CSS-var rings & oversized brand symbol */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full border-[26px] border-secondary/25"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -bottom-20 h-64 w-64 rounded-full border-[28px] border-secondary/25"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-primary/15"
                  >
                    <LiveIcon name="layers" size={112} scaleWithSystem={false} />
                  </span>

                  <div className="relative z-10 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <LiveIcon name="layers" size={14} className="text-primary" scaleWithSystem={false} />
                    <span>{config.systemName}</span>
                  </div>

                  <h3 className="relative z-10 ds-heading text-2xl font-bold leading-[1.1] tracking-tight text-foreground max-w-[210px] my-auto">
                    {tr(lang, "Launch Your Design System in Minutes")}
                  </h3>

                  <span className="relative z-10 font-mono text-[10px] text-foreground/65">
                    --primary · --secondary
                  </span>
                </div>

                {/* 2. Person / Apparel Live Logo Overlay */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card border-solid border-border shadow-card min-h-[240px] bg-neutral-950"
                >
                  <img
                    src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=640&q=80"
                    alt="Dark apparel brand application"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top brightness-[0.55] contrast-110"
                  />
                  {/* Live-colored logo mark on dark tee / chest area */}
                  <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-black/50 text-white/80 backdrop-blur-sm">
                        {tr(lang, "DARK APPAREL")}
                      </span>
                      <span className="font-mono text-[10px] text-white/70">{tr(lang, "Primary Ink")}</span>
                    </div>
                    <div className="self-center my-auto flex items-center gap-1.5 px-2.5 py-1 rounded-control bg-black/35 backdrop-blur-[2px]">
                      <span className="h-5 w-5 rounded-[4px] bg-primary text-primary-foreground flex items-center justify-center">
                        <LiveIcon name="layers" size={11} scaleWithSystem={false} />
                      </span>
                      <span className="ds-heading text-sm font-semibold tracking-tight text-white">
                        {config.systemName.toLowerCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-white/75">
                      {tr(lang, "Live primary mark over dark surface")}
                    </div>
                  </div>
                </div>

                {/* 3. Centered Mobile UI Rectangle over Background */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card border-solid border-border shadow-card min-h-[240px] p-4 flex items-center justify-center bg-muted"
                >
                  <img
                    src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=640&q=80"
                    alt="Neutral architectural studio background"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover grayscale-[45%] brightness-90"
                  />
                  <div className="relative z-10 w-[164px] rounded-[20px] border-[3px] border-neutral-900 bg-background text-foreground shadow-elevated overflow-hidden">
                    <div className="h-3.5 bg-neutral-900 flex items-center justify-center">
                      <span className="w-8 h-1 rounded-full bg-neutral-700" />
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold">
                          <span className="h-3.5 w-3.5 rounded-[3px] bg-primary text-primary-foreground flex items-center justify-center">
                            <LiveIcon name="layers" size={8} scaleWithSystem={false} />
                          </span>
                          <span>{config.systemName}</span>
                        </span>
                        <span className="h-2 w-2 rounded-full bg-secondary" />
                      </div>
                      <div className="rounded-control bg-primary/15 p-2 space-y-1">
                        <div className="text-[9px] text-muted-foreground">{tr(lang, "Balance")}</div>
                        <div className="font-mono text-xs font-semibold tabular-nums">$14,919</div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div className="rounded-item bg-muted p-1.5 text-[9px] font-medium">{tr(lang, "Tokens")}</div>
                        <div className="rounded-item bg-primary text-primary-foreground p-1.5 text-[9px] font-medium text-center">
                          {tr(lang, "Export")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Simulated Membership / Access Card over Surface */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="relative overflow-hidden rounded-card border-solid border-border shadow-card p-4 min-h-[180px] flex items-center justify-center bg-muted"
                >
                  <img
                    src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=640&q=80"
                    alt="Workspace surface"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover brightness-75 blur-[1px] scale-105"
                  />
                  <div
                    style={{
                      background:
                        config.colorCount >= 2
                          ? "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))"
                          : "hsl(var(--primary))",
                    }}
                    className="relative z-10 w-full max-w-[230px] aspect-[1.6/1] rounded-card p-3.5 text-primary-foreground shadow-elevated flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <LiveIcon name="layers" size={14} scaleWithSystem={false} />
                        <span>{config.systemName}</span>
                      </span>
                      <span className="font-mono text-[9px] opacity-80">{tr(lang, "MEMBER")}</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="font-mono text-[10px] tracking-widest opacity-90">
                        •••• 4208
                      </span>
                      <span className="text-[10px] font-medium opacity-85">Carlos Damian</span>
                    </div>
                  </div>
                </div>

                {/* 5. Secondary & Tertiary Brand Variations */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="rounded-card border-solid border-border bg-card p-4 shadow-card min-h-[180px] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {tr(lang, "ROLE VARIATIONS")}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {config.colorCount} {config.colorCount === 1 ? tr(lang, "role") : tr(lang, "roles")}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 flex-1">
                    <div className="rounded-control bg-primary text-primary-foreground p-3 flex items-center justify-center gap-1.5 text-xs font-semibold">
                      <LiveIcon name="layers" size={13} scaleWithSystem={false} />
                      <span>{config.systemName}</span>
                    </div>
                    <div className="rounded-control bg-secondary text-secondary-foreground p-3 flex items-center justify-center gap-1.5 text-xs font-semibold">
                      <LiveIcon name="layers" size={13} scaleWithSystem={false} />
                      <span>{config.systemName}</span>
                    </div>
                    <div className="rounded-control bg-muted text-foreground p-3 flex items-center justify-center gap-1.5 text-xs font-semibold">
                      <LiveIcon name="layers" size={13} className="text-primary" scaleWithSystem={false} />
                      <span>{config.systemName}</span>
                    </div>
                    <div className="rounded-control bg-neutral-950 text-white p-3 flex items-center justify-center gap-1.5 text-xs font-semibold">
                      <LiveIcon name="layers" size={13} className="text-primary" scaleWithSystem={false} />
                      <span>{config.systemName}</span>
                    </div>
                  </div>
                </div>

                {/* 6. Brand Pattern Tile */}
                <div
                  style={{ borderWidth: "var(--border-width)" }}
                  className="rounded-card border-solid border-border bg-primary-soft p-4 shadow-card min-h-[180px] flex flex-col justify-between overflow-hidden"
                >
                  <span className="font-mono text-[10px] text-foreground/70">{tr(lang, "BRAND PATTERN")}</span>
                  <div className="grid grid-cols-4 gap-2 my-auto">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "h-10 rounded-control flex items-center justify-center",
                          idx % 2 === 0
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary/25 text-primary"
                        )}
                      >
                        <LiveIcon name="layers" size={16} scaleWithSystem={false} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 3. DASHBOARD & ORDERS TABLE */}
          {show("dashboard") && (
            <section className="space-y-4">
              {/* Breadcrumb + Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span>{tr(lang, "Orders")}</span>
                    <LiveIcon name="chevron-right" size={11} />
                    <span className="text-foreground font-medium">{tr(lang, "All")}</span>
                  </div>
                  <h2 className="ds-heading text-xl font-bold text-foreground">
                    {tr(lang, "Orders")}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => toast.info(tr(lang, "Exported orders CSV"))}
                  >
                    {tr(lang, "Export")}
                  </Button>
                  <Button
                    size="xs"
                    onClick={() => toast.success(tr(lang, "Created new order"))}
                  >
                    <LiveIcon name="plus" size={12} /> {tr(lang, "Create")}
                  </Button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className={cn("grid gap-3", isMobile ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4")}>
                {[
                  { label: "Orders", value: "420" },
                  { label: "Revenue", value: "$23,522.92" },
                  { label: "Products sold", value: "632" },
                  { label: "New customers", value: "12" },
                ].map((kpi) => (
                  <Card key={kpi.label} className="p-4 space-y-1">
                    <div className="text-[11px] text-muted-foreground">{tr(lang, kpi.label)}</div>
                    <div className="ds-heading text-lg sm:text-xl font-bold text-foreground tabular-nums">
                      {kpi.value}
                    </div>
                  </Card>
                ))}
              </div>

              {/* Charts Row */}
              <div className={cn("grid gap-3.5", isMobile ? "grid-cols-1" : "lg:grid-cols-2")}>
                <Card className="p-4 space-y-3">
                  <div className="text-xs font-semibold text-foreground">
                    {tr(lang, "Orders by channel")}
                  </div>
                  <div className="h-32 flex items-end gap-2 pt-2">
                    {[
                      { d: "Jan 1", p: 68, s: 44, t: 28 },
                      { d: "Jan 2", p: 84, s: 56, t: 36 },
                      { d: "Jan 3", p: 58, s: 40, t: 22 },
                      { d: "Jan 4", p: 92, s: 64, t: 42 },
                      { d: "Jan 5", p: 74, s: 50, t: 32 },
                      { d: "Jan 6", p: 96, s: 68, t: 48 },
                    ].map((col) => (
                      <div key={col.d} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <div className="w-full flex items-end gap-0.5 flex-1">
                          <span className="flex-1 rounded-t-xs bg-primary" style={{ height: `${col.p}%` }} />
                          <span className="flex-1 rounded-t-xs bg-secondary" style={{ height: `${col.s}%` }} />
                          <span className="flex-1 rounded-t-xs bg-tertiary" style={{ height: `${col.t}%` }} />
                        </div>
                        <span className="font-mono text-[9px] text-muted-foreground">{col.d}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 space-y-3">
                  <div className="text-xs font-semibold text-foreground">
                    {tr(lang, "Revenue trend")}
                  </div>
                  <svg viewBox="0 0 300 110" className="w-full h-32 overflow-visible">
                    <path
                      d="M0 90 L42 66 L84 78 L126 42 L168 58 L210 28 L252 40 L300 12"
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0 98 L42 84 L84 90 L126 68 L168 74 L210 56 L252 64 L300 44"
                      fill="none"
                      stroke="hsl(var(--secondary))"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </Card>
              </div>

              {/* Orders Table (connected to Tables fill & border tokens) */}
              <div className="ds-table-container rounded-box overflow-x-auto">
                <div className="p-3 border-b border-border/50 flex flex-wrap items-center justify-between gap-2">
                  <div className="w-56">
                    <Input
                      leadingIcon="search"
                      value={orderQuery}
                      onChange={(e) => setOrderQuery(e.target.value)}
                      placeholder={tr(lang, "Search orders...")}
                      aria-label={tr(lang, "Search orders")}
                      className="h-8 text-xs"
                    />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {trFormat(lang, "{count} orders", { count: filteredOrders.length })}
                  </span>
                </div>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="ds-table-row ds-table-header text-[11px] text-muted-foreground">
                      <th className="py-2.5 px-3 font-medium">{tr(lang, "Order")}</th>
                      {!isMobile && <th className="py-2.5 px-3 font-medium">{tr(lang, "Date")}</th>}
                      <th className="py-2.5 px-3 font-medium">{tr(lang, "Status")}</th>
                      <th className="py-2.5 px-3 font-medium">{tr(lang, "Customer")}</th>
                      <th className="py-2.5 px-3 font-medium text-right">{tr(lang, "Total")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((row) => (
                      <tr key={row.id} className="ds-table-row hover:bg-muted/40 transition-colors">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">
                          {row.id}
                        </td>
                        {!isMobile && (
                          <td className="py-2.5 px-3 text-muted-foreground">{row.date}</td>
                        )}
                        <td className="py-2.5 px-3">
                          <Badge variant={row.status === "Shipped" ? "soft" : "muted"}>
                            {tr(lang, row.status)}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-foreground">
                          {row.customer}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium">
                          {row.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 4. COMPONENTS BENTO (Forms, Compute Radio Cards, Empty, Controls) */}
          {show("components") && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="ds-heading text-lg font-semibold text-foreground">
                  {tr(lang, "Interactive Components")}
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {tr(lang, "Forms, radios, switches, and overlays")}
                </span>
              </div>

              <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "lg:grid-cols-2")}>
                {/* iOS / macOS Control Center & Media (Apple OS + Material 3) */}
                <Card className="p-4 flex flex-col justify-between gap-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-foreground">{tr(lang, "Control Center")}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {tr(lang, "OS tiles, slider & media state")}
                      </div>
                    </div>
                    <Badge variant="soft">OS</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setWifiOn((v) => !v)}
                      className={cn(
                        "p-2.5 rounded-control border text-left flex items-center gap-2.5 transition-colors cursor-pointer",
                        wifiOn
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/60 text-foreground border-border"
                      )}
                    >
                      <LiveIcon name="wifi" size={15} scaleWithSystem={false} />
                      <div className="min-w-0">
                        <div className="font-medium leading-tight">Wi-Fi</div>
                        <div className="text-[10px] opacity-80 truncate">
                          {wifiOn ? "Studio 5G" : tr(lang, "Off")}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFocusOn((v) => !v)}
                      className={cn(
                        "p-2.5 rounded-control border text-left flex items-center gap-2.5 transition-colors cursor-pointer",
                        focusOn
                          ? "bg-secondary text-secondary-foreground border-secondary"
                          : "bg-muted/60 text-foreground border-border"
                      )}
                    >
                      <LiveIcon name="moon" size={15} scaleWithSystem={false} />
                      <div className="min-w-0">
                        <div className="font-medium leading-tight">{tr(lang, "Focus")}</div>
                        <div className="text-[10px] opacity-80 truncate">
                          {focusOn ? tr(lang, "Do Not Disturb") : tr(lang, "Off")}
                        </div>
                      </div>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">{tr(lang, "Display Brightness")}</span>
                      <span className="font-mono tabular-nums text-foreground">{brightness}%</span>
                    </div>
                    <RangeSlider
                      min={10}
                      max={100}
                      value={brightness}
                      onChange={setBrightness}
                      ariaLabel={tr(lang, "Display brightness")}
                    />
                  </div>
                  <div className="rounded-control bg-muted/60 border-solid border-[length:var(--control-border-width)] border-border/60 p-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="h-8 w-8 shrink-0 rounded-control bg-primary text-primary-foreground flex items-center justify-center">
                        <LiveIcon name="music" size={14} scaleWithSystem={false} />
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-foreground truncate">Ambient Design FM</div>
                        <div className="text-[10px] text-muted-foreground truncate">Track 04 · 02:18</div>
                      </div>
                    </div>
                    <Button
                      size="icon-xs"
                      variant="default"
                      aria-label={isPlaying ? tr(lang, "Pause") : tr(lang, "Play")}
                      onClick={() => setIsPlaying((v) => !v)}
                    >
                      <LiveIcon name={isPlaying ? "pause" : "play"} size={12} scaleWithSystem={false} />
                    </Button>
                  </div>
                </Card>

                {/* MUI / Radix Filter Chips & Release Pipeline */}
                <Card className="p-4 flex flex-col justify-between gap-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-foreground">{tr(lang, "Deployment Pipeline")}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {tr(lang, "Filter chips, progress & semantic status")}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-primary font-semibold">
                      99.98%
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "all", label: "All (12)" },
                        { id: "prod", label: "Production" },
                        { id: "canary", label: "Canary" },
                        { id: "paused", label: "Paused" },
                      ] as const
                    ).map((chip) => {
                      const active = pipelineFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setPipelineFilter(chip.id)}
                          className={cn(
                            "px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer",
                            active
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                          )}
                        >
                          {tr(lang, chip.label)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">{tr(lang, "Rollout progress")}</span>
                      <span className="font-mono tabular-nums text-foreground">
                        {pipelineFilter === "paused" ? "40%" : pipelineFilter === "canary" ? "65%" : "88%"}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{
                          width: pipelineFilter === "paused" ? "40%" : pipelineFilter === "canary" ? "65%" : "88%",
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 pt-0.5">
                    {[
                      { env: "us-east-1 · Production", latency: "18 ms", status: "Healthy", variant: "secondary" as const },
                      { env: "eu-west-1 · Canary", latency: "34 ms", status: "Syncing", variant: "soft" as const },
                    ].map((node) => (
                      <div
                        key={node.env}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-control bg-muted/40 border-solid border-[length:var(--border-width)] border-border/50"
                      >
                        <span className="font-medium text-foreground truncate">{node.env}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                            {node.latency}
                          </span>
                          <Badge variant={node.variant}>{tr(lang, node.status)}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "md:grid-cols-2 lg:grid-cols-3")}>
                {/* Payment Method Form */}
                <Card className="p-4 space-y-3.5 text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{tr(lang, "Payment Method")}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {tr(lang, "All transactions are secure and encrypted.")}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="test-card-number" className="font-medium text-foreground block">{tr(lang, "Card Number")}</label>
                    <Input id="test-card-number" defaultValue="1234 5678 9012 3456" className="h-8 text-xs font-mono" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-medium text-foreground block">{tr(lang, "Month")}</label>
                      <Select
                        value={cardMonth}
                        options={[
                          { value: "08", label: "08 · Aug" },
                          { value: "09", label: "09 · Sep" },
                          { value: "12", label: "12 · Dec" },
                        ]}
                        onChange={setCardMonth}
                        compact
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="test-card-cvv" className="font-medium text-foreground block">CVV</label>
                      <Input id="test-card-cvv" defaultValue="123" className="h-7 text-xs font-mono" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSameAddress((v) => !v)}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer"
                  >
                    <span
                      className={cn(
                        "h-4 w-4 rounded-sm flex items-center justify-center border",
                        sameAddress
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-foreground/25"
                      )}
                    >
                      {sameAddress && <LiveIcon name="check" size={10} scaleWithSystem={false} />}
                    </span>
                    <span>{tr(lang, "Same as shipping address")}</span>
                  </button>
                  <div className="flex items-center gap-2 pt-1">
                    <Button size="xs" onClick={() => toast.success(tr(lang, "Payment saved"))}>
                      {tr(lang, "Submit")}
                    </Button>
                    <Button size="xs" variant="outline" onClick={() => toast.info(tr(lang, "Payment cancelled"))}>
                      {tr(lang, "Cancel")}
                    </Button>
                  </div>
                </Card>

                {/* Team Empty + Status Badges */}
                <div className="flex flex-col gap-3.5 h-full">
                  <Card className="p-5 text-center space-y-3 flex-1 flex flex-col items-center justify-center">
                    <div className="flex items-center justify-center -space-x-2">
                      {["AL", "MK", "CD"].map((init, i) => (
                        <span
                          key={init}
                          className={cn(
                            "h-8 w-8 rounded-full ring-2 ring-background text-[11px] font-semibold flex items-center justify-center",
                            i === 0
                              ? "bg-primary text-primary-foreground"
                              : i === 1
                              ? "bg-secondary text-secondary-foreground"
                              : "bg-muted text-foreground"
                          )}
                        >
                          {init}
                        </span>
                      ))}
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-foreground">{tr(lang, "No Team Members")}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {tr(lang, "Invite collaborators to review this design system.")}
                      </div>
                    </div>
                    <Button size="xs" onClick={() => setDialogOpen(true)}>
                      <LiveIcon name="plus" size={12} /> {tr(lang, "Invite Members")}
                    </Button>
                  </Card>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="default">{tr(lang, "Syncing")}</Badge>
                    <Badge variant="soft">{tr(lang, "Updating")}</Badge>
                    <Badge variant="muted">{tr(lang, "Loading")}</Badge>
                    <Badge variant="secondary">v2.4</Badge>
                  </div>
                </div>

                {/* Compute Environment Radio Cards + Stepper + Switch */}
                <Card className="p-4 space-y-3 text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{tr(lang, "Compute Environment")}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {tr(lang, "Select the cluster configuration.")}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[
                      { id: "k8s" as const, title: "Kubernetes", desc: "GPU workloads on a K8s cluster." },
                      { id: "vm" as const, title: "Virtual Machine", desc: "Dedicated VM cluster." },
                    ].map((opt) => {
                      const active = computeEnv === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setComputeEnv(opt.id)}
                          style={{ borderWidth: "var(--border-width)" }}
                          className={cn(
                            "w-full p-2.5 rounded-box border-solid text-left flex items-start justify-between gap-2 transition-colors cursor-pointer",
                            active
                              ? "border-primary bg-primary-soft/50"
                              : "border-foreground/15 hover:bg-muted/50"
                          )}
                        >
                          <div>
                            <div className="font-medium text-foreground">{tr(lang, opt.title)}</div>
                            <div className="text-[10px] text-muted-foreground">{tr(lang, opt.desc)}</div>
                          </div>
                          <span
                            className={cn(
                              "h-3.5 w-3.5 rounded-full border mt-0.5 flex items-center justify-center shrink-0",
                              active ? "border-primary" : "border-foreground/30"
                            )}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-primary" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-medium text-foreground">{tr(lang, "Number of GPUs")}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono w-6 text-center tabular-nums">{gpuCount}</span>
                      <Button
                        size="icon-xs"
                        variant="outline"
                        aria-label={tr(lang, "Decrease GPUs")}
                        onClick={() => setGpuCount((g) => Math.max(1, g - 1))}
                      >
                        <LiveIcon name="minus" size={12} />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="outline"
                        aria-label={tr(lang, "Increase GPUs")}
                        onClick={() => setGpuCount((g) => Math.min(16, g + 1))}
                      >
                        <LiveIcon name="plus" size={12} />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-border/50">
                    <span className="text-foreground">{tr(lang, "Wallpaper Tinting")}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-label={tr(lang, "Wallpaper Tinting")}
                      aria-checked={wallpaperTint}
                      onClick={() => setWallpaperTint((v) => !v)}
                      className={cn(
                        "w-8 h-[18px] rounded-full transition-colors p-0.5 cursor-pointer shrink-0",
                        wallpaperTint ? "bg-primary" : "bg-muted"
                      )}
                    >
                      <div
                        className={cn(
                          "h-3.5 w-3.5 rounded-full shadow-sm transition-transform",
                          wallpaperTint
                            ? "bg-primary-foreground translate-x-3.5"
                            : "bg-background translate-x-0"
                        )}
                      />
                    </button>
                  </div>
                </Card>
              </div>

              {/* Pagination Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-muted-foreground">
                  {trFormat(lang, "Page {page} of {total}", { page: currentPage, total: 3 })}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    {tr(lang, "Previous")}
                  </Button>
                  {[1, 2, 3].map((p) => (
                    <Button
                      key={p}
                      variant={currentPage === p ? "default" : "ghost"}
                      size="icon-xs"
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={currentPage >= 3}
                    onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
                  >
                    {tr(lang, "Next")}
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* FAQ Accordion */}
          {show("website") && (
            <section className="space-y-4 pt-2 max-w-2xl mx-auto">
              <div className="text-center space-y-1.5">
                <Badge variant="soft">FAQ</Badge>
                <h3 className="ds-heading text-xl sm:text-2xl font-bold text-foreground">
                  {tr(lang, "Your questions answered")}
                </h3>
              </div>
              <div className="space-y-2">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      style={{ borderWidth: "var(--border-width)" }}
                      className="ds-surface rounded-card border-solid border-foreground/15 bg-card overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs font-medium text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
                      >
                        <span>{tr(lang, item.q)}</span>
                        <LiveIcon
                          name={isOpen ? "minus" : "plus"}
                          size={14}
                          className="text-muted-foreground shrink-0"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3.5 text-xs text-muted-foreground leading-relaxed border-t border-border/40 pt-2.5">
                          {tr(lang, item.a)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Interactive Modal Dialog */}
      {dialogOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] bg-black/40 ds-overlay flex items-center justify-center p-4"
          tabIndex={-1}
          ref={(el) => el?.focus()}
          onKeyDown={(e) => {
            if (e.key === "Escape") setDialogOpen(false);
          }}
          onClick={() => setDialogOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{ borderWidth: "var(--border-width)" }}
            className="w-full max-w-md rounded-card border-solid border-foreground/15 bg-popover text-popover-foreground p-6 shadow-modal space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="ds-heading text-lg font-semibold">
                  {tr(lang, "Invite Collaborator")}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {trFormat(lang, "Send an invite to review {name} tokens.", {
                    name: config.systemName,
                  })}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setDialogOpen(false)}
                aria-label={tr(lang, "Close")}
              >
                <LiveIcon name="x" size={14} />
              </Button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="test-invite-email" className="text-xs font-medium text-foreground block">
                {tr(lang, "Email address")}
              </label>
              <Input id="test-invite-email" defaultValue="hello@carlosdamian.com" leadingIcon="mail" />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
              <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>
                {tr(lang, "Cancel")}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setDialogOpen(false);
                  toast.success(tr(lang, "Invitation sent"));
                }}
              >
                {tr(lang, "Send Invite")}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
