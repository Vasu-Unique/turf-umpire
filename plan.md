# Turf Cricket Scorer --- Project Plan

## 1. Project Overview

Build a simple, mobile-responsive web application for keeping score
during turf cricket matches. One person can operate the scorer on a
phone while the match is in progress.

The first release should focus only on the team score, overs, legal
balls, remaining balls, and recording each delivery. It should be fast
to use, easy to understand at a glance, and reliable enough to avoid
missed or incorrectly counted deliveries.

## 2. Problem Statement

During a turf cricket match, players often forget the runs scored on
individual balls, the number of balls bowled, or how many overs remain.
A person usually records the score manually, which can lead to confusion
and calculation mistakes.

This application provides one clear place to record every delivery and
automatically update the match score and over progress.

## 3. Goals for Phase 1

-   Record each delivery with a simple tap.
-   Automatically calculate the total team score.
-   Track completed overs and balls in the current over.
-   Show remaining overs and balls in the innings.
-   Handle wides and other extra runs without incorrectly counting them
    as legal balls.
-   Allow the planned number of overs to be changed, including adding
    overs during a match.
-   Keep the interface usable on a mobile phone, even during a
    fast-paced game.

## 4. Scope

### Included in Phase 1

**Match setup** - Set the starting number of overs. - Start a match with
a simple setup flow. - Allow the over limit to be increased or decreased
during the match. - Do not require team names, player names, or batter
details.

**Scoring** - Record 0, 1, 2, 3, 4, and 6 runs. - Record a wide. -
Record other extras only if they are needed for the agreed turf-cricket
rules. - Show the latest delivery result. - Provide an undo action for
correcting the last entry.

**Live match information** - Total runs scored. - Wickets, only if the
group decides they are needed for the first release. - Current over and
ball number. - Total legal balls bowled. - Overs and balls remaining. -
Current over's delivery-by-delivery summary.

### Not included in Phase 1

-   Batter names or individual batter scores.
-   Bowler names or bowling statistics.
-   Player profiles or team management.
-   Player-by-player statistics and scorecards.
-   Login, registration, or an admin panel unless required for
    deployment.
-   Advanced tournament or league management.

These can be considered in a later phase.

## 5. Core Scoring Rules

The application must distinguish between **runs scored** and **legal
balls bowled**.

  Delivery                    Runs added Legal ball counted?
  ----------------- -------------------- ---------------------
  Dot ball                             0 Yes
  1, 2, or 3 runs          Selected runs Yes
  Four                                 4 Yes
  Six                                  6 Yes
  Wide                1 extra by default No

Important: A wide does not increase the legal-ball count. It should
still appear in the delivery history. If the match uses a different
wide-run rule, make that configurable or confirm it before
implementation.

For example, if a wide is bowled on the fifth legal ball, the display
should continue to show the fifth legal ball until the next legal
delivery is recorded.

The exact handling of no-balls, byes, leg-byes, overthrow runs,
run-outs, and whether an overthrow boundary counts as four or six should
be confirmed against the group's turf rules before those options are
implemented.

## 6. Main Screen Priorities

The live scoring screen should prioritize information in this order:

1.  **Total score** --- largest and most prominent element.
2.  **Current over and ball** --- clearly show the current legal-ball
    position, such as `5.2 overs` or `Over 5 · Ball 2`.
3.  **Overs remaining** --- show completed and remaining overs/balls
    clearly.
4.  **Scoring controls** --- large, easy-to-tap buttons for common
    outcomes.
5.  **Recent deliveries** --- a compact history for checking the current
    over and correcting mistakes.

Suggested information hierarchy:

``` text
┌─────────────────────────────────┐
│          TURF CRICKET            │
│                                 │
│              42/2               │
│            TOTAL SCORE           │
│                                 │
│     OVER 5.2   ·   2 OVERS LEFT  │
│     32 LEGAL BALLS BOWLED        │
│                                 │
│  THIS OVER                      │
│  1   0   4   Wd   2              │
│                                 │
│  ADD SCORE                      │
│  [ 0 ] [ 1 ] [ 2 ] [ 3 ]        │
│  [ 4 ] [ 6 ] [ WIDE ]            │
│                                 │
│          [ UNDO LAST ]           │
└─────────────────────────────────┘
```

This is a content hierarchy example, not a final visual design. Final
layout, colors, typography, spacing, and component styling should follow
the visual references supplied by the user.

## 7. Key User Flow

1.  Open the application.
2.  Enter the total overs for the match.
3.  Start the match.
4.  After each delivery, tap the matching result (0, 1, 2, 3, 4, 6, or
    Wide).
5.  The application updates the total score, legal-ball count, current
    over, and remaining balls immediately.
6.  If the wrong result was entered, use Undo Last.
7.  If the match is extended, update the total overs without losing the
    existing score.
8.  End the match when the innings is complete.

## 8. Functional Requirements

-   **FR-01:** The scorer can set the initial over limit.
-   **FR-02:** The scorer can record a delivery with one tap.
-   **FR-03:** The total score updates immediately after a delivery is
    recorded.
-   **FR-04:** Legal-ball count increases only for legal deliveries.
-   **FR-05:** Wide deliveries add the configured wide extra and do not
    consume a legal ball.
-   **FR-06:** The current over and ball position are calculated
    automatically.
-   **FR-07:** Remaining balls are calculated from the over limit and
    legal balls bowled.
-   **FR-08:** The scorer can change the over limit during the match.
-   **FR-09:** Changing the over limit must not alter previously
    recorded deliveries or the score.
-   **FR-10:** The scorer can undo the most recent delivery.
-   **FR-11:** The interface clearly indicates when the innings has
    reached its ball limit.
-   **FR-12:** The current match state should survive an accidental page
    refresh or browser closure, using local persistence in the first
    release.

## 9. UX and UI Principles

-   Mobile-first design; optimize for one-handed use.
-   Keep the score visible without scrolling.
-   Use large touch targets with clear labels.
-   Make common scoring actions quick and consistent.
-   Avoid unnecessary screens, menus, charts, and decorative elements.
-   Use color sparingly; do not rely on color alone to communicate a
    delivery result.
-   Show clear feedback after each tap.
-   Make Undo easy to find, but prevent accidental repeated undo
    actions.
-   Keep the interface clean and purposeful rather than using generic
    AI-generated dashboard styling.
-   Follow the user's supplied references for visual direction.

## 10. Suggested Three-Phase Development Plan

### Phase 1 --- Project Setup and Core Scoring

**Objective:** Establish the project foundation and build a working
scoring flow.

-   Set up the frontend project and code structure.
-   Configure responsive layout foundations and reusable UI components.
-   Build the match setup screen with over selection.
-   Build the initial live scoring screen.
-   Implement score buttons and delivery recording.
-   Implement score, legal-ball, over, and remaining-ball calculations.
-   Add wide handling and Undo Last.
-   Persist the active match locally.
-   Test the core scoring logic with sample innings.

**Deliverable:** A functional mobile-responsive scorer that can be used
for a basic turf cricket innings.

### Phase 2 --- User-Focused UI and Match Experience

**Objective:** Refine the interface around real match-day usage.

-   Apply the supplied color, layout, and visual references.
-   Improve score visibility and touch-friendly scoring controls.
-   Add a clear current-over delivery strip.
-   Improve remaining-over and remaining-ball presentation.
-   Add an easy way to extend or adjust the over limit.
-   Add confirmation and feedback for important actions.
-   Test on common mobile screen sizes and in bright outdoor conditions.
-   Conduct a trial during an actual turf match and refine based on
    feedback.

**Deliverable:** A polished, easy-to-use scoring experience suitable for
regular turf matches.

### Phase 3 --- Admin and Match Management Experience

**Objective:** Add optional management capabilities after the core
scorer is stable.

-   Create an admin area if match organizers need it.
-   Add match history and saved match summaries.
-   Add options to review or correct previous deliveries.
-   Add configurable match rules, such as wide-run values and extra
    types.
-   Consider team and player details only if users request them.
-   Add export or sharing of a completed match summary if needed.

**Deliverable:** An expanded application for managing and reviewing
matches, without complicating the basic live scoring screen.

## 11. Acceptance Criteria for Phase 1

The first phase is ready when:

-   A scorer can start a match by entering the over limit.
-   Tapping 1, 2, 3, 4, or 6 updates the score and consumes one legal
    ball.
-   Tapping 0 consumes one legal ball and adds no runs.
-   Tapping Wide adds the configured extra and does not consume a legal
    ball.
-   The over and ball display advances correctly after legal deliveries.
-   Remaining balls and overs update correctly.
-   The over limit can be extended during a match without changing the
    existing score.
-   Undo restores the previous score and ball count.
-   A refresh does not erase the active match.
-   The main scoring screen works on a mobile viewport without
    horizontal scrolling.

## 12. Open Decisions Before Development

Confirm these rules with the players before implementation:

1.  Does a wide always add 1 run, or can the wide value vary?
2.  Should no-ball, bye, leg-bye, and overthrow scoring be part of Phase
    1 or postponed?
3.  Are wickets required in the first version, or should the first
    version track runs and balls only?
4.  When the over limit is extended, should the scorer be able to do so
    at any point in the innings?
5.  Should the match data stay only on the same device, or should it be
    shareable across devices?

**Recommended starting point:** Keep Phase 1 limited to runs, legal
balls, wides, over tracking, remaining balls, over-limit adjustment, and
undo. Confirm the local playing rules before adding more scoring
options.
