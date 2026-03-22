import { useState, useRef, useEffect, useCallback } from "react";
import { Plus, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { WeekProjectRow } from "./timesheetWeekData";

// Projects from connected integrations (Jira, Notion, Linear, etc.)
const SUGGESTED_PROJECTS = [
  { name: "Acme Corp",       subtitle: "Discovery call",      source: "Notion" },
  { name: "ClientB",         subtitle: "Build login screen",  source: "Jira"   },
  { name: "Internal",        subtitle: "Team sync",           source: "Linear" },
  { name: "Design System",   subtitle: "Component library",   source: "Notion" },
  { name: "Marketing Site",  subtitle: "Landing page copy",   source: "Jira"   },
  { name: "Mobile App",      subtitle: "iOS release prep",    source: "Linear" },
  { name: "Data Platform",   subtitle: "Pipeline monitoring", source: "Jira"   },
];

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
const MONTH_ABBR = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
] as const;

const EXPECTED_PER_DAY = 8;
const WORK_DAYS = 5;

function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: WORK_DAYS }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });
}

function fmtDayDate(date: Date): string {
  return `${MONTH_ABBR[date.getMonth()]} ${date.getDate()}`;
}

function fmtHours(h: number): string {
  if (h === 0) return "—";
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs}:${String(mins).padStart(2, "0")}`;
}

function fmtTotal(h: number): string {
  if (h === 0) return "0:00";
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs}:${String(mins).padStart(2, "0")}`;
}

interface NewRowDraft {
  projectName: string;
  subtitle: string;
  hours: string[];
}

const EMPTY_DRAFT: NewRowDraft = {
  projectName: "",
  subtitle: "",
  hours: Array(WORK_DAYS).fill(""),
};

interface Props {
  weekStart: Date;
  projects: WeekProjectRow[];
  onAddProject: (row: WeekProjectRow) => void;
  onUpdateHours: (projectId: string, dayIndex: number, value: number) => void;
  onRemoveProject: (projectId: string) => void;
}

export default function WeekTimesheetTable({ weekStart, projects, onAddProject, onUpdateHours, onRemoveProject }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState<NewRowDraft>(EMPTY_DRAFT);
  const [projectPopoverOpen, setProjectPopoverOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [popoverWidth, setPopoverWidth] = useState(0);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const projectAnchorRef = useRef<HTMLDivElement>(null);
  const firstHourInputRef = useRef<HTMLInputElement>(null);
  const [editingCell, setEditingCell] = useState<{ projectId: string; di: number } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Open the suggestions list as soon as the add-row mounts
  useEffect(() => {
    if (isAdding) {
      const id = setTimeout(() => setProjectPopoverOpen(true), 30);
      return () => clearTimeout(id);
    }
  }, [isAdding]);

  // Mirror the anchor div's exact pixel width into the popover
  const measureAnchor = useCallback(() => {
    if (projectAnchorRef.current) {
      setPopoverWidth(projectAnchorRef.current.getBoundingClientRect().width);
    }
  }, []);

  useEffect(() => {
    const el = projectAnchorRef.current;
    if (!el || !isAdding) return;
    measureAnchor();
    const ro = new ResizeObserver(measureAnchor);
    ro.observe(el);
    window.addEventListener("resize", measureAnchor);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureAnchor);
    };
  }, [isAdding, measureAnchor]);

  const filteredSuggestions = SUGGESTED_PROJECTS.filter((p) =>
    p.name.toLowerCase().includes(draft.projectName.toLowerCase())
  );

  const weekDates = getWeekDates(weekStart);

  const dayTotals = Array.from({ length: WORK_DAYS }, (_, di) =>
    projects.reduce((sum, p) => sum + (p.hours[di] ?? 0), 0)
  );
  const grandTotal = dayTotals.reduce((s, h) => s + h, 0);

  const totalUnlogged = Math.max(0, EXPECTED_PER_DAY * WORK_DAYS - grandTotal);
  const hasUnlogged = totalUnlogged > 0;
  // Per-day gaps are only shown when the week total is also short
  const unloggedPerDay = weekDates.map((_, i) =>
    hasUnlogged ? Math.max(0, EXPECTED_PER_DAY - dayTotals[i]) : 0
  );

  const draftHoursParsed = draft.hours.map((v) => {
    const n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  });

  function handleProjectSelect(name: string, subtitle: string) {
    setDraft((p) => ({ ...p, projectName: name, subtitle }));
    setProjectPopoverOpen(false);
    setHighlightedIndex(0);
    setTimeout(() => firstHourInputRef.current?.focus(), 50);
  }

  function handleSave() {
    if (!draft.projectName.trim()) return;
    onAddProject({
      id: `added-${Date.now()}`,
      projectName: draft.projectName.trim(),
      subtitle: draft.subtitle || undefined,
      hours: draftHoursParsed,
    });
    setIsAdding(false);
    setDraft(EMPTY_DRAFT);
  }

  function handleCancel() {
    setIsAdding(false);
    setDraft(EMPTY_DRAFT);
    setProjectPopoverOpen(false);
    setHighlightedIndex(0);
  }

  function startCellEdit(projectId: string, di: number, currentH: number) {
    setEditingCell({ projectId, di });
    setEditValue(currentH === 0 ? "" : String(currentH));
  }

  function commitCellEdit() {
    if (!editingCell) return;
    const n = parseFloat(editValue);
    onUpdateHours(editingCell.projectId, editingCell.di, isNaN(n) ? 0 : Math.max(0, n));
    setEditingCell(null);
    setEditValue("");
  }

  function cancelCellEdit() {
    setEditingCell(null);
    setEditValue("");
  }

  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm border-collapse min-w-[520px]">
        {/* ── Column sizing ──────────────────────────────────── */}
        <colgroup>
          <col className="w-48" />
          {Array(WORK_DAYS).fill(null).map((_, i) => (
            <col key={i} className="w-20" />
          ))}
          <col className="w-20" />
          <col />
        </colgroup>

        {/* ── Header ─────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-border">
            <th className="text-left text-xs font-medium text-muted-foreground py-2.5 pl-1 pr-4 uppercase tracking-wide">
              Project
            </th>
            {weekDates.map((date, i) => (
              <th
                key={i}
                className="text-center py-2.5 px-2 uppercase"
              >
                <div className="text-xs font-semibold text-foreground tracking-wide">
                  {DAY_LABELS[i]}
                </div>
                <div className="text-[11px] font-normal text-muted-foreground mt-0.5 tracking-normal normal-case">
                  {fmtDayDate(date)}
                </div>
              </th>
            ))}
            <th className="text-right text-xs font-medium text-muted-foreground py-2.5 pl-4 pr-1 uppercase tracking-wide">
              Total
            </th>
            <th className="w-8" />
          </tr>
        </thead>

        <tbody>
          {/* ── Day totals summary row ─────────────────────────── */}
          <tr className="border-b border-border bg-muted/40">
            <td className="py-2 pl-1 pr-4 text-xs font-medium text-muted-foreground">
              Day Total
            </td>
            {dayTotals.map((total, i) => (
              <td
                key={i}
                className={cn(
                  "text-center py-2 px-2 text-xs tabular-nums font-medium",
                  total === 0
                    ? "text-muted-foreground/40"
                    : "text-foreground"
                )}
              >
                {fmtTotal(total)}
              </td>
            ))}
            <td className="text-right py-2 pl-4 pr-1 text-xs font-bold tabular-nums text-foreground">
              {fmtTotal(grandTotal)}
            </td>
            <td />
          </tr>

          {/* ── Unlogged row ───────────────────────────────────── */}
          {hasUnlogged && (
            <tr className="border-b border-border/40">
              <td className="py-2 pl-1 pr-4 text-xs font-medium text-muted-foreground">
                ░ Unlogged
              </td>
              {unloggedPerDay.map((gap, i) => (
                <td
                  key={i}
                  className={cn(
                    "text-center py-2 px-2 text-xs tabular-nums",
                    gap > 0
                      ? "stripe-bg text-muted-foreground font-medium"
                      : "text-muted-foreground/30"
                  )}
                >
                  {gap > 0 ? fmtHours(gap) : ""}
                </td>
              ))}
              <td className="text-right py-2 pl-4 pr-1 text-xs font-semibold tabular-nums text-muted-foreground stripe-bg">
                {fmtHours(totalUnlogged)}
              </td>
              <td />
            </tr>
          )}

          {/* ── Project rows ───────────────────────────────────── */}
          {projects.map((project) => {
            const rowTotal = project.hours.reduce((s, h) => s + h, 0);
            return (
              <tr
                key={project.id}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors group"
              >
                <td className="py-3 pl-1 pr-4">
                  <div className="font-medium text-foreground leading-tight">
                    {project.projectName}
                  </div>
                  {project.subtitle && (
                    <div className="text-xs text-muted-foreground mt-0.5 leading-tight">
                      {project.subtitle}
                    </div>
                  )}
                </td>
                {project.hours.map((h, di) => {
                  const isEditingThis =
                    editingCell?.projectId === project.id && editingCell?.di === di;
                  return (
                    <td
                      key={di}
                      className={cn(
                        "text-center px-1 tabular-nums",
                        !isEditingThis && "cursor-pointer hover:bg-muted/40 transition-colors"
                      )}
                      onClick={() => !isEditingThis && startCellEdit(project.id, di, h)}
                    >
                      {isEditingThis ? (
                        <Input
                          autoFocus
                          inputMode="decimal"
                          className="h-7 w-full text-xs text-center px-1"
                          value={editValue}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={commitCellEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") { e.preventDefault(); commitCellEdit(); }
                            if (e.key === "Escape") cancelCellEdit();
                          }}
                        />
                      ) : (
                        <span
                          className={cn(
                            "block py-3",
                            h === 0
                              ? "text-muted-foreground/35"
                              : "text-foreground font-medium"
                          )}
                        >
                          {fmtHours(h)}
                        </span>
                      )}
                    </td>
                  );
                })}
                <td className="text-right py-3 pl-4 pr-1 tabular-nums font-semibold text-foreground">
                  {fmtTotal(rowTotal)}
                </td>
                <td className="py-3 pl-1 pr-1 w-px whitespace-nowrap">
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                    onClick={() => onRemoveProject(project.id)}
                    aria-label={`Remove ${project.projectName}`}
                  >
                    <X />
                  </Button>
                </td>
              </tr>
            );
          })}

          {/* ── Inline new-project row ─────────────────────────── */}
          {isAdding && (
            <tr className="border-b border-border/50">
              {/* Project search with suggestions */}
              <td className="py-2 pl-1 pr-2 align-middle">
                <Popover
                  open={projectPopoverOpen}
                  onOpenChange={(open) => {
                    // Let Radix open freely; block its auto-close — we close manually
                    if (open) setProjectPopoverOpen(true);
                  }}
                >
                  <PopoverAnchor asChild>
                    <div ref={projectAnchorRef} className="relative w-full">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      <Input
                        ref={projectInputRef}
                        autoFocus
                        autoComplete="off"
                        className="h-8 w-full pl-8 text-sm"
                        placeholder="Search by project name"
                        value={draft.projectName}
                        onChange={(e) => {
                          setDraft((p) => ({ ...p, projectName: e.target.value }));
                          setHighlightedIndex(0);
                          setProjectPopoverOpen(true);
                        }}
                        onFocus={() => setProjectPopoverOpen(true)}
                        onBlur={(e) => {
                          // Close only when focus moves outside both input and popover
                          const next = e.relatedTarget as HTMLElement | null;
                          if (!next || !next.closest('[data-slot="popover-content"]')) {
                            setTimeout(() => setProjectPopoverOpen(false), 150);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "ArrowDown") {
                            e.preventDefault();
                            setHighlightedIndex((i) =>
                              Math.min(i + 1, filteredSuggestions.length - 1)
                            );
                          } else if (e.key === "ArrowUp") {
                            e.preventDefault();
                            setHighlightedIndex((i) => Math.max(i - 1, 0));
                          } else if (e.key === "Enter") {
                            e.preventDefault();
                            if (projectPopoverOpen && filteredSuggestions.length > 0) {
                              const sel = filteredSuggestions[highlightedIndex] ?? filteredSuggestions[0];
                              handleProjectSelect(sel.name, sel.subtitle);
                            } else {
                              handleSave();
                            }
                          } else if (e.key === "Escape") {
                            setProjectPopoverOpen(false);
                          }
                        }}
                      />
                    </div>
                  </PopoverAnchor>
                  <PopoverContent
                    className="p-0"
                    style={popoverWidth ? { width: popoverWidth } : undefined}
                    align="start"
                    side="top"
                    sideOffset={6}
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onInteractOutside={(e) => e.preventDefault()}
                  >
                    {filteredSuggestions.length === 0 ? (
                      <p className="px-4 py-4 text-center text-sm text-muted-foreground">
                        No project found.
                      </p>
                    ) : (
                      <div className="py-1">
                        <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                          From your integrations
                        </p>
                        {filteredSuggestions.map((p, i) => (
                          <button
                            key={p.name}
                            type="button"
                            className={cn(
                              "grid w-full grid-cols-[1fr_auto] items-center gap-4 px-4 py-2 text-sm transition-colors",
                              i === highlightedIndex
                                ? "bg-accent"
                                : "hover:bg-muted/50",
                              draft.projectName === p.name && "font-semibold"
                            )}
                            onMouseEnter={() => setHighlightedIndex(i)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleProjectSelect(p.name, p.subtitle);
                            }}
                          >
                            <span className="truncate text-left text-foreground">
                              {p.name}
                            </span>
                            <Badge
                              variant="secondary"
                              className="justify-self-end text-[11px]"
                            >
                              {p.source}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
              </td>

              {/* Day inputs — one per working day */}
              {draft.hours.map((val, di) => (
                <td key={di} className="py-2 px-1 align-middle">
                  <Input
                    ref={di === 0 ? firstHourInputRef : undefined}
                    inputMode="decimal"
                    className="h-8 text-sm text-center tabular-nums px-1 placeholder:text-muted-foreground focus:placeholder:text-transparent"
                    placeholder="—"
                    value={val}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) =>
                      setDraft((p) => {
                        const h = [...p.hours];
                        h[di] = e.target.value;
                        return { ...p, hours: h };
                      })
                    }
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  />
                </td>
              ))}

              {/* Draft total — aligned with project row totals */}
              <td className="py-2 pl-4 pr-1 align-middle text-right tabular-nums font-semibold text-foreground text-sm">
                {fmtTotal(draftHoursParsed.reduce((s, h) => s + h, 0))}
              </td>
              {/* Cancel */}
              <td className="py-2 pl-1 pr-1 align-middle w-px whitespace-nowrap">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={handleCancel}
                  aria-label="Cancel"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X />
                </Button>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ── Add Project button ──────────────────────────────── */}
      {!isAdding && (
        <div className="pt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsAdding(true);
              // Input autofocuses via autoFocus, which triggers onFocus → opens popover
            }}
          >
            <Plus data-icon="inline-start" />
            Add Project
          </Button>
        </div>
      )}
    </div>
  );
}
