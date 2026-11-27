RULES

don't implement any backend funcationalities
don't intilize any database
focus on the initial strucutre
follow the guidelines as per standard

Phase 1: Project Setup & Foundation

You are a senior React engineer. Build the FOUNDATION of "Turf Cricket", a
mobile-first web app that lets one person score a turf cricket innings on a
phone. This phase is architecture plus a working basic scorer, not visual polish.

## Tech stack (use exactly these)
React, Tailwind CSS, TanStack Router, TanStack Query, React Toastify,
Lucide React, localStorage for persistence.

## Design tokens (configure in Tailwind theme now; polish comes later)
forest #153D2D | lime #D8F044 | offwhite #F2F3ED | white #FFFFFF
ink #18251E | muted #7B867D | border #E1E5DC
Font: Inter or Manrope. Mobile-first, target 375-430px.

## Tasks
1. Initialize the project and a clean folder structure:
   components/ui, pages, layouts, features/scoring (pure logic), store,
   services/storage, lib/utils, routes.
2. Configure TanStack Router (routes: / setup, /match live, /summary,
   /history) and a QueryClient. Routes for summary/history can be stubs.
3. Build reusable UI primitives: Button, Card, Badge/DeliveryChip, IconButton.
4. Build the Match Setup screen: heading "Start Your Match", supporting text
   "Set up your innings and start scoring.", quick over options
   (5, 6, 8, 10, 12, 15, 20), custom overs input with validation,
   primary CTA "Start Match". No team or player names.
5. Build a basic Live Scoring screen: total runs, current over (e.g. 5.2),
   overs left, legal balls bowled, buttons 0, 1, 2, 3, 4, 6 and WIDE.
6. Implement the scoring engine as PURE functions, with no React imports:
   - Dot: 0 runs, 1 legal ball
   - 1/2/3/4/6: that many runs, 1 legal ball
   - Wide: +1 run by default, 0 legal balls
   - Derive overs (legalBalls / 6 -> "5.2"), balls remaining, overs left
   - Model each delivery as an object {id, type, runs, extras, isLegal, timestamp}
     and compute state from the delivery list, so Undo is simply "pop last".
7. Centralized match state (reducer or small store) wrapping the engine, with
   actions: startMatch, addDelivery, undoLast.
8. Undo Last Ball, with a guard against accidental double taps.
9. storage service (get/set/clear active match) so a browser refresh does not
   erase the match. Keep it behind an interface so an API can replace it later.
10. Write unit tests for the engine (legal balls, wide, over rollover,
    undo restoring state).

## Rules
- Business logic stays out of components.
- Do NOT add batter, bowler, player management, or baseball concepts.
- Do NOT implement No Ball, Bye, Leg Bye, or Overthrow yet; their rules are undefined.
- Never delay a scoring action for an animation.

## Deliverable
A running app where I can start a match, tap runs and wides, see overs and
balls update correctly, undo, and refresh without losing data. End with a
short summary of the folder structure and the engine's public API.


Phase 2: Core Application & Scoring Experience


Continue the Turf Cricket project. Phase 1 (foundation, scoring engine,
store, storage, basic setup and scoring screens) is complete. Do not restructure
it; extend it. Keep all scoring logic in features/scoring.

## Goal
Turn the working scorer into a polished, premium sports experience and
complete the match flow.

## Visual system (apply fully)
Palette: forest #153D2D (score panel), lime #D8F044 (actions and key numbers),
offwhite #F2F3ED (background), white cards with #E1E5DC borders, ink #18251E,
muted #7B867D. Rounded corners, consistent spacing, bold condensed type for
scores, Lucide icons only, no unnecessary gradients or shadows. It should feel
like a premium sports app, not an admin dashboard.

## Live Scoring Dashboard (most important screen)
A. Header: Turf Cricket logo, LIVE indicator, settings/options icon.
B. Forest-green score panel: total runs as the largest element, "TOTAL SCORE",
   "OVER 5.2 | 2 OVERS LEFT", "32 LEGAL BALLS BOWLED", lime on key numbers.
   Show wickets only if enabled.
C. Current Over strip: circular chips for each delivery, distinguishing
   dot, runs, boundaries (4/6) and extras (WD) by color AND label.
D. Scoring controls: row 1 = 0,1,2,3; row 2 = 4,6,WIDE. Large lime buttons,
   comfortable gaps, in the thumb zone, with a clear pressed state.
E. Extras section (compact): Wide, No Ball, Bye, Leg Bye, Overthrow.
   Only Wide is active. Render the others disabled with a "rules not set" hint
   until Phase 3 defines them.
F. Match actions: Undo Last Ball (easy to reach, protected from repeat taps),
   Adjust Total Overs (never loses existing scores; block values below overs
   already bowled), End Match (with confirmation).
The score panel and controls should fit on a 375px screen without scrolling.

## Other screens
- Match Summary: final score, overs bowled, legal balls, total runs, total
  extras, full delivery history; actions Start New Match, View Match History,
  Share Match Summary (Web Share API with clipboard fallback).
- Match History: cards showing date/time, final score, overs played, status;
  an empty state; stored in localStorage. Use realistic sample data for demos.
- Auto-navigate to Summary when the innings completes or is ended.

## Animation (subtle, fast, never blocking input)
Score count-up, smooth over-change transitions, scale feedback on tap, animated
chip entry, card transitions, undo feedback, React Toastify toasts for key
actions (undo, overs adjusted, match ended).

## Responsive and accessibility
Mobile first (375-430px). On tablet/desktop, center the layout with a sensible
max width; do not stretch the controls. No horizontal scroll. High contrast and
large numerals for outdoor use. Buttons need aria-labels and visible focus
states; tap targets of at least 48px.

## Rules
No player management, no baseball concepts, no overcrowding. Every button
must work. Verify the calculations with tests for: over rollover, wide after
the 6th ball, undo after rollover, and overs adjustment mid-match.

## Deliverable
A production-quality scoring experience across all four screens, tested at
375px, 430px, tablet and desktop widths. End with a short QA checklist of what
you verified.

Phase 3: Match Management & Administration

Continue the Turf Cricket project. Phases 1 and 2 are complete and stable.
Extend the architecture without breaking existing flows or data. Add a
migration for stored matches if the data shape changes.

## Goal
Make Turf Cricket an expandable match management platform with configurable
rules, delivery review and correction, export, and backend readiness.

## Tasks
1. Configurable cricket rules
   - A rules config object (persisted) consumed by the pure scoring engine:
     wide run value, whether a wide is re-bowled, no-ball run value and
     free-hit toggle, whether byes and leg byes count as legal balls,
     overthrow handling, wickets enabled/disabled.
   - Settings UI with sensible turf defaults and "Reset to default".
   - Activate No Ball, Bye, Leg Bye and Overthrow in the Extras section ONLY
     according to the configured rules. Never assume behavior that has not
     been configured.
   - Add unit tests for every rule combination.
2. Optional admin area (a separate route and layout, hidden from the live
   scoring flow): match list, rules settings, data management.
3. Detailed match history
   - Match detail view with the full ball-by-ball timeline grouped by over.
   - Filters (date, status) and delete match with confirmation.
4. Review and correct previous deliveries
   - Edit or remove any past delivery, with the engine recomputing totals,
     legal balls and overs from the delivery list.
   - Keep an audit trail (what changed and when) and show a clear
     "corrected" marker.
5. Share and export
   - Polished share text, plus export to CSV and JSON, and a printable
     summary view.
6. Backend and real-time readiness
   - Introduce a repository/API layer behind the storage interface, with
     localStorage and mock-API implementations.
   - Move reads and writes to TanStack Query (queries, mutations, optimistic
     updates, invalidation).
   - Define typed match/delivery models and an event interface (e.g.
     delivery_added, delivery_undone, match_ended) for future real-time sync,
     and document the endpoints you would need.
   - Do NOT build a real backend or authentication; only prepare for them.

## Rules
The live scoring screen must stay uncluttered; admin features live elsewhere.
Keep the visual system and the Phase 2 animations intact. No player management
or baseball concepts. Keep business logic out of components.

## Deliverable
A configurable, reviewable and exportable scoring platform that is
ready for backend integration. End with: an architecture overview, the rules
config reference, the API endpoint proposal, and known limitations.