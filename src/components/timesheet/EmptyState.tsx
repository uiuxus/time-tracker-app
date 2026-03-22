import { FileX, ClipboardList } from "lucide-react";

interface EmptyStateProps {
  hasAnyRows: boolean;
}

export default function EmptyState({ hasAnyRows }: EmptyStateProps) {
  if (!hasAnyRows) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <ClipboardList className="h-10 w-10 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">
          No entries yet
        </p>
        <p className="text-xs text-muted-foreground/70">
          Log your first day from Today&apos;s view
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <FileX className="h-10 w-10 text-muted-foreground/40" />
      <p className="text-sm font-medium text-muted-foreground">
        No entries match your filter
      </p>
      <p className="text-xs text-muted-foreground/70">
        Try adjusting the date range or project filter
      </p>
    </div>
  );
}
