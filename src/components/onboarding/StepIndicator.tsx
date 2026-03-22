interface StepIndicatorProps {
  step: 1 | 2;
  total?: number;
}

export default function StepIndicator({ step, total = 2 }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-1.5 w-8 rounded-full transition-colors ${
            i < step ? "bg-foreground" : "bg-muted"
          }`}
        />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">
        Step {step} of {total}
      </span>
    </div>
  );
}
