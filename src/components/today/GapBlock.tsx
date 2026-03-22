import type { TimeEntry } from "@/types";
import { cn } from "@/lib/utils";

interface GapBlockProps {
  entry: TimeEntry;
  onResolve: (id: string) => void;
}

export default function GapBlock({ entry, onResolve }: GapBlockProps) {
  const isIgnored = entry.state === "ignored";

  return (
    <button
      type="button"
      onClick={() => !isIgnored && onResolve(entry.id)}
      disabled={isIgnored}
      className={cn(
        "w-full rounded-xl border border-dashed px-4 py-3 text-left transition-colors",
        isIgnored
          ? "cursor-default border-border/40 bg-muted/30 opacity-50"
          : "stripe-bg border-amber-200 hover:border-amber-300 hover:bg-amber-50/50"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {entry.start}–{entry.end}
          </span>
          <span
            className={cn(
              "text-sm font-medium",
              isIgnored ? "text-muted-foreground" : "text-amber-700"
            )}
          >
            {isIgnored
              ? "Ignored"
              : `░ Unlogged — ${entry.durationMin ?? 0} min ░`}
          </span>
        </div>
        {!isIgnored && (
          <span className="text-xs text-amber-600 font-medium">Fill in →</span>
        )}
      </div>
    </button>
  );
}
