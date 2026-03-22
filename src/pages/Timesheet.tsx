import WeekSection from "@/components/timesheet/WeekSection";
import { MOCK_WEEKS } from "@/components/timesheet/timesheetWeekData";
import NotificationBanner from "@/components/shared/NotificationBanner";

export default function Timesheet() {
  return (
    <div className="flex flex-col gap-6">
      {/* ── Page header ─────────────────────────────────────── */}
      <h1 className="text-lg font-semibold tracking-tight text-foreground">
        My Timesheets
      </h1>

      <NotificationBanner />

      {/* ── Legend ──────────────────────────────────────────── */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-full bg-emerald-400/70" />
          Complete week
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-full bg-amber-400/70" />
          Incomplete week
        </span>
      </div>

      {/* ── Week list ────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {MOCK_WEEKS.map((week) => (
          <WeekSection
            key={week.id}
            week={week}
            defaultOpen={week.isCurrentWeek}
          />
        ))}
      </div>
    </div>
  );
}
