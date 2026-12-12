import React, { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge, Card } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

type ViewportMode = "desktop" | "mobile";

export const TestView: React.FC = () => {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [selectedRole, setSelectedRole] = useState("Designer");
  const [nameValue, setNameValue] = useState("Alex Morgan");
  const [emailValue, setEmailValue] = useState("alex@example.com");

  const isMobile = viewport === "mobile";

  return (
    <div className="space-y-6 pb-14">
      {/* Header + Desktop/Mobile Pill Tab */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1.5">
          <h1 className="ds-heading text-3xl font-bold tracking-tight text-foreground">
            Test
          </h1>
          <p className="text-sm text-muted-foreground max-w-xl">
            Minimalist website preview using your active design tokens in real time.
          </p>
        </div>

        {/* Pill Tab: Desktop / Mobile */}
        <div
          role="tablist"
          aria-label="Viewport preview"
          className="inline-flex items-center p-1 rounded-full bg-muted border border-border/60"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewport === "desktop"}
            onClick={() => setViewport("desktop")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer",
              viewport === "desktop"
                ? "bg-background text-foreground shadow-control"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LiveIcon name="monitor" size={13} scaleWithSystem={false} />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewport === "mobile"}
            onClick={() => setViewport("mobile")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer",
              viewport === "mobile"
                ? "bg-background text-foreground shadow-control"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LiveIcon name="smartphone" size={13} scaleWithSystem={false} />
            <span>Mobile</span>
          </button>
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
        <div className="space-y-8">
          {/* 1. Minimal Navbar */}
          <nav className="flex items-center justify-between gap-3 py-2 border-b border-border/60">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-control bg-primary text-primary-foreground flex items-center justify-center">
                <LiveIcon name="layers" size={14} scaleWithSystem={false} />
              </div>
              <span className="ds-heading text-sm font-semibold text-foreground">
                Atelier
              </span>
            </div>

            {!isMobile && (
              <div className="flex items-center gap-6 text-xs text-muted-foreground">
                <span className="text-foreground font-medium cursor-pointer">
                  Overview
                </span>
                <span className="hover:text-foreground transition-colors cursor-pointer">
                  Features
                </span>
                <span className="hover:text-foreground transition-colors cursor-pointer">
                  Pricing
                </span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toast.info("Action triggered")}
                className="h-8 px-3.5 rounded-control bg-primary text-primary-foreground text-xs font-medium shadow-control hover:opacity-90 transition-opacity cursor-pointer"
              >
                Get started
              </button>
            </div>
          </nav>

          {/* 2. Hero Section */}
          <section className="space-y-4 py-2">
            <Badge variant="soft">
              <LiveIcon name="sparkles" size={12} scaleWithSystem={false} />
              <span>Version 2.4 · Available now</span>
            </Badge>

            <h2
              className={cn(
                "ds-heading font-bold tracking-tight text-foreground leading-[1.12]",
                isMobile ? "text-2xl" : "text-4xl max-w-2xl"
              )}
            >
              Build clearer interfaces with less visual noise.
            </h2>

            <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => toast.success("Primary action clicked")}
                className="h-9 px-4 rounded-control bg-primary text-primary-foreground text-xs font-medium shadow-control hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Start free trial</span>
                <LiveIcon name="arrow-right" size={13} scaleWithSystem={false} />
              </button>
              <button
                type="button"
                onClick={() => toast.info("Secondary action clicked")}
                className="h-9 px-4 rounded-control border border-input bg-transparent text-foreground text-xs font-medium hover:bg-accent transition-colors cursor-pointer"
              >
                Read documentation
              </button>
            </div>
          </section>

          {/* 3. Alert Banner */}
          <div className="flex items-start gap-3 p-3.5 rounded-box bg-primary-soft/60 border border-border/70 text-xs">
            <LiveIcon
              name="info"
              size={15}
              scaleWithSystem={false}
              className="text-primary shrink-0 mt-0.5"
            />
            <div className="space-y-0.5">
              <p className="font-medium text-foreground">
                System tokens synced
              </p>
              <p className="text-muted-foreground">
                Colors, typography, radii, and borders on this page update live
                from your settings.
              </p>
            </div>
          </div>

          {/* 4. Feature / Metric Cards */}
          <section
            className={cn(
              "grid gap-4",
              isMobile ? "grid-cols-1" : "grid-cols-3"
            )}
          >
            {[
              {
                icon: "zap",
                label: "Performance",
                value: "99.4%",
                desc: "Ut enim ad minim veniam, quis nostrud exercitation.",
                progress: 88,
                badge: "Optimal",
              },
              {
                icon: "shield-check",
                label: "Reliability",
                value: "24/7",
                desc: "Duis aute irure dolor in reprehenderit in voluptate.",
                progress: 94,
                badge: "Verified",
              },
              {
                icon: "sliders",
                label: "Flexibility",
                value: "120+",
                desc: "Excepteur sint occaecat cupidatat non proident.",
                progress: 76,
                badge: "Modular",
              },
            ].map((item) => (
              <Card key={item.label} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 rounded-item bg-muted flex items-center justify-center text-foreground">
                    <LiveIcon
                      name={item.icon}
                      size={15}
                      scaleWithSystem={false}
                    />
                  </div>
                  <Badge variant="muted">{item.badge}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="ds-heading text-xl font-semibold text-foreground">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </Card>
            ))}
          </section>

          {/* 5. Form + Recent Activity */}
          <section
            className={cn(
              "grid gap-5",
              isMobile ? "grid-cols-1" : "grid-cols-2"
            )}
          >
            {/* Interactive Form Card */}
            <Card className="p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="ds-heading text-base font-semibold text-foreground">
                  Quick preferences
                </h3>
                <p className="text-xs text-muted-foreground">
                  Sample form controls with active input &amp; focus styles.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                    className="w-full h-9 px-3 rounded-control border border-input bg-foreground/[0.045] dark:bg-white/[0.06] text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={emailValue}
                    onChange={(e) => setEmailValue(e.target.value)}
                    className="w-full h-9 px-3 rounded-control border border-input bg-foreground/[0.045] dark:bg-white/[0.06] text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Role
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full h-9 px-3 rounded-control border border-input bg-foreground/[0.045] dark:bg-white/[0.06] text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-colors"
                  >
                    <option value="Designer">Designer</option>
                    <option value="Developer">Developer</option>
                    <option value="Product">Product</option>
                  </select>
                </div>

                {/* Switch */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-foreground">
                    Receive product updates
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={emailUpdates}
                    onClick={() => setEmailUpdates((v) => !v)}
                    className={cn(
                      "w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer",
                      emailUpdates ? "bg-primary" : "bg-muted"
                    )}
                  >
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                        emailUpdates ? "translate-x-4" : "translate-x-0"
                      )}
                    />
                  </button>
                </div>

                {/* Checkbox */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={acceptedTerms}
                  onClick={() => setAcceptedTerms((v) => !v)}
                  className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer text-left"
                >
                  <span
                    className={cn(
                      "h-4 w-4 rounded-item flex items-center justify-center shrink-0 transition-colors",
                      acceptedTerms
                        ? "bg-primary text-primary-foreground shadow-control"
                        : "border border-input bg-foreground/[0.045] dark:bg-white/[0.06]"
                    )}
                  >
                    {acceptedTerms && (
                      <LiveIcon name="check" size={11} scaleWithSystem={false} />
                    )}
                  </span>
                  <span>I agree to the terms and conditions</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toast.success(`Saved preferences for ${nameValue}`)
                  }
                  className="w-full h-9 rounded-control bg-primary text-primary-foreground text-xs font-medium shadow-control hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </Card>

            {/* Recent Activity / Table Card */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="ds-heading text-base font-semibold text-foreground">
                    Recent activity
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Sample list with avatars and status badges.
                  </p>
                </div>
                <Badge variant="soft">3 items</Badge>
              </div>

              <div className="divide-y divide-border/60">
                {[
                  {
                    initials: "AM",
                    name: "Alex Morgan",
                    action: "Updated layout tokens",
                    status: "Active",
                    time: "2m ago",
                  },
                  {
                    initials: "JL",
                    name: "Jamie Lee",
                    action: "Published component set",
                    status: "Synced",
                    time: "1h ago",
                  },
                  {
                    initials: "SR",
                    name: "Sam Rivera",
                    action: "Reviewed contrast pair",
                    status: "Pending",
                    time: "4h ago",
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-8 w-8 rounded-full bg-primary-soft text-foreground text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {row.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {row.action}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant="muted">{row.status}</Badge>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {row.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* 6. Minimal Footer */}
          <footer className="pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>© 2026 Atelier. Placeholder preview.</span>
            <div className="flex items-center gap-4">
              <span className="hover:text-foreground cursor-pointer">
                Privacy
              </span>
              <span className="hover:text-foreground cursor-pointer">
                Terms
              </span>
              <span className="hover:text-foreground cursor-pointer">
                Contact
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
