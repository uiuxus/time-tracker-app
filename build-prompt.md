# Prompt — Generate Implementation Tasks for Time Tracker Demo App

You are a senior React engineer. I need you to create a complete, sequenced list of implementation tasks for a web application described below. Each task must be:
- Self-contained and completable independently
- Small enough to implement in one focused session (30–90 min)
- Ordered so each task builds on the previous one
- Specific enough that an engineer can start without asking clarifying questions

---

## Project Context

This is a **concept demo** — an interactive prototype of an AI-assisted time logging flow. No real backend, no real integrations. All data is hardcoded/mocked.

**Goal:** Demonstrate that logging feels like "confirmation, not creation" — a pre-filled daily draft reviewed once and confirmed in under 2 minutes.

**Stack:**
- Vite + React (TypeScript)
- shadcn/ui as the design system (use shadcn components everywhere possible)
- React Router v6 for routing
- No external state management library — use React context + useState/useReducer
- Tailwind CSS (comes with shadcn/ui)
- No backend, no API calls, no localStorage required

**Apply Vercel React best practices throughout:**
- No inline component definitions
- Use functional setState and derived state instead of effects where possible
- Use startTransition for non-urgent UI updates
- Avoid barrel imports — import shadcn components directly from their paths
- Hoist static data outside components

---

## Routes

| Route | Screen |
|---|---|
| `/onboarding` | Onboarding — connect signals (first visit only) |
| `/` | Today's Review — pre-filled draft |
| `/timesheet` | Timesheet Table — full log history |

After onboarding, persistent bottom nav (or top nav) shows: **Today** → `/` and **Timesheet** → `/timesheet`.

---

## Mock Data (seed this in a dedicated file — never inline it in components)

```ts
// Today's entries (loaded after onboarding "connect" is clicked)
[
  { id: "e1",   type: "suggested", source: "calendar", start: "09:00", end: "09:30", project: "Internal", task: "Team sync",             description: "Standup",            state: "suggested" },
  { id: "e2",   type: "suggested", source: "task",     start: "10:00", end: "12:00", project: "ClientB",  task: "Build login screen",     description: "",                   state: "suggested" },
  { id: "e3",   type: "suggested", source: "calendar", start: "12:00", end: "13:00", project: "Acme",     task: "Discovery call",         description: "Client call — Acme", state: "suggested" },
  { id: "e4",   type: "suggested", source: "task",     start: "13:00", end: "14:00", project: "Acme",     task: "Write onboarding copy",  description: "",                   state: "suggested" },
  { id: "e5",   type: "suggested", source: "calendar", start: "14:00", end: "15:30", project: "Acme",     task: "UX review",              description: "Design review",      state: "suggested" },
  { id: "gap1", type: "gap",       start: "15:30",     end: "17:00",  durationMin: 90,                                                                                        state: "gap" }
]

// Available projects and tasks (for dropdowns)
projects: ["Internal", "Acme", "ClientB"]
tasks: {
  Internal: ["Team sync", "Admin", "Internal meetings"],
  Acme:     ["Discovery call", "UX review", "Write onboarding copy", "Client presentation"],
  ClientB:  ["Build login screen", "Code review", "Sprint planning"]
}

// Timesheet history (past entries for /timesheet)
[
  { date: "2026-03-17", project: "Acme",     task: "Discovery call",        description: "Intro call",        hours: 1.0 },
  { date: "2026-03-17", project: "ClientB",  task: "Build login screen",    description: "",                  hours: 2.0 },
  { date: "2026-03-17", project: "Internal", task: "Team sync",             description: "Standup",           hours: 0.5 },
  { date: "2026-03-14", project: "Acme",     task: "UX review",             description: "Design review",     hours: 1.5 },
  { date: "2026-03-14", project: "Acme",     task: "Write onboarding copy", description: "",                  hours: 1.0 },
  { date: "2026-03-13", project: "ClientB",  task: "Code review",           description: "PR reviews",        hours: 2.5 },
  { date: "2026-03-13", project: "Internal", task: "Admin",                 description: "Monthly reporting", hours: 1.0 }
]
```

---

## Screens — Detailed Spec

### Screen 1 — Onboarding (`/onboarding`)
- Step indicator: Step 1 of 2 / Step 2 of 2
- Step 1: "Connect your calendar" — Google Calendar button + Outlook button + "Skip for now" link
  - Any button click → shows "Connected ✓" badge on that button → after short delay → advance to Step 2
- Step 2: "Connect your task tool" — Jira, Linear, Notion buttons + "Skip for now" link
  - Same visual behavior → any click → navigate to `/`
- All paths lead to the same Today's Review regardless of what was "connected"
- This screen is shown only once per session (use React state/context, no localStorage)

### Screen 2 — Today's Review (`/`)
- Top summary bar: today's date + "X h detected · Y min unlogged"
- Chronological entry list:
  - **Filled entry** row: time range | project chip (colored by project) | task label | duration | subtle "AI suggested" badge
    - Click → expands Entry Editor inline (Screen 4)
  - **Gap block** row: striped/muted appearance, "░ Unlogged — 45 min ░" label
    - Click → opens Gap Resolver (Screen 3, as a slide-up sheet or inline expand)
- Entry states: `suggested` (default) → `edited` (after user changes) → `confirmed` (after submit)
- Bottom action bar: [Confirm All] (primary) · [Edit before confirming] (secondary)
- Clicking [Confirm All] with an unresolved gap → warning dialog: "15:30–17:00 is still unlogged. Confirm anyway?" with [Yes, confirm] / [Go back and fill]
- Clicking [Confirm All] with no blocking gaps → navigate to Screen 5

### Screen 3 — Gap Resolver (sheet/inline panel)
- Header: "What were you doing? · 15:30 – 17:00"
- Quick-add chips: "Lunch / Break", last used project from today's entries, most recent task name
- Manual fields: Project (searchable select/combobox), Task (select filtered by project), Description (optional textarea)
- [Add Entry] CTA → replaces gap block with new entry in entry list, closes panel
- [Mark as Break] → logs as non-billable, closes panel (show entry with "Break" label, grey chip)
- [Ignore] → gap block becomes muted with "Ignored" label, no longer blocks confirm

### Screen 4 — Entry Editor (inline expand)
- Appears below the row on click
- Fields: Project (combobox), Task (select), Start time, End time, Description (optional)
- [Save] → collapses, row updates, state changes to `edited`
- [Delete entry] → removes row, time window reverts to a gap block

### Screen 5 — Confirmation Success
- Large success checkmark (use a shadcn-compatible icon or simple SVG)
- "Day logged — X h Y min recorded"
- Breakdown line: "N entries · N projects"
- [View Timesheet] → navigate to `/timesheet`
- [Back to Today] → navigate to `/` in read-only confirmed state

### Screen 6 — Timesheet Table (`/timesheet`)
- Filter bar: date range preset buttons (This week / Last week / This month) + project multi-select
- Table: Date · Project · Task · Description · Hours columns
- Row actions: [Edit] (opens inline edit) · [Delete]
- Footer row: total hours for current filter
- Empty state component when no entries match filter
- Default view: last 14 days, all projects

---

## Task Generation Instructions

Generate a sequenced task list using this structure for each task:

**Task N — [Short name]**
- **Goal:** one sentence
- **Files to create/edit:** list them
- **Acceptance criteria:** 3–5 bullet points (what "done" looks like)
- **shadcn components to use:** list specific ones (e.g. Sheet, Badge, Button, Combobox)
- **React best practice to apply:** reference 1–2 rules from the Vercel skill (e.g. `rerender-no-inline-components`, `bundle-barrel-imports`)

---

## Required Task Areas

Use these as grouping guidance — generate one or more tasks per area:

1. **Project scaffold** — Vite + React + TypeScript + shadcn/ui init, routing setup, folder structure
2. **Data layer** — mock data file, TypeScript types, AppContext (entry state + actions)
3. **Shared components** — persistent nav, layout wrapper, project color chip
4. **Screen 1** — Onboarding (step 1 + step 2)
5. **Screen 2** — Today's Review layout + entry list rendering
6. **Screen 4** — Entry Editor (inline expand)
7. **Screen 3** — Gap Resolver (sheet panel)
8. **Screen 2 logic** — Confirm All, warning dialog, state transitions
9. **Screen 5** — Confirmation success screen
10. **Screen 6** — Timesheet table + filters
11. **Polish** — responsive layout, empty states, transitions/animations, notification banner on `/` (simulated end-of-day reminder)

---

Each task must be implementable without touching tasks not yet done. The final sequence should allow someone to run the app in a browser after each task and see incremental progress.
