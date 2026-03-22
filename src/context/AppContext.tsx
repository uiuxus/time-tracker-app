import { createContext, useContext, useReducer } from "react";
import type { ReactNode } from "react";
import type { AppState, AppAction, AppContextValue } from "./AppContext.types";
import { TODAY_ENTRIES, TIMESHEET_HISTORY } from "@/data/mockData";
import type { TimeEntry } from "@/types";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

const initialState: AppState = {
  entries: TODAY_ENTRIES,
  timesheetRows: TIMESHEET_HISTORY,
  hasCompletedOnboarding: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_ONBOARDING_COMPLETE":
      return { ...state, hasCompletedOnboarding: true };

    case "UPDATE_ENTRY":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.payload.id
            ? { ...e, ...action.payload.changes, state: "edited" }
            : e
        ),
      };

    case "DELETE_ENTRY": {
      const target = state.entries.find((e) => e.id === action.payload.id);
      if (!target) return state;
      const gap: TimeEntry = {
        id: `gap-${target.id}`,
        type: "gap",
        start: target.start,
        end: target.end,
        durationMin:
          timeToMinutes(target.end) - timeToMinutes(target.start),
        state: "gap",
      };
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.payload.id ? gap : e
        ),
      };
    }

    case "ADD_ENTRY": {
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.payload.gapId ? action.payload.entry : e
        ),
      };
    }

    case "IGNORE_GAP":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.payload.id ? { ...e, state: "ignored" } : e
        ),
      };

    case "CONFIRM_ALL":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.type === "suggested" || e.state === "edited" || e.state === "suggested"
            ? { ...e, state: "confirmed" }
            : e
        ),
      };

    case "DELETE_TIMESHEET_ROW":
      return {
        ...state,
        timesheetRows: state.timesheetRows.filter(
          (r) => r.id !== action.payload.id
        ),
      };

    case "UPDATE_TIMESHEET_ROW":
      return {
        ...state,
        timesheetRows: state.timesheetRows.map((r) =>
          r.id === action.payload.id
            ? { ...r, ...action.payload.changes }
            : r
        ),
      };

    case "ADD_TIMESHEET_ROW":
      return {
        ...state,
        timesheetRows: [action.payload.row, ...state.timesheetRows],
      };

    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return ctx;
}
