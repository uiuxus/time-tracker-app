import type { TimeEntry } from "@/types";

interface SummaryBarProps {
  entries: TimeEntry[];
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
});

export default function SummaryBar({ entries }: SummaryBarProps) {
  const today = DATE_FORMATTER.format(new Date());

  const detectedMin = entries
    .filter((e) => e.type === "suggested")
    .reduce((acc, e) => acc + timeToMinutes(e.end) - timeToMinutes(e.start), 0);

  const unloggedMin = entries
    .filter((e) => e.type === "gap" && e.state !== "ignored")
    .reduce((acc, e) => acc + (e.durationMin ?? 0), 0);

  const detectedH = Math.floor(detectedMin / 60);
  const detectedM = detectedMin % 60;
  const detectedLabel =
    detectedM > 0 ? `${detectedH}h ${detectedM}m` : `${detectedH}h`;

  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {today}
      </p>
      <p className="mt-0.5 text-sm font-medium text-foreground">
        {detectedLabel} detected
        {unloggedMin > 0 && (
          <span className="text-amber-600"> · {unloggedMin} min unlogged</span>
        )}
      </p>
    </div>
  );
}
