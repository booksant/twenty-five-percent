# Twenty-Five Percent — Product Requirements Document (V1)

> Source of truth: `vision.json`. If this PRD and `vision.json` disagree, update `vision.json` first, then regenerate. Never let Cursor build against stale context.

## 1. Overview

Twenty-Five Percent is a local-only PWA for tipped service-industry workers (servers, bartenders) to log shifts and track tips, hours, wages, tax set-aside, and money owed — across one or more jobs. The name is the tip % a server chases each shift and the tax set-aside target.

V1 is intentionally complete, not a stripped MVP. The goal is to nail the product out the gate so a V2 is only needed if the industry shifts. After launch, focus moves to marketing.

## 2. Non-negotiable architecture

- React + Vite + TypeScript + Tailwind CSS, built as an installable PWA.
- All data in browser localStorage / IndexedDB. No backend, no Supabase, no database, no server.
- Local PIN/password gate only — never validated against a server.
- No payments, GPS, maps, real-time sync, accounts, ads, or cloud storage.
- Fully offline-capable. Zero data ever leaves the device.
- Single role; no role-based routing.
- Built in Cursor.

## 3. Compliance guardrails

- The app never gives financial advice. It does not recommend a tax set-aside %, a savings amount, or any action. The user sets their own % and enters their own amounts. It is an organizational/tracking tool only.
- Zero data collection; no account; all data on-device.

## 4. App shell

Bottom tab bar, four tabs, left to right:

1. All Jobs — multi-job overview, roster, per-job quick totals, entry point into a job.
2. Dashboard — deep analytics; defaults to the currently-selected job; scope filter can widen to several or all jobs.
3. Calendar — currently-selected job's date grid + weekly stats; route into shift entry.
4. Settings — profile, light/dark toggle, per-job setup, PIN/password gate.

A single "currently selected job" drives Dashboard and Calendar. It is set by entering a job from All Jobs, or via a job selector.

## 5. Jobs and setup

Each job has:
- Name.
- Hourly-wage toggle (yes/no). This is the key branch:
  - If yes: a wage history (list of `{ effective_date, hourly_rate }`); an initial rate (>= $0.00, $0.00 allowed) is required during setup before the first entry.
  - If no: the entire payday/gross/deduction subsystem and wage history are hidden for that job; the $/hr-with-wages stat is hidden; tips-based stats remain.
- Sections — user-defined list (e.g. Patio, Bar, Main). Source for the section dropdown on entry.
- Shift types — user-defined list (e.g. Day, Night, Morning). Each venue defines shifts differently. Source for the shift-type dropdown on entry.
- Tax set-aside % — the user's own target. The app gives no recommendation.

Setup must be completed before the first shift entry for that job can be made.

### Wage history logic (the hard part)

- Wage is stored as a history of `{ effective_date, hourly_rate }`, not a single value.
- Changing the wage prompts for the effective date the new rate begins and appends a new history entry — it never overwrites prior entries.
- Any $/hr or gross-expected calculation uses the rate active on that shift's own date.
- When a pay period spans a wage change, gross is split-calculated by date: each shift's hours are multiplied by the rate active on that shift's date, then summed. This generalizes to multiple changes within one period.
- Because a shift cannot exist before setup, and setup requires a rate, no shift can predate the wage history.

## 6. Shift entry (core loop)

One shift = one entry, logged at end of night. Entry form is sectioned via expand-in-place cards (labeled collapsed cards that stretch taller to reveal their fields — e.g. Sales & Tips, Hours, Tax Set-Aside, Payday).

Fields:
- Job (if multi-job).
- Date — defaults to today; calendar available to change.
- Section — dropdown from the job's sections list.
- Shift type — dropdown from the job's shift-types list.
- Start time / end time — derives total hours.
- Net sales.
- Tips taken home.
- Tips owed to me — this shift's credit-tip-gap amount.
- Tax set-aside amount — user-entered, based on their own %.
- Payday flag — when on (and the job has an hourly wage), reveals the payday sub-section.

Payday sub-section (visible only when payday is on AND the job has an hourly wage):
- Gross expected — auto-computed as wage × hours, using the wage-history split logic.
- Actual paycheck received — user-entered.
- Deduction % — auto-calculated from gross expected vs actual received, same auto-% pattern as the tips/sales fields.

All numeric input uses the custom branded number pad (Section 9), not the OS keyboard.

### Derived stats
Total hours worked; $/hr with tips; $/hr with wages included (only if the job has an hourly wage); $/hr tips only; deduction % (payday + hourly-wage jobs only); tax set-aside running total.

## 7. Owed-money reconciliation

A small subsystem to track and clear past "tips owed to me" amounts.
- On any entry day, a list of outstanding owed amounts from past dates is surfaced.
- Each item shows the original date the money was owed from and the amount.
- A "received" checkbox marks it received on this work day, clearing it from outstanding.
- An "edit total" button lets the user correct an amount (partial payment or error).

## 8. Screens

### All Jobs
- Top: combined total across all jobs for the current period, with a delta vs last period.
- Body: vertical list of job cards.
- Cards expand in place on the same page; multiple may be open at once (no accordion collapse).
- An expanded card shows that job's written totals (earnings, tips, hours, $/hr) and an "Enter Job" action that drops into the job's Dashboard/Calendar.
- No-hourly-wage jobs show a "tips only" tag and omit wage-dependent figures.

### Dashboard
- A configurable analytics view, not a fixed layout. The hero number is whatever metric is currently selected.
- A quiet, tappable summary line up top shows the active selection (metric · job scope · income-type). Tapping opens a bottom sheet to set all three; the sheet closes and the dashboard re-resolves.
- Filters: metric (earnings / tips / $/hr / hours / tax set-aside / tip-gap / any derivable metric); income-type (tips / wages / all); job scope (one / some / all).
- Modules below the hero re-resolve to the active filters: Top 5 Weeks, earnings trend mini-chart, section-performance ranked bars, period totals / stat tiles.

### Calendar
- Week/month strip for the selected job (7shifts-style reference).
- Logged past dates show a small earnings total beneath the date.
- Tap an empty date to start a new entry; tap a logged date to view/edit it.
- A weekly stats summary lives on this page alongside the date grid (tips, hours, $/hr, tip-gap; exact placement TBD in design).

### Settings
- Profile edit; light/dark toggle; per-job setup (wage toggle, wage history, sections, shift types, tax %); PIN/password gate.

## 9. Signature interactions

- Custom number pad (LOCKED): a branded, in-app numeric pad (violet/dark). It is not the iOS QWERTY keyboard and not the gray OS numeric pad. It slides up from the bottom when a money/number field is focused, with the OS keyboard suppressed. Big tap targets, large amount display above, clear next-field / done flow. Reference layout: a Send-Money-style keypad (large circular keys, amount large above, confirm below), rebuilt in brand colors. Since nearly every field is a number, this is the signature nightly interaction.
- Expand-in-place cards: card sections expand on the same screen (same background, stretched taller) to reveal entry boxes or totals. Used on All Jobs and Shift Entry.

## 10. Competitive feature set

From the locked competitive matrix vs ServerLife, TipSee, TipTracker, Tip Tracker & Log, ShiftEarn. Product requirements carry over unchanged despite the Flutter → PWA stack pivot.

Differentiators (no competitor has these): actual paycheck vs gross with auto deduction %; tips taken home vs owed (credit tip gap); tax set-aside gap; custom set-aside % per job; section performance analytics; combined multi-job dashboard; different pay/tip structures per job; one-time purchase; multiple jobs free (not paywalled); shift type + section tracking combined.

Table stakes to match: fast shift entry; average tip % visible immediately; clean dashboard with period totals; historical shift log; no login friction.

## 11. Open decisions

- Light-mode color mapping (violet/plum on light) — to be derived in `design.md`/Visualizer.
- Exact placement of weekly stats on the Calendar page.
- Pay-period definition / boundaries (how a "period" is set per job) — needed before period-based stats are final.

## 12. Deferred to V2

- 7shifts API integration (OAuth, shift dates only, no personal data; goal: 7shifts marketplace listing).
