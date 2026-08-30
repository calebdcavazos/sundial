# Handoff: Sundial — Focus Time Tracker

## Overview
Sundial is a personal focus-time tracker for one user. It counts up real focused
work time (not Pomodoro countdowns), shows progress toward a daily goal of roughly
3–4 hours, and treats pausing or stopping short as completely normal. Tone is calm
and encouraging — never productivity shame, no red urgency cues, no streaks.

This bundle covers three areas: auth (login / sign-up), the Timer screen (idle /
running / paused), and the History screen (last 14 days).

## About the Design Files
The file in this bundle (`Sundial.dc.html`) is a **design reference created in HTML** —
a working prototype of the intended look and behavior, not production code to copy.
It uses a bespoke streaming-template runtime (`<x-dc>`, `{{ holes }}`, `<sc-if>`,
`<sc-for>`, a `Component extends DCLogic` class) that only exists in the design tool.
Do not try to port that runtime.

The task is to **recreate these designs in the target codebase's environment** using its
established patterns and libraries. If no codebase exists yet, pick an appropriate stack —
for this app, React + Vite as an installable PWA is a natural fit (phone-first layout,
localStorage or a small backend for day records) — and implement the designs there.

Behavior notes in the prototype's logic class (state machine, formatting, progress math)
are a faithful spec; reimplement them idiomatically rather than transcribing.

## Fidelity
**High-fidelity.** Colors, typography, spacing, radii, transitions and copy are final and
should be matched closely. Two known intentional stubs: auth is visual only (it validates
email shape and navigates, nothing more), and history is seeded with sample data.

---

## Screens / Views

### 1. Auth (login / sign-up)
**Purpose:** get the single user into the app. Visual treatment only in the prototype.

**Layout:** single column, `max-width: 420px`, centered vertically and horizontally,
`padding: 48px 28px`, `min-height: 100vh`, `gap: 36px` between the three blocks
(brand + heading, form, footer switch).

**Components**
- **Brand lockup** — row, `gap: 12px`. Logo tile 38×38, `border-radius: 11px`,
  background `#2C4E68`, `overflow: hidden`; inside it a baseline rule
  (`rgba(250,246,236,0.35)`, 1.5px), a terracotta cast shadow
  (`rgba(181,87,58,0.55)`, triangle via `clip-path: polygon(0% 100%, 0% 0%, 100% 100%)`,
  18×10 at left 9 / bottom 10.5) and a sun-gold gnomon (`#F5CE7A`, 8×19,
  `clip-path: polygon(100% 100%, 0% 100%, 100% 0%)`).
  Wordmark: Bricolage Grotesque 500, 15px, `letter-spacing: 0.22em`, uppercase, `#2B2A27`.
- **Heading** — Bricolage Grotesque 500, 34px, `letter-spacing: -0.02em`,
  `line-height: 1.1`, `#2B2A27`.
  Copy: sign-up "Mark the hours that count" / login "Welcome back".
- **Subhead** — Outfit 400, 15.5px, `line-height: 1.55`, `#6E675B`, `max-width: 30ch`.
  Copy: sign-up "Sundial tracks the hours that actually felt focused. Nothing else." /
  login "Your hours are where you left them."
- **Field** — label: Outfit 500, 12.5px, uppercase, `letter-spacing: 0.06em`, `#635C50`,
  7px above input. Input: `1px solid #DFD3BE`, background `#FDF9F1`,
  `border-radius: 13px`, `padding: 15px 16px`, 16px text `#2B2A27`.
  Focus: `border-color: #B5573A`, background `#FFFFFF`, no outline.
  Fields: Name (sign-up only), Email, Password (hidden in magic-link mode).
- **Primary button** — background `#2C4E68`, text `#FCF8EF` 16px/500,
  `border-radius: 13px`, `padding: 17px 20px`. Hover `background: #B5573A`;
  active `transform: scale(0.985)`; `transition: transform 140ms ease, background 160ms ease`.
  Label: "Create account" / "Log in" / "Send magic link".
- **Secondary button** — transparent, `1px solid #DFD3BE`, text `#554E42` 15px,
  `padding: 15px 20px`, hover `background: #EFE6D7`.
  Label toggles: "Email me a magic link instead" / "Use a password instead".
- **Error text** — 13.5px `#9C4A2A`, above the primary button.
  Copy: "That email doesn't look right yet."
- **Mode switch** — 15px `#635C50` prompt + underlined link button `#9C4A2A`
  (underline `rgba(181,87,58,0.35)`, `text-underline-offset: 3px`).
  "New here? / Create an account" ↔ "Already have an account? / Log in".

### 2. App shell (wraps Timer + History)
- Container `max-width: 480px` phone-width, `980px` at ≥900px viewport, `min-height: 100vh`.
- **Header** — space-between, `padding: 26px 26px 10px`. Left: 26px logo tile (same mark,
  8px radius) + 13.5px wordmark, `letter-spacing: 0.2em`. Right: today's date
  (13.5px `#6F675A`, `white-space: nowrap`, e.g. "Sunday, Aug 23") and a 30px round
  avatar button, background `#E6DAC6`, text `#554E42` 12.5px/500 (first letter of the
  email, fallback "F"); hover `#DCCFB8`. Clicking it signs out in the prototype.
- **Main** — `padding: 14px 26px 40px`, `gap: 26px`; column below 900px (one screen at a
  time), row at ≥900px (Timer and History side by side, both `flex: 1`).
- **Bottom nav** — sticky, `padding: 10px 26px 22px`, top-fading gradient
  `linear-gradient(to top, rgba(242,233,218,0.98) 40%, rgba(242,233,218,0))`.
  Two equal buttons, `border-radius: 13px`, `padding: 14px`, 15px/500,
  `transition: all 160ms ease`. Active: background `#2B2A27`, text `#FCF8EF`, matching border.
  Inactive: transparent, text `#6E675B`, `1px solid #DFD3BE`. Labels "Timer", "History".

### 3. Timer screen (home)
**Purpose:** start / pause / resume focus time and see progress toward today's goal.

**Layout:** centered column, `gap: 30px`, `padding-top: 18px`.

**Components**
- **Progress ring** — 268×268 SVG, rotated `-90deg`, radius 122, centered at (134,134).
  - 12 hour ticks (`#D5C8B1`, radius 105→111, `strokeWidth` 2 every third tick else 1,
    round caps) — the classical sundial reference.
  - Track circle: `#E2D6C1`, `strokeWidth: 9`.
  - Progress arc: `strokeWidth: 9`, round cap, `strokeDasharray = 2πr`,
    `strokeDashoffset = C * (1 - min(1, pct))`; stroke `#DDA02F` (sun gold), or
    `#2A5F82` (sky) once the goal is met.
    `transition: stroke-dashoffset 700ms cubic-bezier(.4,0,.2,1), stroke 400ms ease`.
  - Ring never exceeds 100%; overtime is allowed but not drawn past full.
- **Ring center** — column, `gap: 8px`:
  - State label 12px/500 uppercase, `letter-spacing: 0.12em`.
    Copy / color: "Focusing" `#7A5A22` (running) · "Goal met" `#2A5F82` ·
    "Paused" and "Ready" `#6F675A`.
  - Session clock: Bricolage Grotesque 400, 52px, `letter-spacing: -0.03em`,
    `font-variant-numeric: tabular-nums`, `#2B2A27`. Format `mm:ss` under an hour,
    `h:mm:ss` above.
  - Progress line 14px `#635C50`: "1h 22m of 3h 30m today".
- **Controls** — column, `gap: 12px`, `max-width: 320px`, full-width buttons.
  - Primary (same styling as auth primary but `border-radius: 15px`, `padding: 19px 20px`,
    17px text): "Start" (idle) → "Pause" (running) → "Resume" (paused).
  - "Finish day" secondary button, visible only when paused
    (`border-radius: 15px`, `padding: 16px 20px`, 15.5px `#554E42`, hover `#EFE6D7`).
  - Encouragement line 14px `#6F675A`, centered, `max-width: 30ch`, `text-wrap: pretty`:
    - running: "You're in it. Step away whenever you need to."
    - paused: "Paused is fine. Come back when you're ready."
    - goal met: "Goal met today. Anything more is a bonus."
    - some time logged: "Picking back up counts just as much as starting."
    - zero: "Start whenever you're ready. No streak to protect."
- **Goal row** — `max-width: 320px`, `border-top: 1px solid #E2D6C1`, `padding-top: 20px`,
  space-between. Label "TODAY'S GOAL" 12px/500 uppercase `letter-spacing: 0.08em` `#6F675A`;
  value Bricolage Grotesque 20px `#2B2A27` ("3h 30m"). "Edit" / "Done" link button
  14.5px `#9C4A2A` underlined (`rgba(181,87,58,0.3)`).
  In edit mode: −/+ buttons 30×30, `border-radius: 9px`, `1px solid #DFD3BE`,
  background `#FDF9F1`, hover `#EFE6D7`; value centered with `min-width: 74px`,
  tabular numerals. Step 15 min, clamped 30–600 min.

### 4. History screen
**Purpose:** see the pattern of recent days at a glance. No filters, no analytics.

**Layout:** column, `gap: 22px`, `padding-top: 18px`.

**Components**
- **Heading** "Last two weeks" — Bricolage Grotesque 500, 26px, `letter-spacing: -0.02em`.
  Summary line 14.5px `#635C50`: "5 of 14 days at goal · 32h 45m focused".
- **Bar chart** — row, `height: 108px`, `gap: 6px`, oldest → newest left to right.
  Each column: bar `flex: 1`, `border-radius: 6px 6px 4px 4px`, `min-height: 4px`,
  height = day hours / max(4.5, max hours) as a percentage,
  `transition: height 400ms ease`; single-letter weekday tick below, 10px `#6B6459`.
  Bar colors: at/above goal `#2F6E96`, zero `#E2D6C1`, otherwise `#D08A64`.
- **Day list** — `border-top: 1px solid #E2D6C1`; rows `padding: 15px 2px`,
  `border-bottom: 1px solid #E8DFCD`, space-between.
  - Left column `flex: 1 1 auto; min-width: 0`: label 15.5px `#2B2A27`,
    `white-space: nowrap` ("Today", "Yesterday", then "Fri Aug 21");
    note 13px `#6B6459`, nowrap + ellipsis.
    Notes: 0h "Rest day"; ≥100% "Goal reached"; ≥80% "Close to goal";
    else "Short day — other things needed you".
  - Right column `flex: 0 0 auto`, `gap: 12px`: total Bricolage Grotesque 17px `#453F35`,
    tabular numerals ("3h 36m", "—" for zero); 9px status dot —
    `#2F6E96` at goal, `#DFD3BE` for zero, `#D08A64` otherwise.

---

## Interactions & Behavior
- **Auth submit:** validates `/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i` on the email; on failure
  shows the inline error, on success navigates to the Timer screen. Password is never read.
  Magic-link toggle only hides the password field and changes the CTA label.
- **Timer state machine:** `idle → running` (Start) · `running ⇄ paused` (Pause / Resume) ·
  `paused → idle` (Finish day). A 1-second interval increments the session counter only
  while running.
- **Finish day:** adds the session to today's banked total, resets the session clock to 0,
  writes today's hours into the history record, and (on phone width) navigates to History.
- **Goal edit:** ±15 min per press, clamped 30–600 min. The ring and "of Xh Ym" update live;
  goal changes re-evaluate every history row's goal-hit state.
- **Today's row is derived,** never stored separately: it always equals
  `banked + session`, so the timer and history can't disagree.
- **Responsive:** single screen + bottom nav below 900px; two-column layout with both
  screens visible at ≥900px (nav still switches which one the phone layout would show).
  Implement with a media query / container query rather than a JS resize listener.
- **Transitions:** buttons 140–160ms ease; ring arc 700ms `cubic-bezier(.4,0,.2,1)`;
  bars 400ms ease. No entrance animations, no confetti, no alert states.
- **Hover states** as specified per component; touch targets are ≥44px except the small
  goal steppers (30px) — raise those to 44px on touch if convenient.

## State Management
```
screen        'auth' | 'timer' | 'history'
mode          'login' | 'signup'
usePassword   boolean            // false = magic-link treatment
email         string
authError     string
timer         'idle' | 'running' | 'paused'
session       number  // seconds in the current session
banked        number  // seconds already logged today (prototype seeds 4920 = 1h 22m)
goalMin       number  // daily goal in minutes (default 210 = 3h 30m)
editingGoal   boolean
days          [{ hours: number }]  // index 0 = today, 14 entries
```
Derived: `total = banked + session`, `pct = total / (goalMin * 60)`, `hit = pct >= 1`.

Real implementation needs: persistence of `banked`, `goalMin` and the day records
(localStorage first, backend later); a resilient clock (store a start timestamp and
compute elapsed, rather than trusting an interval, so backgrounding a PWA doesn't lose
time); and rollover at local midnight. Auth, per the brief, is wired up after this handoff.

## Design Tokens
**Colors**
| Role | Hex |
|---|---|
| Page background | `#F4EDE1` |
| Page gradient | `radial-gradient(120% 80% at 50% 0%, #FCF8EF 0%, #F2E9DA 60%, #E9DDC9 100%)` |
| Ink / primary text | `#2B2A27` |
| Text on dark | `#FCF8EF` |
| Body strong | `#554E42` · `#453F35` |
| Muted text | `#635C50` · `#6E675B` · `#6F675A` · `#6B6459` |
| Sky (primary buttons, logo tile, goal-met) | `#2C4E68` · `#2F6E96` · `#2A5F82` |
| Sun gold (progress arc, gnomon) | `#DDA02F` · `#F5CE7A` |
| Terracotta (hover, focus, accents) | `#B5573A` · `#D08A64` |
| Terracotta text / links | `#9C4A2A` (hover `#7E3A20`) · `#7A5A22` |
| Sand surfaces | `#FDF9F1` · `#EFE6D7` · `#E6DAC6` · `#DCCFB8` |
| Borders / rules | `#DFD3BE` · `#E2D6C1` · `#E8DFCD` |
| Ring ticks | `#D5C8B1` |

All text colors were checked at ≥4.5:1 against the sand background; keep that bar.

**Typography** — Bricolage Grotesque (display: wordmark, headings, clock, numerals) and
Outfit (UI text), both Google Fonts. Scale: 52 / 34 / 26 / 20 / 17 / 16 / 15.5 / 15 /
14.5 / 14 / 13.5 / 12.5 / 12 / 10 px. Weights 400–500 only. Tabular numerals on the clock,
goal value and day totals.

**Spacing** — 4-ish scale in use: 2, 3, 6, 7, 8, 9, 10, 12, 14, 18, 20, 22, 26, 30, 36, 40, 48.

**Radii** — 6, 8, 9, 11, 13, 15 px; 50% for the avatar; 4px bar bottoms.

**Shadows** — none anywhere. Depth comes from the sand gradient and hairline rules.

## Assets
No image assets. The sundial mark is built from three positioned divs (baseline rule,
`clip-path` shadow triangle, `clip-path` gnomon triangle) inside a rounded tile — worth
redrawing as a small SVG in the real app. Fonts load from Google Fonts.

## Files
- `Sundial.dc.html` — the full prototype: auth, timer (all three states), history,
  responsive shell. Open it directly in a browser; log in with any well-formed email.
- `claude-design-prompt.md` — the original product brief, including explicit out-of-scope
  items (no other activity types, no settings beyond the daily goal).
