# Development and playtest record

This is an engineering record of observable revisions and results. OpenAI Codex assisted with the brief, implementation, play sessions and tests. The measurements below came from local simulation, Playwright interactions in Chromium and inspection of rendered screenshots. No external playtesters or physical phones were used.

## Building the exercise

1. **Separate the routes.** The first prototype tested a delayed release and moving contact along a single incline. The complete level shares three different rail lengths across six sockets. A player can route H on the short rail and L over the two longer rails, or put H on the longest rail and route L over the shorter pair. All 198 individual placements and all legal pairs were checked for conflicts.
2. **Resolve a pressure edge case.** A ball against the plate's right stop can settle slightly beyond the ideal circular centre limit of 403 because Matter approximates a circle by a polygon. The measured terminal centre on route S is about 403.05. A half-unit allowance on each side of the plate now accommodates that approximation. Genuine pad contact, a vertical band and both speed limits are still required. A test at 403.51 must fail.
3. **Make time inspectable.** The switch, window and dock use integer ticks. The shutter checks its state at the start of a physical step. With a delay of 1.1 seconds on S the pearl clears at 619, exactly as the window expires. One extra notch traps its trailing edge. A centre-only crossing test would incorrectly let that attempt pass.
4. **Build the starter separately.** The common shell contains the English interface, PlayCanvas renderer, inputs and visible level data. A learner supplies the execution factory. The isolated export checks that the starter can boot and that the answer route is absent. A second run copied the three reference modules into the starter folder of a disposable export, started its separate host and ran the complete external grader. See the [candidate output](evidence/candidate.txt).
5. **Check the grader against a wrong build.** A disposable candidate with the switch threshold changed from 36 to 35 was rejected at the first invalid tick, 430. Its exit status was 1. The normal run exited 0. [The reproducible control](tools/verify-grader.mjs) creates its own temporary folder and removes it after testing.

## Feedback from automated play and visual review

| Observation | Revision | Retest |
| --- | --- | --- |
| A failed attempt could be hard to diagnose after the balls returned to their reservoirs. | Preserve the layout, retain only the last completed path, and show it as a toggleable dotted trace after a loss. Include a cause-specific hint. | Early collision at 458, then Adjust and toggle with T. [Last path](evidence/last-path.jpg). |
| The 35th pressure step and the 59th dock step were too brief to judge during live play. | Add a pause stepper, event jumps, a one-tick review slider and a separate replay. The readouts use the stored sample. | Review 430 → 431 shows 35 → 0, and 594 → 595 shows 59 → 60. Returning to the result preserves the original events. [Plate](evidence/review.jpg) · [Dock](evidence/phone-review.jpg). |
| After a pointer click on a step button, Space activated that button a second time. | Distinguish pointer focus from Tab focus. Keep native keyboard activation on intentionally focused controls. | The mixed-input test pauses, advances one and then twelve, inspects an opening, resumes with Space and reaches the late collision at 650. |
| Replacing the editor with the live readings moved the board on narrow screens. On a 320 × 568 viewport the main button extended below the visible area. | Reserve the instrument height. Compact the short-screen layout, retain both touch controls and keyboard paths, and honor reduced motion. | Fifteen viewport checks from 320 × 568 to 1920 × 1080. All showed a 0.0 px board shift from setup to pause, with the main action visible. [Phone setup](evidence/phone.jpg). |
| Matching a result flag alone would miss a static image or a mistimed collision. | Check the visible ball colours and gate stripe at measured world coordinates as well as the logged events. Compare different time groupings and accept new input plans. | Nine pixel checks in the main suite. A third geometry, A6 −30°, B1 +12°, C3 −18°, delay 36 ticks, docks at 627 for both clocks. |

## Reproduction notes

The [run log](evidence/run.txt) records the commands and output of the clean-directory checks. Package funding and audit output were disabled for this transcript. Playwright's shared browser cleanup was disabled and a previously installed browser binary was available. A negative test inside `verify-grader` prints its own intentional failure. The parent checks its status, rule and tick. The [offline run](evidence/offline.txt) separately exercises the ordinary clock with HTTP disabled. The [report](evidence/report.json) includes all recorded player actions, per-case outcomes and contact events. Wall-clock timings and the exact tick at which a human or browser pauses can vary.

The [screen-only test](grader/PLAYTEST.md) is supplied for independent evaluation. No buyer score or human endorsement is claimed.
