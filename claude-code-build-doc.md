# Focus Timer — Build Doc for Claude Code

## Context
This is a personal focus-time tracking app. A UI prototype has been built in
Claude Design and exported as a handoff bundle (see attached/imported
prototype). This doc covers everything needed to turn that prototype into a
real, working, cross-device app.

## Goal of this app
Track time spent in real focused work at a computer. Let the user set a daily
focus-time goal (target: roughly 3–4 hours, not a full 8-hour day). Track
sessions via Start / Pause / Resume / Finish Day. Show today's progress
toward the goal and a history of past days. The framing throughout should be
encouraging, not guilt-inducing — stepping away from work is expected and
fine.

## Tech stack
- **Frontend:** Vite + plain JavaScript (no framework). Keep it lightweight
  and easy to reason about.
- **Backend:** Supabase (free tier) — Postgres database + built-in Auth.
- **Auth:** Real auth via Supabase Auth (email/password or magic link) so the
  same account can be used on both a laptop browser and a phone.
- **Hosting:** Vercel or Netlify (free tier), auto-deploying from GitHub.
- **PWA:** Installable as a Progressive Web App — manifest.json + service
  worker — so it can be added to the phone home screen and opens full-screen.

## Data model (Supabase / Postgres)

**`sessions` table**
| column      | type      | notes                                   |
|-------------|-----------|------------------------------------------|
| id          | uuid      | primary key                              |
| user_id     | uuid      | references auth.users                    |
| date        | date      | the day this session belongs to          |
| start_time  | timestamp | when this session/segment started        |
| end_time    | timestamp | null while running, set on pause/finish  |
| duration    | interval or seconds int | computed on end, or derived   |

Each Start→Pause stretch is its own row. Resume creates a new row. A day's
total is the sum of that day's session durations — there's no separate
"close out the day" write needed in the data; "Finish Day" is just a UI
state, not a special database action.

**`daily_goals` table**
| column        | type | notes                                |
|----------------|------|----------------------------------------|
| id             | uuid | primary key                            |
| user_id        | uuid | references auth.users                  |
| date           | date | which day this goal applies to         |
| target_minutes | int  | e.g. 210 for 3.5 hours                 |

Keep a sensible default (e.g. carry forward the last-set goal) so the user
doesn't have to re-enter it daily unless they want to change it.

> Design the schema so it's easy to add other activity types later (e.g.
> tracking non-work time), but don't build that now — this version is
> focus-work only.

## Core functionality to implement
1. **Auth** — sign up / log in with Supabase Auth, session persists across
   browser and phone.
2. **Timer logic**
   - Start → insert new `sessions` row with `start_time`, `end_time = null`.
   - Pause → set `end_time` and compute `duration` on the open row.
   - Resume → insert a new `sessions` row.
   - Finish Day → stop the timer if running; no special DB write required.
3. **Today view** — sum today's `sessions.duration`, compare to today's
   `daily_goals.target_minutes`, render as progress bar/ring.
4. **Goal editing** — simple control to set/change today's (or default)
   target minutes.
5. **History view** — list/chart of the last ~14–30 days: date, total
   duration, whether goal was met.
6. **PWA setup** — manifest.json (app name, icons, theme color) + basic
   service worker for offline caching and "Add to Home Screen" support.
7. **Deployment** — connect the GitHub repo to Vercel or Netlify for
   automatic deploys; store the Supabase URL and anon key as environment
   variables, not hardcoded.

## Cross-device sync requirement
This is the main reason for using Supabase instead of local-only storage: a
session started on the laptop and a session viewed on the phone must reflect
the same account and the same data. After deployment, verify this explicitly
by starting a timer on one device and confirming it (or its logged result)
appears on the other.

## Explicitly out of scope for this build
- No support for tracking activity types other than focus work yet.
- No team/sharing features — single-user accounts only.
- No advanced analytics/reporting beyond the simple history view.

## Definition of done
- User can log in on both laptop and phone with the same account.
- Start/Pause/Resume/Finish works correctly and reflects an accurate daily
  total.
- Daily goal is visible and editable, progress is shown clearly.
- History of past days is visible.
- App is installable as a PWA on a phone home screen.
- App is deployed and reachable via a live URL.
