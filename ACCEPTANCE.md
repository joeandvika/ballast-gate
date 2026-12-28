# Acceptance matrix

One exercise, one physics level, two separately runnable engineering states. The [brief](brief/TASK.md) specifies R1–R5. The [contract](brief/INTERFACE.md) defines the exact observable inputs, counters and events.

## Package checks

| Requested item | Passing condition | Evidence |
| --- | --- | --- |
| 1 · Original task, materials and answer | An English development problem, a separately exportable editable PlayCanvas scene, a locked build and a playable solution to the same problem. | [Task](brief/TASK.md), [starter](starter/index.mjs), [scene](shared/world.mjs), [lockfile](package-lock.json), [reference](reference/index.mjs) |
| 2 · Runnable, playable, reproducible | In a clean directory the documented install and tests exit 0. The editable starter boots independently. A player can solve the reference in a real browser at normal speed. | [Run transcript](evidence/run.txt), [offline proof](evidence/offline.txt), [starter](evidence/starter.jpg), [reference](evidence/setup.jpg) |
| 3 · Executable and agent assessments | One command drives visible inputs and validates behavior on a replacement implementation. A second route works without code or developer tools and totals 100 points. | [Browser checks](grader/browser.mjs), [candidate run](evidence/candidate.txt), [screen-only protocol](grader/PLAYTEST.md) |
| 4 · Each check maps to a requirement | Every gameplay check refers to a numbered rule below with a threshold, reproduction method and observation. Disagreements fail the executable run. | [Rule tests](tests/mechanics.test.mjs), [independent reconstruction](grader/oracle.mjs), [captured report](evidence/report.json) |
| 5 · Sources and permissions | Project-specific material identified, upstream software versioned and credited, AI training, evaluation and adaptation covered under the commission. No production data or credentials needed. | [Origin and rights](RIGHTS.md), [notices](NOTICES.txt) |
| Additional material | Record revisions, observable AI-assisted work, defects found through play and retests. | [Development and feedback](DEVELOPMENT.md) |

## Behavioral checks

Each line names a reproducible test or visible operation. A report contains the input, expected cause, required contacts, observed actions and full event sequence for each named case.

| Rule | Threshold | How to verify |
| --- | --- | --- |
| R1 · Placement | Each of three rails takes a unique socket, angle ±30° in 6° steps. Delay is 0…240 ticks in multiples of 12. Swaps preserve angles. Cancel does not edit. All 198 single placements clear fixed parts and valid neighbours. | `npm run rules` geometry and invalid input tests. `npm test` controls and [configured board](evidence/split30-plan.jpg). |
| R1 · Dynamics | Initial velocity zero, L inactive until due, first 18 falling steps within 1.1 units of the gravity estimate, travel <14 units per tick. Reported surface contacts no farther than radius + 2.6 from the oriented rectangle. No penetration deeper than 3 units into a rail. Real contacts on both routes. | `split30` and `alternate30` in [report](evidence/report.json), [input driver](grader/controls.mjs), [touch layout](evidence/alternate30-plan.jpg). |
| R2 · Pressure | Contact and pose thresholds in the brief all required. 35 steady ticks followed by a gap reset the plate. Only 36 continuous ticks open it. | `early` and `split30`. First press 396, count 35 at 430, break 431, second press 434. [Review at 430](evidence/review.jpg). The deliberate mutant must fail at 430. |
| R2 · Gate | Open for the next 150 steps at most, close if pressure breaks, never reopen. Only a full trailing-edge passage qualifies. The last available step is valid. | R2 unit tests. Split route opens at 469, passes at 499, closes at 619. [Open sample](evidence/gate-open.jpg). S at 1.1 s passes at closure. S at 1.2 s [gets caught](evidence/pinched.jpg). |
| R2 · Collision | Neither an early nor a late arrival can pass a closed door. | `early` loses at [458](evidence/early.jpg). `late` loses at [650](evidence/late.jpg). Neither has a through event. |
| R3 · Dock | Whole-ball containment must last 60 steps after passage. Count zero at partial entry. A single exit clears progress. No victory at 59. | R3 unit tests. Split entry at 588, [win at 647](evidence/split30.jpg). Alternate entry at 536, [59 at 594](evidence/phone-review.jpg), [win at 595](evidence/alternate30.jpg). |
| R3 · Failure | Each eligible lost ball ends the run. The limit is 960 ticks. A terminal run cannot advance. | [Default miss](evidence/ready-miss.jpg), [flat timeout](evidence/flat.jpg), negative fixtures and terminal immutability tests. |
| R4 · Pause | State and layout stay fixed through a measured pause and attempted input. Single step adds 1, short advance adds 12. Help pauses and does not auto-resume. | `late.inspection` in the [report](evidence/report.json), `inputChecks` and `inspectAndResume` in [controls](grader/controls.mjs). |
| R4 · Reset and review | Every case resets to ready with the same plan, no live state, no event or tick history. Restore returns defaults. Replay reproduces the run. Review does not change the result. | `ready-miss` replay, `early` review and [last path](evidence/last-path.jpg). `alternate30` touch inspection. |
| R5 · Repeatability | Compare the full S and T traces at 4 vs 2 physics ticks per advancing draw. Same events, counters, contact sets and outcome, ≤0.5 units of drift per ball per tick. Only final draws may be shorter. | `split30/60` finish at 647 in 162/324 advancing draws. `alternate30/60` finish at 595 in 149/298. See `paired` and `cases` in the [report](evidence/report.json). |
| R5 · Presentation and failure reporting | English WebGL2 scene, visible balls at measured locations and physical gate state reflected on screen. A wrong run returns nonzero. | [Pixel checks](grader/pixels.mjs), [15 viewport checks](tools/viewports.mjs), `npm run verify-grader` and [run transcript](evidence/run.txt). |

## What the executable assessment can establish

The controller starts at the real setup screen. It moves rails, tilts, sets delay and launches through mouse, touch or keyboard input. It gets observations through the supplied read-only adapter. The audit imports board data and reconstructs the pressure, crossing, dwell, terminal decision and event sequence without calling reference rule functions.

The pixel probe decodes browser screenshots in a separate blank page. At least 25% of the sampled ballast patch must be amber and 22% of the pearl patch mint. After departure the starting ballast patch may be at most 14% amber. A closed gate sample needs at least 13% amber and an open sample must stay at or below 14%. The thresholds apply to the supplied scene and palette.

The test clocks control steps per draw. Physical refresh rates depend on the device. The independent checks detect specified failures and contradictions, but finite examples cannot prove resistance to a malicious reimplementation of the observer. Use a new plan, review the physical path, and inspect the submission if tampering is suspected. The declared controls and palette are part of the automatic comparison. The screen-only protocol allows a separate check of the experience.
