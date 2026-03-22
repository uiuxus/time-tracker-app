import { useState, startTransition } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";
import StepIndicator from "@/components/onboarding/StepIndicator";
import ConnectStep from "@/components/onboarding/ConnectStep";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

const STEP1_TOOLS = ["Google Calendar", "Outlook"];
const STEP2_TOOLS = ["Jira", "Linear", "Notion"];

type Step = 1 | 2 | "done";

export default function Onboarding() {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);

  if (state.hasCompletedOnboarding) {
    return <Navigate to="/" replace />;
  }

  function handleDone() {
    startTransition(() => {
      dispatch({ type: "SET_ONBOARDING_COMPLETE" });
      navigate("/");
    });
  }

  return (
    <div className="flex min-h-screen flex-col px-6 py-12">
      <div className="mx-auto w-full max-w-sm flex flex-col gap-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold tracking-tight">
            Time Tracker
          </span>
          {step !== "done" && <StepIndicator step={step} />}
        </div>

        {/* Step 1 — Calendar */}
        {step === 1 && (
          <ConnectStep
            title="Connect your calendar"
            description="We'll use your calendar to suggest time entries automatically."
            tools={STEP1_TOOLS}
            onComplete={() => setStep(2)}
          />
        )}

        {/* Step 2 — Task tool */}
        {step === 2 && (
          <ConnectStep
            title="Connect your task tool"
            description="We'll pull in your tasks to fill in what you were working on."
            tools={STEP2_TOOLS}
            onComplete={() => setStep("done")}
          />
        )}

        {/* Step 3 — All set */}
        {step === "done" && (
          <div className="flex flex-col items-center gap-6 py-8 text-center">
            <CheckCircle2
              className="h-16 w-16 text-green-500"
              strokeWidth={1.5}
            />
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold tracking-tight">
                You're all set!
              </h2>
              <p className="text-sm text-muted-foreground">
                Your integrations are connected. Time Tracker will now
                automatically pull your calendar events and tasks to help you
                log time effortlessly.
              </p>
            </div>
            <Button className="w-full mt-2" size="lg" onClick={handleDone}>
              Open Timesheet
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
