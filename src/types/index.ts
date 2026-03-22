export type EntryState =
  | "suggested"
  | "edited"
  | "confirmed"
  | "gap"
  | "break"
  | "ignored";

export interface TimeEntry {
  id: string;
  type: "suggested" | "gap";
  source?: string;
  start: string;
  end: string;
  project?: string;
  task?: string;
  description?: string;
  durationMin?: number;
  state: EntryState;
}

export interface TimesheetRow {
  id: string;
  date: string;
  project: string;
  task: string;
  description: string;
  hours: number;
}
