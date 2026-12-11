import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, ComponentDocCard } from "./DSShared";
import { LiveIcon } from "./LiveIcon";
import { cn } from "@/lib/utils";

const DEMO_TASKS = [
  { id: "DES-01", title: "Define 50–950 chromatic color scales", project: "Des Core", team: "Des Tokens", priority: 1, date: "Today", status: "active" },
  { id: "DES-02", title: "Document Display filter organism", project: "Des UI", team: "Des Labs", priority: 2, date: "Tomorrow", status: "active" },
  { id: "DES-03", title: "Export live DESIGN.md specification", project: "Des UI", team: "Des Labs", priority: 1, date: "Dec 12", status: "scheduled" },
];

export const DisplayOrganismDemo: React.FC<{ visibleIds: Set<string> }> = ({
  visibleIds,
}) => {
  const [open, setOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "cards" | "calendar" | "kanban">("list");
  const [showDateStrip, setShowDateStrip] = useState(true);
  const [sortBy, setSortBy] = useState<"priority" | "date" | "name">("priority");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [teamFilter, setTeamFilter] = useState<string>("all");

  if (!visibleIds.has("display")) return null;

  const hasFilters = projectFilter !== "all" || teamFilter !== "all";

  const visibleTasks = DEMO_TASKS.filter((t) => {
    if (projectFilter !== "all" && t.project !== projectFilter) return false;
    if (teamFilter !== "all" && t.team !== teamFilter) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === "priority") return a.priority - b.priority;
    if (sortBy === "name") return a.title.localeCompare(b.title);
    return a.id.localeCompare(b.id);
  });

  return (
    <ComponentDocCard id="display" name="Display">
      <div className="space-y-4 w-full max-w-xl">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="relative">
            <Button
              size="xs"
              variant="outline"
              onClick={() => setOpen((o) => !o)}
              className="gap-1.5"
            >
              <LiveIcon name="sliders" size={14} />
              <span>Display</span>
              {(hasFilters || showDateStrip) && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              )}
            </Button>

            {open && (
              <div className="mt-2 w-72 rounded-card border border-border bg-popover text-popover-foreground p-3.5 shadow-floating space-y-3.5 z-20 relative">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-foreground block">
                    Layout
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { value: "list", label: "List", icon: "list" },
                        { value: "cards", label: "Cards", icon: "grid" },
                        { value: "calendar", label: "Cal.", icon: "calendar" },
                        { value: "kanban", label: "Kanban", icon: "columns" },
                      ] as const
                    ).map((opt) => {
                      const active = viewMode === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setViewMode(opt.value)}
                          className={cn(
                            "flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-item border text-[11px] transition-colors cursor-pointer",
                            active
                              ? "bg-primary-soft border-primary-300 text-foreground font-medium"
                              : "bg-background border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted"
                          )}
                        >
                          <LiveIcon name={opt.icon} size={14} />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between py-2 border-y border-border/60">
                  <span className="text-xs font-medium text-foreground">
                    Date strip
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showDateStrip}
                    onClick={() => setShowDateStrip((s) => !s)}
                    className={`w-8 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                      showDateStrip ? "bg-primary" : "bg-accent"
                    }`}
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-full bg-background transition-transform ${
                        showDateStrip ? "translate-x-3.5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-muted-foreground block">
                    Sort by
                  </span>
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as "priority" | "date" | "name")
                      }
                      className="w-full h-8 pl-2.5 pr-7 rounded-control border border-input bg-background text-xs appearance-none cursor-pointer"
                    >
                      <option value="priority">Priority</option>
                      <option value="date">Date</option>
                      <option value="name">Name</option>
                    </select>
                    <LiveIcon
                      name="chevron-down"
                      size={14}
                      scaleWithSystem={false}
                      className="text-muted-foreground absolute right-2.5 top-2.5 pointer-events-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-border/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">
                      Filters
                    </span>
                    {hasFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setProjectFilter("all");
                          setTeamFilter("all");
                        }}
                        className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[11px] text-muted-foreground block">
                        Project
                      </span>
                      <div className="relative">
                        <select
                          value={projectFilter}
                          onChange={(e) => setProjectFilter(e.target.value)}
                          className="w-full h-8 pl-2.5 pr-6 rounded-control border border-input bg-background text-xs appearance-none cursor-pointer"
                        >
                          <option value="all">All</option>
                          <option value="Des Core">Des Core</option>
                          <option value="Des UI">Des UI</option>
                        </select>
                        <LiveIcon
                          name="chevron-down"
                          size={12}
                          scaleWithSystem={false}
                          className="text-muted-foreground absolute right-2 top-2.5 pointer-events-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] text-muted-foreground block">
                        Team
                      </span>
                      <div className="relative">
                        <select
                          value={teamFilter}
                          onChange={(e) => setTeamFilter(e.target.value)}
                          className="w-full h-8 pl-2.5 pr-6 rounded-control border border-input bg-background text-xs appearance-none cursor-pointer"
                        >
                          <option value="all">All</option>
                          <option value="Des Tokens">Des Tokens</option>
                          <option value="Des Labs">Des Labs</option>
                        </select>
                        <LiveIcon
                          name="chevron-down"
                          size={12}
                          scaleWithSystem={false}
                          className="text-muted-foreground absolute right-2 top-2.5 pointer-events-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Badge variant="muted">
            Active · {visibleTasks.length}
          </Badge>
        </div>

        {showDateStrip && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {["Mon 8", "Today · 9", "Wed 10", "Thu 11", "Fri 12"].map((d, i) => (
              <span
                key={d}
                className={cn(
                  "px-2.5 py-1 rounded-control text-[11px] font-medium whitespace-nowrap",
                  i === 1
                    ? "bg-primary-soft text-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {d}
              </span>
            ))}
          </div>
        )}

        <div
          className={
            viewMode === "cards" || viewMode === "kanban"
              ? "grid sm:grid-cols-3 gap-2.5"
              : "divide-y divide-border/50"
          }
        >
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              className={
                viewMode === "cards" || viewMode === "kanban"
                  ? "p-3 rounded-card bg-muted space-y-2 text-xs"
                  : "py-2.5 flex items-center justify-between gap-3 text-xs"
              }
            >
              <div className="flex items-center gap-2 min-w-0">
                <LiveIcon name="circle" size={14} className="text-muted-foreground" />
                <span className="font-medium text-foreground truncate">
                  {task.title}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted text-[11px] text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                  {task.project} · {task.team}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {task.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ComponentDocCard>
  );
};
