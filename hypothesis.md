# Hypotheses: Automatic Activity Detection

---

## H1 — Calendar is the highest-signal, lowest-friction source

**Hypothesis:** Calendar events alone can pre-fill 60–80% of a knowledge worker's billable day with sufficient accuracy for confirmation-only review.

**Basis:** Calendar events already contain `title + duration + attendees` — all three map directly to `project + task + duration`. Tools like Harvest, Timely, and Tempo already use this signal. For meeting-heavy roles (PMs, account managers, designers), a calendar-derived draft covers the majority of the workday with zero additional instrumentation. The remaining gap (deep work blocks) requires a second signal layer.

---

## H2 — Active tasks/tickets are the highest-accuracy signal for deep work

**Hypothesis:** If the user has an active task open in a PM tool (Jira, Linear, Notion), that task context should auto-populate during the time window when no calendar event is active.

**Basis:** Jira + Tempo already follow this model — logging is bound to tickets. The insight from research is that this works well for engineering orgs precisely because the ticket is the unit of work. The hypothesis is that surfacing the "most recently opened/updated task" during non-meeting windows is a better proxy for actual work than app/window tracking, because it carries semantic meaning (project + task name) rather than raw activity.

---

## H3 — App/window focus data is high-effort infrastructure for low added accuracy

**Hypothesis:** Desktop app/window tracking adds disproportionate technical complexity and user friction (requires installing a background agent) relative to the marginal accuracy improvement it provides over calendar + task signals combined.

**Basis:** Timely and Rize are the main tools using this — and both are described as "Apple-first" and expensive, suggesting the desktop agent model limits addressable market. Research also notes that browser activity becomes "a blob" even for Timely. App tracking is valuable for tools where calendar + tasks don't exist — but for a product that integrates both, it may not justify the overhead or the surveillance anxiety it risks triggering (30% of users already feel monitored).

---

## H4 — Communication signals (Slack, email) are best used as project-attribution hints, not time sources

**Hypothesis:** Messages and emails should not be treated as time entries themselves, but as weak signals to confirm project attribution when calendar or task context is ambiguous.

**Basis:** Tomwiser and EARLY use communication signals as context. Treating a Slack message as a logged time event conflates activity with intentional work — users will feel monitored for existing, not working. As a tie-breaker or project hint ("this message thread is about Project X, so this 30-minute window is likely Project X"), it's defensible. As a primary source, it crosses into surveillance territory.

---

## H5 — The end-of-day review window is the optimal confirmation moment

**Hypothesis:** A single end-of-day push notification with a pre-filled draft will produce higher completion rates than real-time prompts, because it minimizes context interruption while memory is still within the same-day accuracy window.

**Basis:** Research quantifies the decay curve — 66% accuracy for daily entry vs. 47% for weekly. Same-day is the threshold; going to next-day already degrades significantly. Real-time prompts are high-friction ("3–5 clicks minimum, interrupts flow state"). The confirmation model — user sees a draft, not a blank form — is validated by Timely and Harvest's "copy previous" as the highest-praise UX pattern.

---

## H6 — Gaps in detected activity should surface as explicit unknowns, not be silently dropped

**Hypothesis:** Time windows with no detected signal (no calendar event, no open task, no app activity) should be shown as explicit `[Unlogged — X minutes]` placeholders in the draft, not ignored — prompting the user to recall and fill in, rather than assume the day is complete.

**Basis:** Memory decay is the root cause of inaccuracy. If the system silently skips a 2-hour block, the user won't notice it's missing. Surfacing gaps as visible blanks converts the review step from passive approval into active gap-closing — matching the behavioral insight that the confirmation model works because it requires minimal cognition, not zero cognition.

---

## Signal Priority Stack

| Priority | Signal | Coverage | Why |
|---|---|---|---|
| 1 | Calendar events | Meetings, calls | High semantic value, zero instrumentation |
| 2 | Active tasks (PM tool) | Deep work blocks | Carries project/task naming, no agent needed |
| 3 | Communication context | Project attribution | Weak hint only — never creates entries alone |
| 4 | App/window activity | Unstructured work | High accuracy but high cost; optional power-user layer |
| 5 | GPS/location | Field workers only | Irrelevant for knowledge workers |

---

## Core Thesis

A product that integrates **calendar + tasks** can produce a usable pre-filled draft for most knowledge workers **without a desktop agent**, keeping the trust model clean and the installation barrier near-zero. App/window tracking becomes an optional power-user layer, not a requirement.

The product's core promise: logging as **confirmation**, not creation — active user time in the happy path under 2 minutes.
