import { startTransition } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectStepProps {
  title: string;
  description: string;
  tools: string[];
  /** If true, only one tool can be selected (single-select). Default: false (multi-select) */
  singleSelect?: boolean;
  onComplete: () => void;
}

export default function ConnectStep({
  title,
  description,
  tools,
  singleSelect = false,
  onComplete,
}: ConnectStepProps) {
  const [connected, setConnected] = useState<Set<string>>(new Set());

  function handleToggle(tool: string) {
    if (singleSelect) {
      // Single-select: connect and immediately advance
      setConnected(new Set([tool]));
      setTimeout(() => {
        startTransition(() => onComplete());
      }, 700);
      return;
    }
    setConnected((prev) => {
      const next = new Set(prev);
      if (next.has(tool)) {
        next.delete(tool);
      } else {
        next.add(tool);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="flex flex-col gap-3">
        {tools.map((tool) => {
          const isConnected = connected.has(tool);
          return (
            <button
              key={tool}
              type="button"
              onClick={() => handleToggle(tool)}
              className={cn(
                "relative flex h-12 w-full items-center gap-3 rounded-xl border px-4 text-left text-sm font-medium transition-colors",
                isConnected
                  ? "border-foreground/20 bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:bg-muted/50 hover:border-foreground/20"
              )}
            >
              <span className="flex-1">{tool}</span>
              {isConnected && (
                <span className="flex items-center gap-1 text-xs font-medium opacity-80">
                  <Check className="h-3.5 w-3.5" />
                  Connected
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
          onClick={() => startTransition(() => onComplete())}
        >
          Skip for now
        </button>

        {!singleSelect && (
          <Button
            disabled={connected.size === 0}
            onClick={() => startTransition(() => onComplete())}
          >
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}
