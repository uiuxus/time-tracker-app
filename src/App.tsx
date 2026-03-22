import { Routes, Route, Navigate } from "react-router-dom";
import Onboarding from "@/pages/Onboarding";
import Timesheet from "@/pages/Timesheet";
import AppLayout from "@/components/layout/AppLayout";

export default function App() {
  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Timesheet />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
