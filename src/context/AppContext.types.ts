import type { TimeEntry, TimesheetRow } from "@/types";

export interface AppState {
  entries: TimeEntry[];
  timesheetRows: TimesheetRow[];
  hasCompletedOnboarding: boolean;
}

export type AppAction =
  | { type: "SET_ONBOARDING_COMPLETE" }
  | { type: "UPDATE_ENTRY"; payload: { id: string; changes: Partial<TimeEntry> } }
  | { type: "DELETE_ENTRY"; payload: { id: string } }
  | { type: "ADD_ENTRY"; payload: { gapId: string; entry: TimeEntry } }
  | { type: "IGNORE_GAP"; payload: { id: string } }
  | { type: "CONFIRM_ALL" }
  | { type: "DELETE_TIMESHEET_ROW"; payload: { id: string } }
  | { type: "UPDATE_TIMESHEET_ROW"; payload: { id: string; changes: Partial<TimesheetRow> } }
  | { type: "ADD_TIMESHEET_ROW"; payload: { row: TimesheetRow } };

export interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
