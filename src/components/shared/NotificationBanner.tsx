import { useState } from "react";
import { Bell, X } from "lucide-react";
import { Alert, AlertTitle, AlertAction } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function NotificationBanner() {
  const [dismissed, setDismissed] = useState(false);

  return dismissed ? null : (
    <Alert className="bg-warning/40 border-warning/50 text-warning-foreground [&>svg]:text-warning-foreground">
      <Bell />
      <AlertTitle>It&apos;s 5:00 PM — time to review your day</AlertTitle>
      <AlertAction>
        <Button
          size="icon-xs"
          variant="ghost"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
        >
          <X />
        </Button>
      </AlertAction>
    </Alert>
  );
}
