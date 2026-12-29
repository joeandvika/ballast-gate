# Acceptance and traceability

The executable grader reads the submitted module as a subject. It does not import rendering code, use the subject's derived totals or ask the subject for correct outputs. [Routes](../grader/routes.json) are time-stamped inputs. [The evaluator](../grader/cases.mjs) computes load from cells, maintains its own balance and compares each tick. Browser controls are checked separately against the displayed game.

| Requirement | Probe | Minimum observable pass | Evidence |
| --- | --- | --- | --- |
| P1 · Phaser, start, movement | Open the lab and game, WASD and tap, pause, change size, resume | Phaser 3.90.0, initial deck 9, 9/5/18, 7/10. No input across holes and no progression on pause | R2, R5 and browser layout / keyboard checks |
| P2 · Interception, ID lifetime | Launch #1, re-launch while busy, attempt spent #1 and interior launch, miss, collect spool and barrels | Tag tick 7, +3 only at 13. Distinct IDs. +2 fibre. +10 water with 36 cap. Miss pays zero | R3, drift test, browser drag and tap, [hook shot](../evidence/03-hook.png) |
| P3 · Costs, equality, weight | Four probes in the [brief](../task/brief.md), isolated deck, unsupported module | Exactly (9,7,10), (6,8,12), (2,12,12), (2,12,12), without any rejected side effect | R1–R2, [refusal](../evidence/02-reject.png), [browser log](../evidence/input-log.json) |
| P4 · Removal and connectivity | Build a two-plank bridge and bench, walk across, remove in reverse | Reject bridge, occupied floor, original floor. Remove module first. Half wood rounded down, minimum one. Lift reflects changes that tick | R2, R4, unload-only regression and browser keyboard test |
| P5 · Storms | Inspect 440/600, 1040/1200, 1640/1800 warnings/impacts and compare sides | W/E/N. 14 rain per intact tank before the hit. Windward intact module breaks. Deficit starts 160-tick grace once | R4, rain + barrels ledgers, [storm shot](../evidence/05-storm.png) |
| P6 · Repairs | Patch twice at 600, try no-fibre repair, test discount and removal | Lift 6 → 10 → 12 before advancing another tick. Standard cost 2, working bench cost 1. Unload can cancel grace | R4, both full routes and engine regression tests |
| P6 · Finish, losses, reset | Idle, one barrel without repairs, two full successful routes, retry | Dry 720, fall 760, legal home 1960 with water 11 or 19. No frozen-state mutation or residual timers. | R5, survival, full browser routes, [home](../evidence/06-home.png), [touch](../evidence/07-mobile.png) |
| P7 · Source and reproducibility | Install from lock, build, export isolated starter, run checks and open offline editions | Exit 0, no answer in handout, no remote runtime requests, complete sources and notices | [Environment and raw output](../evidence/verification.txt), [licenses](../SOURCES.md) |

## Buyer checklist

1. **One expert Phaser survival-building problem.** [Original English brief](../task/brief.md), [Chinese brief](../task/requirements.zh.md), [API](../task/contract.md), [starter](../starter/game.mjs), [shared data](../shared/spec.mjs), [reference](../reference/game.mjs) and [locked environment](../package-lock.json) all belong to the same exercise.
2. **Runnable game.** A clean installation launches both the lab and the reference. The browser must reach both victories and both loss states using inputs. Review the [run record](../evidence/verification.txt).
3. **Two evaluation methods.** Run all eight [black-box cases](../grader/check.mjs). Independently complete the [agent playtest](agent.md). Require all eight executable cases, all mandatory player gates and at least 8/10 from observation.
4. **Traceable threshold.** Each row above gives an observable result. Five single-fault replacements must be rejected by their corresponding R1–R5 cases. The exercise handout excludes the evaluator.
5. **Rights.** [Source inventory](../SOURCES.md), [original license](../LICENSE) and [third-party notices](../licenses/) must accompany the kit. The [development record](../evidence/changes.md) includes iteration and playtest limitations.
