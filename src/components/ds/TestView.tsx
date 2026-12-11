import React, { useState } from "react";
import { LiveIcon } from "./LiveIcon";

export const TestView: React.FC = () => {
  const [toggleOn, setToggleOn] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "tokens" | "states">("overview");
  const [inputValue, setInputValue] = useState("");

  return (
    <div className="space-y-10 pb-12">
      <header className="space-y-2">
        <h1 className="ds-heading text-3xl font-bold tracking-tight text-foreground">
          Test
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Live preview of core UID components. Any change in typography, colors, borders, or surface depth updates this view in real time.
        </p>
      </header>

      {/* Buttons */}
      <section className="space-y-4">
        <h2 className="ds-heading text-base font-semibold text-foreground">
          Buttons
        </h2>
        <div className="p-6 rounded-card bg-card border border-border flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="h-9 px-4 rounded-control bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <LiveIcon name="sparkles" size={14} scaleWithSystem={false} />
            <span>Primary</span>
          </button>

          <button
            type="button"
            className="h-9 px-4 rounded-control bg-secondary text-secondary-foreground text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span>Secondary</span>
          </button>

          <button
            type="button"
            className="h-9 px-4 rounded-control border border-border bg-background text-foreground text-xs font-medium inline-flex items-center gap-2 hover:bg-accent transition-colors cursor-pointer"
          >
            <span>Outline</span>
          </button>

          <button
            type="button"
            className="h-9 px-4 rounded-control text-muted-foreground hover:text-foreground hover:bg-accent text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Ghost</span>
          </button>

          <button
            type="button"
            className="h-9 w-9 rounded-control border border-border bg-background text-foreground inline-flex items-center justify-center hover:bg-accent transition-colors cursor-pointer"
            aria-label="Icon button"
          >
            <LiveIcon name="plus" size={15} scaleWithSystem={false} />
          </button>
        </div>
      </section>

      {/* Cards */}
      <section className="space-y-4">
        <h2 className="ds-heading text-base font-semibold text-foreground">
          Cards
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-card bg-card border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-item bg-primary-soft text-foreground">
                Featured
              </span>
              <LiveIcon name="layers" size={15} className="text-muted-foreground" scaleWithSystem={false} />
            </div>
            <div className="space-y-1">
              <h3 className="ds-heading text-base font-semibold text-foreground">
                Standard Card
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Uses <code className="font-mono text-[11px]">bg-card</code>, <code className="font-mono text-[11px]">rounded-card</code>, and <code className="font-mono text-[11px]">border-border</code>.
              </p>
            </div>
            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                className="h-8 px-3 rounded-control bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
              >
                Action
              </button>
              <button
                type="button"
                className="h-8 px-3 rounded-control border border-border text-foreground text-xs font-medium hover:bg-accent transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>

          <div className="p-5 rounded-card bg-card border border-border flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Metrics
              </span>
              <div className="ds-heading text-2xl font-bold text-foreground">
                1,284
              </div>
              <p className="text-xs text-muted-foreground">
                Active design tokens synced
              </p>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div className="h-full w-2/3 rounded-full bg-primary" />
            </div>
          </div>
        </div>
      </section>

      {/* Form Controls & Navigation */}
      <section className="space-y-4">
        <h2 className="ds-heading text-base font-semibold text-foreground">
          Controls &amp; Inputs
        </h2>
        <div className="p-6 rounded-card bg-card border border-border space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground block">
                Text Input
              </label>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type something..."
                className="w-full h-9 px-3 rounded-control bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            <div className="flex items-center justify-between h-9 px-3 rounded-control bg-background border border-border">
              <span className="text-xs font-medium text-foreground">
                Live Sync
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={toggleOn}
                onClick={() => setToggleOn((v) => !v)}
                className={`relative h-5 w-9 rounded-full transition-colors cursor-pointer ${
                  toggleOn ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background transition-transform ${
                    toggleOn ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-box bg-muted w-fit">
            {(["overview", "tokens", "states"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-item text-xs font-medium capitalize transition-colors cursor-pointer ${
                  activeTab === tab
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
