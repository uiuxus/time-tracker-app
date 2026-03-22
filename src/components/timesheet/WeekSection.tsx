import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import WeekTimesheetTable from "./WeekTimesheetTable";
import type { WeekData, WeekProjectRow } from "./timesheetWeekData";

function fmtH(h: number): string {
  if (h === 0) return "0h";
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}


interface Props {
  week: WeekData;
  defaultOpen?: boolean;
}

export default function WeekSection({ week, defaultOpen = false }: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [projects, setProjects] = useState<WeekProjectRow[]>(week.projects);

  const dayTotals = Array.from({ length: 5 }, (_, di) =>
    projects.reduce((sum, p) => sum + (p.hours[di] ?? 0), 0)
  );
  const totalTracked = dayTotals.reduce((s, h) => s + h, 0);
  const isComplete = totalTracked >= week.expectedHours;

  function handleAddProject(row: WeekProjectRow) {
    setProjects((prev) => [...prev, row]);
  }

  function handleUpdateHours(projectId: string, dayIndex: number, value: number) {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const updated = [...p.hours];
        updated[dayIndex] = value;
        return { ...p, hours: updated };
      })
    );
  }

  function handleRemoveProject(projectId: string) {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  }

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className={cn(
        "rounded-lg border bg-card transition-colors",
        !isComplete && "border-l-[3px] border-l-muted-foreground/40"
      )}
    >
      <CollapsibleTrigger
        className={cn(
          "w-full flex items-center gap-3 px-5 py-4 text-left rounded-t-lg transition-colors",
          "hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          !isOpen && "rounded-b-lg",
          !isComplete && "bg-muted/20 hover:bg-muted/30"
        )}
        aria-expanded={isOpen}
      >
        <span className="text-muted-foreground shrink-0 transition-transform duration-200">
          {isOpen ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </span>

        <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-foreground text-[15px] leading-none">
            {week.label}
          </span>
          <span className="text-xs text-muted-foreground font-normal">
            {week.dateRange}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-sm tabular-nums text-foreground">
            <span className="font-semibold">{fmtH(totalTracked)}</span>
            <span className="text-muted-foreground font-normal">
              {" "}/ {week.expectedHours}h
            </span>
          </span>

          <Badge
            variant="outline"
            className={cn(
              isComplete
                ? "border-success/40 bg-success text-success-foreground"
                : "border-warning/40 bg-warning text-warning-foreground"
            )}
          >
            {isComplete ? "Complete" : "Incomplete"}
          </Badge>
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="border-t border-border/60 px-5 pt-4 pb-5">
            <WeekTimesheetTable
              weekStart={week.weekStart}
              projects={projects}
              onAddProject={handleAddProject}
              onUpdateHours={handleUpdateHours}
              onRemoveProject={handleRemoveProject}
            />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
