import type { TimeEntry } from "@/types";
import { Badge } from "@/components/ui/badge";
import ProjectChip from "@/components/shared/ProjectChip";
import { cn } from "@/lib/utils";

interface EntryRowProps {
  entry: TimeEntry;
  isExpanded: boolean;
  onEdit: (id: string) => void;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

const stateStyles: Record<string, string> = {
  confirmed: "border-border bg-muted/40",
  edited: "border-border bg-muted/20",
  suggested: "border-border bg-card",
};

export default function EntryRow({ entry, isExpanded, onEdit }: EntryRowProps) {
  const durationMin =
    timeToMinutes(entry.end) - timeToMinutes(entry.start);
  const durationLabel =
    durationMin >= 60
      ? `${Math.floor(durationMin / 60)}h${durationMin % 60 > 0 ? ` ${durationMin % 60}m` : ""}`
      : `${durationMin}m`;

  return (
    <button
      type="button"
      onClick={() => onEdit(entry.id)}
      className={cn(
        "w-full rounded-xl border px-4 py-3 text-left transition-colors hover:bg-accent/50",
        stateStyles[entry.state] ?? "border-border bg-card",
        isExpanded && "rounded-b-none border-b-0"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {entry.start}–{entry.end}
            </span>
            {entry.project && <ProjectChip project={entry.project} />}
          </div>
          <span className="truncate text-sm font-medium text-foreground">
            {entry.task}
          </span>
          {entry.description && (
            <span className="text-xs text-muted-foreground truncate">
              {entry.description}
            </span>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {durationLabel}
          </span>
          {entry.state === "suggested" && (
            <Badge variant="secondary">AI suggested</Badge>
          )}
          {entry.state === "confirmed" && (
            <Badge variant="outline">Confirmed</Badge>
          )}
        </div>
      </div>
    </button>
  );
}
