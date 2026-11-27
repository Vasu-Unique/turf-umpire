# Project memory

## Product intent & audience

- "Turf Cricket": mobile-first web app for a single person to score a turf cricket innings on a phone.
- Phase 1 scope: architecture + working basic scorer (setup, live scoring, undo, localStorage persistence). Visual polish deferred.
- No backend, no database; persistence is browser-only via localStorage.

## Brand personality & voice

- Production-grade, not cookie cutter (see `.bolt/prompt`). Functional and clean for Phase 1; polish comes later.

## Visual design & UX direction

- Mobile-first; target viewport 375–430px. App layout caps at 430px max-width with a mobile header (AppShell).
- Design tokens (configured in Tailwind theme):
  - Colors: forest `#153D2D`, lime `#D8F044`, offwhite `#F2F3ED`, white `#FFFFFF`, ink `#18251E`, muted `#7B867D`, border `#E1E5DC`.
  - Font: Inter or Manrope.
- UI primitives built: Button, Card, Badge/DeliveryChip, IconButton. Lucide React for icons. Tailwind classes + `@/` import alias per `.bolt/prompt`.
- Live scoring UI: large total, current over display (e.g. 5.2), overs left, legal balls, current-over chips, run buttons (0/1/2/3/4/6) + WIDE, Undo with double-tap guard.
- Setup UI: quick over options (5,6,8,10,12,15,20) + custom overs input (validated 1–50), primary CTA "Start Match".

## Decisions, constraints & rationale

- Tech stack fixed: React, Tailwind, TanStack Router, TanStack Query, React Toastify, Lucide React, localStorage.
- Folder structure: `components/ui`, `pages`, `layouts`, `features/scoring` (pure logic), `store`, `services/storage`, `lib/utils`, routes in App.tsx.
- Routes: `/` setup, `/match` live, `/summary` (stub), `/history` (stub).
- Scoring engine is pure functions, zero React imports; state computed from a delivery list so undo = pop last delivery.
- Delivery model: `{id, type, runs, extras, isLegal, timestamp}`.
- Engine public API: `startMatch`, `createRunsDelivery`, `createWideDelivery`, `addDelivery`, `undoLast`, `canUndo`, `summarize`, `formatOvers`.
- Centralized match store (reducer) wraps engine; actions: `startMatch`, `addDelivery`, `undoLast`; auto-saves to storage.
- Storage behind an interface (`matchStorage`) so a future API can replace it.
- Out of scope now: No Ball, Bye, Leg Bye, Overthrow (rules undefined); batter/bowler/player management; baseball concepts.
- Business logic stays out of components; never delay a scoring action for animation.
- Engine unit tests (18) cover legal balls, wide, over rollover, undo restore.

## Open questions & assumptions

- No Ball/Bye/Leg Bye/Overthrow rules to be defined in a later phase.
- Batter/bowler/player tracking deferred to a future phase.
- Summary and History screens are stubs; History may move to a backend later.
- Design polish/visual refinement is explicitly deferred beyond token setup.