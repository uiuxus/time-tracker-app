# User Flow — Time Tracker App

Scope: concept demo — all screens are mockups with hardcoded data. No real integrations, no backend, no API calls.
Stack: Next.js + shadcn/ui, all data is static/mocked in code.
PRD deadline: March 20. Core flow only — no settings, no admin panel.

---

## Screens in Scope

| # | Screen | Hypothesis it tests |
|---|---|---|
| 1 | Onboarding — connect signals | H1, H2 |
| 2 | Today's Review — pre-filled draft | H1, H2, H5, H6 |
| 3 | Gap Resolver — fill unlogged blocks | H6 |
| 4 | Entry Editor — inline edit | H5 |
| 5 | Confirmation — success state | H5 |
| 6 | Timesheet Table — logged history | — |

---

## Screen 1 — Onboarding

**Entry point:** first visit (or `/onboarding` route)

**Purpose:** establish which signals the app can use; set expectations about what gets auto-detected.

**Layout:**
- Step indicator: 1 / 2
- Step 1: "Connect your calendar"
  - Google Calendar button — visual only, clicking immediately shows "Connected ✓" and advances
  - Outlook button — same visual behavior
  - "Skip for now" link → advances to step 2
- Step 2: "Connect your task tool"
  - Jira / Linear / Notion buttons — visual only, clicking immediately shows "Connected ✓" and advances
  - "Skip for now" link → advances to Today's Review
- No localStorage required — state lives in React only

**Transitions:**
- Any "connect" button or skip → redirect to Today's Review with pre-loaded mock data
- All paths lead to the same Today's Review state — the "connected" choice is cosmetic

**Note:** The connection buttons exist to communicate the concept (what signals the product would use), not to trigger real integrations. All data shown in the app is hardcoded.

---

## Screen 2 — Today's Review

**Entry point:** main route `/` after onboarding; also reached from notification banner

**Purpose:** show the pre-filled draft for today; let user confirm, edit, or fill gaps before logging.

**Layout:**
- Top bar: today's date + "X h detected · Y min unlogged" summary
- Entry list (chronological):
  - **Filled entry** (from calendar or task):
    - Time range | Project chip | Task label | Duration
    - Subtle "AI suggested" tag
    - Tap/click → opens inline Entry Editor (Screen 4)
  - **Gap block** (H6 — unlogged window):
    - Striped / muted row: "░ Unlogged — 45 min ░"
    - Tap/click → opens Gap Resolver (Screen 3)
- Bottom action bar:
  - [Confirm All] — primary CTA
  - [Edit before confirming] — secondary (scroll focus to first editable entry)

**Entry states:**
- `suggested` — AI pre-filled, not yet touched by user
- `edited` — user has modified it
- `gap` — no signal detected for this window
- `confirmed` — locked after submission

**Interaction rules:**
- Confirming with remaining gaps → warning modal: "X min still unlogged. Confirm anyway?"
  - [Yes, confirm] / [Go back and fill]
- All entries confirmed → transition to Screen 5

---

## Screen 3 — Gap Resolver

**Entry point:** tap on any gap block in Today's Review

**Purpose:** help the user quickly label an unlogged window without a blank form.

**Layout (slide-up panel or inline expand):**
- Header: "What were you doing? · [time range]"
- Quick-add chips (context-aware suggestions):
  - "Lunch / Break"
  - Last used project from today
  - Most recent task from connected tool
- Or: manual entry fields
  - Project — searchable dropdown
  - Task — dropdown filtered by selected project
  - Description — optional text field
- [Add Entry] CTA
- [Mark as Break] — logs as non-billable, closes panel
- [Ignore] — dismisses gap, marks it as acknowledged

**Transition:**
- On save → gap block replaced with new entry row in Today's Review
- On ignore → gap block becomes visually muted with "Ignored" label

---

## Screen 4 — Entry Editor

**Entry point:** tap on any filled entry in Today's Review

**Purpose:** let user correct AI-suggested data before confirming.

**Layout (inline expand below the row):**
- Project — searchable dropdown (required)
- Task — dropdown filtered by project (required)
- Start time / End time — time pickers
- Description — optional free text
- [Save] / [Delete entry]

**Interaction rules:**
- Editing any field changes entry state from `suggested` → `edited`
- Delete → entry removed, time window becomes a gap block
- Save → panel collapses, row updates in place

---

## Screen 5 — Confirmation Success

**Entry point:** after tapping [Confirm All] with no blocking gaps

**Purpose:** close the loop; reinforce that logging is done for the day.

**Layout:**
- Large checkmark or minimal success illustration
- "Day logged — X h Y min recorded"
- Breakdown: N entries · N projects
- [View Timesheet] → Screen 6
- [Back to Today] → returns to Today's Review in read-only confirmed state

---

## Screen 6 — Timesheet Table

**Entry point:** [View Timesheet] from confirmation, or nav item "Timesheet"

**Purpose:** show the full log history; allow post-confirmation edits.

**Layout:**
- Filter bar: date range picker | project filter | (week/month presets)
- Table columns: Date · Project · Task · Description · Hours
- Row actions: [Edit] (opens inline editor) · [Delete]
- Footer: total hours for current filter
- Empty state: "No entries yet — log your first day from Today's view"

**Pagination:** show last 30 days by default; load more on scroll.

---

## Navigation Structure

```
/onboarding          ← first visit only
/                    ← Today's Review (default view)
/timesheet           ← Timesheet Table
```

Persistent nav (visible after onboarding):
- "Today" tab → /
- "Timesheet" tab → /timesheet

No auth screen in prototype — session is local/mocked.

---

## Mock Data Spec

Seed data to load on "Connect calendar" in onboarding:

```
Events (today):
  09:00–09:30   "Standup"              → project: Internal / task: Team sync
  10:00–12:00   [no event]             → gap (2h)
  12:00–13:00   "Client call — Acme"   → project: Acme / task: Discovery call
  13:00–14:00   [no event]             → gap (1h)
  14:00–15:30   "Design review"        → project: Acme / task: UX review
  15:30–17:00   [no event]             → gap (1.5h)

Tasks (in progress, loaded from "task tool connect"):
  "Build login screen"    → project: ClientB
  "Write onboarding copy" → project: Acme
```

AI attribution logic (mocked):
- 10:00–12:00 gap → assign task "Build login screen" → project: ClientB
- 13:00–14:00 gap → assign task "Write onboarding copy" → project: Acme
- 15:30–17:00 gap → no task match → stays as unlogged gap

Result in Today's Review:
- 4 pre-filled entries (2 calendar, 2 task-inferred)
- 1 visible gap (15:30–17:00)

---

## Happy Path (linear)

```
Open app (first visit)
  → Onboarding: connect calendar + tasks (mocked)
  → Today's Review: 4 entries pre-filled, 1 gap visible
  → Tap gap → Gap Resolver → add entry or ignore
  → Edit one suggested entry (optional)
  → [Confirm All]
  → Success screen: "X h logged"
  → [View Timesheet] → see full table
```

Active user time target: under 2 minutes.

---

## Out of Scope for Demo

- Any real API calls or integrations (Google, Jira, Linear, Notion, Outlook)
- Real OAuth / authentication
- Real-time background detection
- Actual push notifications (simulated by a banner on page load)
- Multi-user / team views
- Export (CSV / PDF)
- Settings screen
- GPS / app tracking (H3 ruled out as out of scope)

All interaction in the demo is driven by hardcoded mock data. The goal is to communicate the concept and validate the UX flow — not to ship a working product.
