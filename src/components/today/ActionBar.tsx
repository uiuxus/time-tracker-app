import { Button } from "@/components/ui/button";

interface ActionBarProps {
  hasUnresolvedGaps: boolean;
  allConfirmed: boolean;
  onConfirm: () => void;
  onEditBeforeConfirming: () => void;
}

export default function ActionBar({
  hasUnresolvedGaps,
  allConfirmed,
  onConfirm,
  onEditBeforeConfirming,
}: ActionBarProps) {
  if (allConfirmed) {
    return (
      <div className="rounded-xl border bg-green-50 px-4 py-3 text-center text-sm text-green-700 font-medium">
        ✓ Day confirmed
      </div>
    );
  }

  return (
    <div className="fixed bottom-16 left-0 right-0 z-30">
      <div className="mx-auto max-w-lg px-4 pb-3 pt-2">
        <div className="rounded-xl border bg-background/95 p-3 shadow-lg backdrop-blur">
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onEditBeforeConfirming}
            >
              Edit before confirming
            </Button>
            <Button
              className="flex-1"
              onClick={onConfirm}
            >
              {hasUnresolvedGaps ? "Confirm All ⚠" : "Confirm All"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
