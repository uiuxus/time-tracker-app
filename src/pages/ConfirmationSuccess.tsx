import { Navigate, useNavigate } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function ConfirmationSuccess() {
  const { state } = useAppContext();
  const navigate = useNavigate();
  const { entries } = state;

  const confirmedEntries = entries.filter((e) => e.state === "confirmed");

  if (confirmedEntries.length === 0) {
    return <Navigate to="/" replace />;
  }

  const totalMin = confirmedEntries.reduce((acc, e) => {
    const [sh, sm] = e.start.split(":").map(Number);
    const [eh, em] = e.end.split(":").map(Number);
    return acc + (eh * 60 + em) - (sh * 60 + sm);
  }, 0);

  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  const timeLabel =
    mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;

  const uniqueProjects = new Set(
    confirmedEntries.map((e) => e.project).filter(Boolean)
  ).size;

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <CheckCircle2
        className="h-20 w-20 text-green-500 animate-scale-in"
        strokeWidth={1.5}
      />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Day logged</h1>
        <p className="text-lg text-muted-foreground">{timeLabel} recorded</p>
      </div>

      <p className="text-sm text-muted-foreground">
        {confirmedEntries.length} {confirmedEntries.length === 1 ? "entry" : "entries"} ·{" "}
        {uniqueProjects} {uniqueProjects === 1 ? "project" : "projects"}
      </p>

      <div className="flex flex-col gap-2 w-full max-w-xs">
        <Button onClick={() => navigate("/timesheet")} className="w-full">
          View Timesheet
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          className="w-full"
        >
          Back to Today
        </Button>
      </div>
    </div>
  );
}
