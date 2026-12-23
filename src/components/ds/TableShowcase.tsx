import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge, ComponentDocCard, PlaygroundCheck, PlaygroundSelect } from "./DSShared";
import { LiveIcon } from "./LiveIcon";

interface TableRowItem {
  id: string;
  workspace: string;
  method: string;
  status: "Active" | "In Review" | "Paused";
  tokens: number;
}

const INITIAL_ROWS: TableRowItem[] = [
  { id: "DES-01", workspace: "Des Core", method: "Credit Card", status: "Active", tokens: 4200 },
  { id: "DES-02", workspace: "Des Cloud", method: "Wire Transfer", status: "In Review", tokens: 8950 },
  { id: "DES-03", workspace: "Des Labs", method: "PayPal", status: "Active", tokens: 2600 },
  { id: "DES-04", workspace: "Des Systems", method: "Credit Card", status: "Active", tokens: 12400 },
  { id: "DES-05", workspace: "Des Studio", method: "ACH Direct", status: "Paused", tokens: 1850 },
  { id: "DES-06", workspace: "Des Mobile", method: "Credit Card", status: "In Review", tokens: 6300 },
];

export const TableShowcase: React.FC = () => {
  const [variant, setVariant] = useState<"basic" | "striped" | "data-table">("basic");
  const [withSelection, setWithSelection] = useState(false);
  const [withSearch, setWithSearch] = useState(false);
  const [withColumns, setWithColumns] = useState(false);
  const [withPagination, setWithPagination] = useState(false);
  const [withFooter, setWithFooter] = useState(true);

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"workspace" | "tokens">("tokens");
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(["DES-01"]);
  const [page, setPage] = useState(1);
  const pageSize = 4;

  const [colsOpen, setColsOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    method: true,
    status: true,
    tokens: true,
  });
  const [openMenuRowId, setOpenMenuRowId] = useState<string | null>(null);

  const colsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (colsRef.current && !colsRef.current.contains(target)) {
        setColsOpen(false);
      }
      if (tableRef.current && !tableRef.current.contains(target)) {
        setOpenMenuRowId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setColsOpen(false);
        setOpenMenuRowId(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_ROWS.filter(
      (r) =>
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.workspace.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q)
    ).sort((a, b) => {
      const cmp =
        sortBy === "tokens"
          ? a.tokens - b.tokens
          : a.workspace.localeCompare(b.workspace);
      return sortAsc ? cmp : -cmp;
    });
  }, [query, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const displayedRows = withPagination
    ? filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filteredRows.slice(0, 4);

  const allDisplayedSelected =
    displayedRows.length > 0 &&
    displayedRows.every((r) => selectedIds.includes(r.id));

  const toggleAll = () => {
    if (allDisplayedSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !displayedRows.some((r) => r.id === id))
      );
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...displayedRows.map((r) => r.id)]))
      );
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSort = (column: "workspace" | "tokens") => {
    if (sortBy === column) {
      setSortAsc((s) => !s);
    } else {
      setSortBy(column);
      setSortAsc(true);
    }
  };

  const totalTokens = displayedRows.reduce((sum, r) => sum + r.tokens, 0);

  return (
    <ComponentDocCard
      id="table"
      name="Table"
      toolbar={
        <>
          <PlaygroundSelect
            label="Variant"
            value={variant}
            options={[
              { value: "basic", label: "Basic" },
              { value: "striped", label: "Striped" },
              { value: "data-table", label: "Data Table" },
            ]}
            onChange={(v) => {
              const next = v as typeof variant;
              setVariant(next);
              const isData = next === "data-table";
              setWithSelection(isData);
              setWithSearch(isData);
              setWithColumns(isData);
              setWithPagination(isData);
            }}
          />
          <div className="flex flex-wrap items-center gap-3.5 ml-auto">
            <PlaygroundCheck
              label="Selection"
              checked={withSelection}
              onChange={setWithSelection}
            />
            <PlaygroundCheck
              label="Search"
              checked={withSearch}
              onChange={(v) => {
                setWithSearch(v);
                setPage(1);
              }}
            />
            <PlaygroundCheck
              label="Columns"
              checked={withColumns}
              onChange={setWithColumns}
            />
            <PlaygroundCheck
              label="Footer"
              checked={withFooter}
              onChange={setWithFooter}
            />
            <PlaygroundCheck
              label="Pagination"
              checked={withPagination}
              onChange={setWithPagination}
            />
          </div>
        </>
      }
    >
      <div ref={tableRef} className="space-y-3 text-xs w-full max-w-2xl">
        {(withSearch || withColumns) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {withSearch ? (
              <div className="relative">
                <LiveIcon
                  name="search"
                  size={13}
                  className="text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter workspaces..."
                  style={{
                    borderWidth: "var(--control-border-width)",
                    backgroundColor: "var(--input-bg)",
                  }}
                  className="h-8 pl-8 pr-7 rounded-control border-solid border-foreground/15 text-xs text-foreground placeholder:text-muted-foreground w-56 focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => {
                      setQuery("");
                      setPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <LiveIcon name="x" size={13} />
                  </button>
                )}
              </div>
            ) : (
              <div />
            )}

            {withColumns && (
              <div ref={colsRef} className="relative">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setColsOpen((o) => !o)}
                >
                  <LiveIcon name="sliders" size={13} />
                  Columns
                  <LiveIcon name="chevron-down" size={12} />
                </Button>
                {colsOpen && (
                  <div
                    style={{ borderWidth: "var(--border-width)" }}
                    className="absolute right-0 top-full mt-1.5 z-30 w-44 rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 shadow-elevated p-1.5 space-y-0.5"
                  >
                    {(
                      [
                        { key: "method", label: "Method" },
                        { key: "status", label: "Status" },
                        { key: "tokens", label: "Tokens" },
                      ] as const
                    ).map((col) => {
                      const active = visibleCols[col.key];
                      return (
                        <button
                          key={col.key}
                          type="button"
                          onClick={() =>
                            setVisibleCols((prev) => ({
                              ...prev,
                              [col.key]: !prev[col.key],
                            }))
                          }
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-control text-xs text-left hover:bg-muted/70 transition-colors cursor-pointer"
                        >
                          <span className="w-3.5 inline-flex items-center justify-center">
                            {active && <LiveIcon name="check" size={12} />}
                          </span>
                          <span>{col.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div
          className={cn(
            "ds-table-container rounded-box",
            openMenuRowId ? "overflow-visible" : "overflow-x-auto"
          )}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="ds-table-row ds-table-header text-[11px] text-muted-foreground">
                {withSelection && (
                  <th className="py-2.5 px-3 w-9">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={allDisplayedSelected}
                      aria-label="Select all rows"
                      onClick={toggleAll}
                      style={{
                        borderWidth: "var(--control-border-width)",
                        borderRadius: "min(var(--radius), 5px)",
                      }}
                      className={cn(
                        "h-4 w-4 border-solid inline-flex items-center justify-center transition-colors cursor-pointer",
                        allDisplayedSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-foreground/25 bg-background"
                      )}
                    >
                      {allDisplayedSelected && <LiveIcon name="check" size={11} />}
                    </button>
                  </th>
                )}
                <th className="py-2.5 px-3 font-medium">ID</th>
                <th className="py-2.5 px-3 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort("workspace")}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
                  >
                    <span>Workspace</span>
                    <LiveIcon
                      name={sortBy === "workspace" ? (sortAsc ? "arrow-up" : "arrow-down") : "arrow-up-down"}
                      size={12}
                    />
                  </button>
                </th>
                {visibleCols.method && (
                  <th className="py-2.5 px-3 font-medium">Method</th>
                )}
                {visibleCols.status && (
                  <th className="py-2.5 px-3 font-medium">Status</th>
                )}
                {visibleCols.tokens && (
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("tokens")}
                      className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer ml-auto"
                    >
                      <span>Tokens</span>
                      <LiveIcon
                        name={sortBy === "tokens" ? (sortAsc ? "arrow-up" : "arrow-down") : "arrow-up-down"}
                        size={12}
                      />
                    </button>
                  </th>
                )}
                <th className="py-2.5 px-3 w-9" />
              </tr>
            </thead>
            <tbody>
              {displayedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 px-3 text-center text-muted-foreground"
                  >
                    No results found.
                  </td>
                </tr>
              ) : (
                displayedRows.map((row, idx) => {
                  const selected = selectedIds.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      data-state={selected ? "selected" : undefined}
                      className={cn(
                        "ds-table-row transition-colors",
                        selected
                          ? "bg-primary/[0.06]"
                          : variant === "striped" && idx % 2 === 1
                          ? "bg-muted/35 hover:bg-muted/55"
                          : "hover:bg-muted/40"
                      )}
                    >
                      {withSelection && (
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={selected}
                            aria-label={`Select ${row.workspace}`}
                            onClick={() => toggleRow(row.id)}
                            style={{
                              borderWidth: "var(--control-border-width)",
                              borderRadius: "min(var(--radius), 5px)",
                            }}
                            className={cn(
                              "h-4 w-4 border-solid inline-flex items-center justify-center transition-colors cursor-pointer",
                              selected
                                ? "bg-primary border-primary text-primary-foreground"
                                : "border-foreground/25 bg-background"
                            )}
                          >
                            {selected && <LiveIcon name="check" size={11} />}
                          </button>
                        </td>
                      )}
                      <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">
                        {row.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-foreground">
                        {row.workspace}
                      </td>
                      {visibleCols.method && (
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {row.method}
                        </td>
                      )}
                      {visibleCols.status && (
                        <td className="py-2.5 px-3">
                          <Badge
                            variant={
                              row.status === "Active"
                                ? "secondary"
                                : row.status === "In Review"
                                ? "muted"
                                : "outline"
                            }
                          >
                            {row.status}
                          </Badge>
                        </td>
                      )}
                      {visibleCols.tokens && (
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium">
                          {row.tokens.toLocaleString("en-US")}
                        </td>
                      )}
                      <td className="py-2.5 px-3 text-right relative">
                        <button
                          type="button"
                          aria-label={`Actions for ${row.workspace}`}
                          onClick={() =>
                            setOpenMenuRowId((cur) => (cur === row.id ? null : row.id))
                          }
                          className="h-6 w-6 rounded-control inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        >
                          <LiveIcon name="more-horizontal" size={14} />
                        </button>
                        {openMenuRowId === row.id && (
                          <div
                            style={{ borderWidth: "var(--border-width)" }}
                            className={cn(
                              "absolute right-3 z-30 w-40 rounded-card bg-popover text-popover-foreground border-solid border-foreground/15 shadow-elevated p-1 text-left",
                              idx >= displayedRows.length - 2
                                ? "bottom-full mb-1"
                                : "top-full mt-0.5"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(row.id);
                                toast.success(`Copied ${row.id}`);
                                setOpenMenuRowId(null);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-control text-xs hover:bg-muted/70 transition-colors cursor-pointer text-left"
                            >
                              Copy workspace ID
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toast.info(`${row.workspace} · ${row.tokens.toLocaleString("en-US")} tokens`);
                                setOpenMenuRowId(null);
                              }}
                              className="w-full px-2.5 py-1.5 rounded-control text-xs hover:bg-muted/70 transition-colors cursor-pointer text-left"
                            >
                              View details
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {withFooter && visibleCols.tokens && (
              <tfoot>
                <tr className="ds-table-header font-medium border-t border-border/70">
                  <td
                    colSpan={
                      2 +
                      (withSelection ? 1 : 0) +
                      (visibleCols.method ? 1 : 0) +
                      (visibleCols.status ? 1 : 0)
                    }
                    className="py-2.5 px-3 text-foreground"
                  >
                    Total
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-foreground">
                    {totalTokens.toLocaleString("en-US")}
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {(withSelection || withPagination) && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {withSelection
                ? `${selectedIds.length} of ${filteredRows.length} row(s) selected.`
                : `${filteredRows.length} total row(s).`}
            </span>
            {withPagination && (
              <div className="flex items-center gap-2">
                <span className="tabular-nums">
                  Page {safePage} of {totalPages}
                </span>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </ComponentDocCard>
  );
};
