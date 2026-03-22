export interface WeekProjectRow {
  id: string;
  projectName: string;
  subtitle?: string;
  /** hours[0] = Mon … hours[4] = Fri */
  hours: number[];
}

export interface WeekData {
  id: string;
  /** Short label shown in the header, e.g. "This Week" or "Mar 10 – Mar 14" */
  label: string;
  /** Always shown as secondary text next to the label */
  dateRange: string;
  isCurrentWeek: boolean;
  /** Monday of this work week */
  weekStart: Date;
  expectedHours: number;
  projects: WeekProjectRow[];
}

function monday(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day);
}

// Today: Wednesday Mar 18 2026
export const MOCK_WEEKS: WeekData[] = [
  {
    id: "w-2026-03-16",
    label: "This Week",
    dateRange: "Mar 16 – Mar 20",
    isCurrentWeek: true,
    weekStart: monday(2026, 3, 16),
    expectedHours: 40,
    projects: [
      {
        id: "w1-p1",
        projectName: "Acme Corp",
        subtitle: "Discovery call",
        hours: [1, 2, 1.5, 0, 0],
      },
      {
        id: "w1-p2",
        projectName: "ClientB",
        subtitle: "Build login screen",
        hours: [2, 2, 3, 0, 0],
      },
      {
        id: "w1-p3",
        projectName: "Internal",
        subtitle: "Team sync",
        hours: [0.5, 0.5, 0.5, 0, 0],
      },
    ],
  },
  {
    id: "w-2026-03-09",
    label: "Mar 9 – Mar 13",
    dateRange: "Mar 9 – Mar 13",
    isCurrentWeek: false,
    weekStart: monday(2026, 3, 9),
    expectedHours: 40,
    projects: [
      {
        id: "w2-p1",
        projectName: "Acme Corp",
        subtitle: "UX Review",
        hours: [2, 4, 4, 3, 3],
      },
      {
        id: "w2-p2",
        projectName: "ClientB",
        subtitle: "Code review",
        hours: [4, 2, 3, 4, 3],
      },
      {
        id: "w2-p3",
        projectName: "Internal",
        subtitle: "Admin",
        hours: [2, 2, 1, 2, 1],
      },
    ],
  },
  {
    id: "w-2026-03-02",
    label: "Mar 2 – Mar 6",
    dateRange: "Mar 2 – Mar 6",
    isCurrentWeek: false,
    weekStart: monday(2026, 3, 2),
    expectedHours: 40,
    projects: [
      {
        id: "w3-p1",
        projectName: "Acme Corp",
        subtitle: "Client presentation",
        hours: [2, 3, 2, 0, 0],
      },
      {
        id: "w3-p2",
        projectName: "ClientB",
        subtitle: "Sprint planning",
        hours: [2, 2, 4, 3, 2],
      },
      {
        id: "w3-p3",
        projectName: "Internal",
        subtitle: "Admin",
        hours: [1, 0, 0, 1, 0],
      },
    ],
  },
  {
    id: "w-2026-02-23",
    label: "Feb 23 – Feb 27",
    dateRange: "Feb 23 – Feb 27",
    isCurrentWeek: false,
    weekStart: monday(2026, 2, 23),
    expectedHours: 40,
    projects: [
      {
        id: "w4-p1",
        projectName: "Acme Corp",
        subtitle: "Onboarding copy",
        hours: [3, 3, 4, 4, 3],
      },
      {
        id: "w4-p2",
        projectName: "ClientB",
        subtitle: "Sprint planning",
        hours: [3, 3, 3, 3, 3],
      },
      {
        id: "w4-p3",
        projectName: "Internal",
        subtitle: "Monthly reporting",
        hours: [2, 2, 1, 2, 1],
      },
    ],
  },
];
