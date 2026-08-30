# Focus Timer — Design Prompt for Claude Design

## What this app is
A simple, personal focus-time tracker. The core idea: track real focused work
time (not just "clocked in" time), work toward a daily focus goal of roughly
3–4 hours, and make it feel completely normal — not guilty — to pause and step
away for other parts of life (family, a workout, a class, job searching,
chores, etc). The tone should be encouraging and calm, never a
productivity-shame tool.

This is a personal-use app, not a team product. Design for one user checking
it on a laptop during work and glancing at it on their phone.

## Screens to prototype

### 1. Timer screen (primary/home screen)
- A large, clear timer display (counts up, not down — this isn't Pomodoro).
- Three states with obvious, low-friction controls:
  - **Idle** → "Start" button
  - **Running** → "Pause" button, timer visibly counting up
  - **Paused** → "Resume" button and a "Finish Day" button
- A visual sense of progress toward today's goal — a progress bar or ring
  showing today's total focused time against the daily goal (e.g. "1h 42m of
  3h 30m"). Should feel motivating, not like a deficit/scoreboard.
- Space to show today's goal number, with an easy way to edit it.

### 2. History screen
- A simple list or light chart of past days: date, total focus time, goal hit
  or not.
- Should read as "here's the pattern building up," not raw data dump.
- No need for filters or advanced analytics — just recent history at a glance
  (e.g. last 14–30 days).

### 3. Simple auth screens
- Basic login / sign-up screens (email + password or magic link — visual
  treatment only, no real auth logic needed in the prototype).

## Visual / tone direction
- Minimalist, calm, uncluttered — closer to a mindfulness app than a
  productivity dashboard. Generous whitespace, soft colors, no red
  alert-style urgency cues.
- Should feel good to open even on a day where the goal wasn't hit.
- Should feel installable/native — this will become a PWA (Progressive Web
  App), so design it like a phone-first app, not a marketing website.
- Responsive: works well as a phone-width layout and a wider desktop/browser
  layout.

## Explicitly out of scope for this prototype
- No backend logic, no real database, no real authentication — Claude Code
  will wire that up after this handoff.
- No settings/preferences screens beyond editing the daily goal.
- No support yet for tracking activity types other than "focus work" — that's
  a possible future direction, not part of this build.

## Deliverable
A clickable prototype covering the Timer screen (all three states), the
History screen, and the login/sign-up screens, ready to export as a handoff
bundle to Claude Code.
