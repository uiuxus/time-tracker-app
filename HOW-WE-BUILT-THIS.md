# How We Built This App — Step by Step

A complete walkthrough of building the Time Tracker prototype using Cursor AI, from blank folder to working interactive app.

---

## Overview

The app is a concept demo — an AI-assisted time logging flow that turns timesheet entry from a creation act into a confirmation act. No backend, no real integrations, all data hardcoded. The goal was to build a convincing, interactive prototype in under 20 working hours.

**Stack:** Vite + React + TypeScript + shadcn/ui + React Router v6

---

## Step 1 — Start With the Problem, Not the Code

Before opening Cursor, we did the research. The PRD gave us a business problem:

> Employees fill out timesheets with delays or retroactively. This distorts financial reporting and client billing.

We wrote `analysis.md` — a full market landscape covering Toggl, Clockify, Timely, Harvest, Hubstaff, Jira + Tempo. Key finding: **40% of employees still don't fill timesheets accurately**, and the problem is behavioral, not technical. The only pattern that consistently works is the "confirmation model" — show the user a pre-filled draft, not a blank form.

We wrote `hypothesis.md` — six specific hypotheses about automatic activity detection (calendar signals, task tool signals, app/window tracking, communication context, end-of-day review timing, and explicit gap surfacing). This gave us a testable scope.

We wrote `userflow.md` — the full screen-by-screen flow (Onboarding → Today's Review → Gap Resolver → Entry Editor → Confirmation → Timesheet) with interaction rules, transition logic, and mock data spec.

**Why this matters:** Writing docs first gives the AI agent precise, unambiguous instructions. Vague prompts produce vague code.

---

## Step 2 — Open a New Cursor Window for Each Major Phase

This is important and specific to how Cursor works.

Cursor agents have a **context window** — a limit on how much conversation history, code, and instructions they can hold at once. When a context window gets too full, the agent starts "forgetting" earlier decisions, losing track of the codebase structure, and making inconsistent choices.

The solution: **start a fresh Cursor window (new agent session) for each major phase.**

In this project, we used separate windows for:

- **Research and planning** — writing analysis, hypotheses, user flow
- **Build prompt generation** — producing the sequenced task list
- **Implementation** — building the actual app, screen by screen

Each new window starts with a clean context. You paste in only what the agent needs for that phase — not everything from all previous sessions. This keeps the agent focused and prevents context poisoning from earlier conversations.

> **Rule of thumb:** If you're switching from "figuring out what to build" to "building it," open a new window.

---

## Step 3 — Add Skills Before Starting Any Work

Skills are pre-written instruction sets that tell the agent how to use specific tools and follow specific standards. We installed two skills that shaped every line of code in this project.

### Skill 1 — shadcn/ui

**Path:** `.agents/skills/shadcn/SKILL.md`

This skill connects Cursor to the shadcn design system. It teaches the agent:

- How to use the `npx shadcn@latest` CLI to add components
- The correct component composition patterns (e.g. `CardHeader`/`CardTitle`/`CardContent` together, never dump everything into `CardContent`)
- Styling rules: semantic color tokens only (`bg-primary`, `text-muted-foreground`), never raw Tailwind colors like `bg-blue-500`
- Form layout: `FieldGroup` + `Field`, not raw `div` + `Label`
- How to run `npx shadcn@latest docs <component>` to fetch live documentation before using any component

Without this skill, the agent uses shadcn components incorrectly — wrong composition, hardcoded colors, manual z-index on overlays, inline component definitions. With the skill active, it follows the design system as intended.

**The skill is connected to the design system** in a literal sense: it runs `npx shadcn@latest info --json` at the start of every session to read the project's current component config, installed components, Tailwind version, icon library, and alias paths. It adapts to the project, not the other way around.

### Skill 2 — Vercel React Best Practices

**Path:** `.agents/skills/vercel-react-best-practices/SKILL.md`

This skill is a senior React engineer's rulebook, distilled into 62 rules across 8 categories. It was authored by Vercel Engineering and covers:

- **No inline component definitions** (`rerender-no-inline-components`) — never define a component inside another component; it gets recreated on every render
- **No barrel imports** (`bundle-barrel-imports`) — import shadcn components directly from their file paths, not from an index file
- **Use functional setState** (`rerender-functional-setstate`) — for stable callbacks that don't cause unnecessary re-renders
- **Use startTransition for non-urgent updates** (`rerender-transitions`) — so typing and editing don't feel sluggish
- **Hoist static data outside components** — mock data files, static arrays, and config objects live at module scope, not inside component bodies

**The skill acts as a senior engineer reviewing every component.** Every task in `build-prompt.md` explicitly references one or two of these rules as acceptance criteria. The agent doesn't just generate working code — it generates code that follows production patterns.

---

## Step 4 — Write the Build Prompt Using Plan Mode

Before generating any code, we used **Plan Mode** in Cursor to design the implementation approach.

### What is Plan Mode?

Plan Mode is a read-only collaborative mode in Cursor. When you switch to it, the agent can explore the codebase, analyze trade-offs, and produce a plan — but it cannot write or edit files. This separation is intentional:

- You discuss architecture without accidentally triggering file changes
- The agent asks clarifying questions before committing to an approach
- You can reject or reshape the plan before any code is written
- There are no "undo the last 40 changes" situations

### How We Used It

We switched to Plan Mode and described the full project: stack, routes, screens, mock data structure, interaction rules. The agent analyzed the constraints and proposed the implementation sequence.

We reviewed the plan together:
- Should mock data live in one file or be split by domain? → One file, seed data only
- Should we use React Context or prop drilling? → Context + `useReducer`, no external state library
- Should onboarding persist across refreshes? → No `localStorage`, session-only React state

Once the plan was agreed upon, we exited Plan Mode and switched back to Agent Mode to start building.

### The Output: `build-prompt.md`

The plan mode session produced `build-prompt.md` — a sequenced list of implementation tasks, each formatted as:

```
Task N — [Short name]
- Goal: one sentence
- Files to create/edit: list
- Acceptance criteria: 3–5 bullet points
- shadcn components to use: specific list
- React best practice to apply: 1–2 rules from the Vercel skill
```

11 task areas, each small enough to implement in one focused session (30–90 minutes), each ordered so the app runs in a browser after every task.

---

## Step 5 — Scaffold the Project

With the build prompt ready, we started implementation. **Task 1** was pure setup:

```bash
npx shadcn@latest init --name time-tracker-app --preset base-nova --template vite
```

The shadcn skill handles this entirely — it knows the correct CLI command, the preset format, the template options. We didn't have to look up documentation.

The scaffold produced:
- `vite.config.ts`, `tsconfig.json`, `index.html`
- `src/` with the correct folder structure
- `components.json` with the project's shadcn config
- Tailwind v4 configured with semantic CSS variables

---

## Step 6 — Build the Data Layer First

Before any UI, we built the data layer:

- `src/data/mockData.ts` — all seed data, hoisted at module scope (never inline in components)
- `src/types/index.ts` — TypeScript types for `Entry`, `EntryState`, `Project`, `TimesheetRow`
- `src/context/AppContext.tsx` — React Context with `useReducer` for entry state and actions

This approach follows the Vercel skill rule: static data at module level means components never re-create it on render.

---

## Step 7 — Build Screen by Screen, Task by Task

We worked through the build prompt task by task, each in the same Cursor agent session (or a new window if the context was getting long):

1. **Shared components** — persistent bottom nav, layout wrapper, project color chip
2. **Onboarding** (`/onboarding`) — step indicator, connection buttons, mock "Connected ✓" animation, redirect logic
3. **Today's Review** (`/`) — chronological entry list, summary bar, filled entry rows, gap blocks
4. **Entry Editor** — inline expand below entry row, form fields, save/delete
5. **Gap Resolver** — Sheet panel, quick-add chips, manual fields, Add/Break/Ignore actions
6. **Confirm All logic** — warning dialog for unresolved gaps, state transitions, navigation to success
7. **Confirmation success** (`/success`) — checkmark, summary stats, navigation options
8. **Timesheet table** (`/timesheet`) — filter bar, date range presets, project multi-select, table with row actions, empty state, totals footer
9. **Polish** — responsive layout, animations, end-of-day notification banner

Each task used the shadcn skill to add the right components (`Sheet`, `Dialog`, `Badge`, `Combobox`, `AlertDialog`, `Table`) and the Vercel skill to verify the code patterns were correct.

---

## Step 8 — How Skills Stayed Active Throughout

Skills don't need to be re-read every session — once they're in the project (`.agents/skills/`) and in the user's global skills folder (`~/.agents/skills/`), Cursor loads them automatically based on context triggers.

The shadcn skill triggers whenever:
- There's a `components.json` file in the project
- You mention shadcn, UI components, or design system

The Vercel React skill triggers whenever:
- You're writing or reviewing React components
- You're in a Vite/React TypeScript project

This means every code generation session had both skills active, without having to manually invoke them. The agent always wrote code that matched the design system and followed React performance patterns.

---

## Step 9 — New Windows for Context Management (Revisited)

During implementation we opened new Cursor windows at these moments:

| Moment | Why |
|---|---|
| Switching from planning to building | Clean context, no "planning noise" |
| Switching from scaffold to feature work | The scaffold session had a lot of CLI output; cleaner to start fresh |
| Mid-implementation when the context felt "slow" | Agent was forgetting earlier decisions about types and context shape |
| Final polish pass | Needed a fresh view across all files without implementation history biasing decisions |

Each new window started with a brief context paste:
- The relevant section of `build-prompt.md` (just the current task, not all 11)
- The current `src/` file tree
- Any relevant existing files the task would touch

This "minimal context" approach keeps the agent sharp and avoids hallucinations caused by contradictory earlier conversation.

---

## Step 10 — The Result

A fully interactive prototype with:

- 3 routes (`/onboarding`, `/`, `/timesheet`)
- 6 distinct screens with real interaction
- Entry state machine (`suggested` → `edited` → `confirmed`)
- Gap Resolver with quick-add and manual entry
- Warning dialog for unconfirmed gaps
- Timesheet table with date range filters and project filters
- Responsive layout with persistent bottom navigation
- Simulated end-of-day notification banner

Active user time on the happy path: **under 2 minutes**.

---

## Summary: The Workflow That Made This Work

```
Research → Write docs (analysis, hypotheses, user flow)
         ↓
Plan Mode → Design implementation tasks (build-prompt.md)
         ↓
New Window → Install skills (shadcn + Vercel React)
         ↓
New Window → Scaffold project (shadcn init)
         ↓
Implement → Task by task, screen by screen
         ↓
New Window (as needed) → When context gets heavy
```

The three non-obvious practices that mattered most:

1. **Write documentation before writing prompts.** The more precise your docs, the better the agent's output.
2. **Use Plan Mode before Agent Mode.** Decide the architecture before generating code.
3. **Open new windows for context hygiene.** Cursor agents don't forget — they get confused by contradictory context. Fresh windows keep them consistent.
