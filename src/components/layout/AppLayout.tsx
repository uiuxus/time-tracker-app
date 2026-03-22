import { Outlet, Navigate } from "react-router-dom";
import { useAppContext } from "@/context/AppContext";

export default function AppLayout() {
  const { state } = useAppContext();

  if (!state.hasCompletedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-5xl px-4 pb-8 pt-4">
        <Outlet />
      </main>
    </div>
  );
}
