# Design changes and playtest record

RatioProofPlay used OpenAI Codex as an AI development agent. This is a record of implementation work, measured outcomes and changes. The runs below used automated input and screenshot inspection. No recruiting, human study, user quotations or independent human ratings are claimed.

## Iterations

| Stage | Observation | Change | Check |
| --- | --- | --- | --- |
| Rules and cost model | The opening collector alone creates load 11/10. With one balloon the same collector reaches exactly 12/12. | Include the proposed part in both sides of a build preview. Debit only after all checks. | R1, [blocked collector](02-reject.png) |
| Supply balance | In an early pure-rain run, 12 units per impact gave only 24 extra water before the third impact. The raft ran dry at tick 1680, six seconds before the next rain. | Use 14 per intact collector. Keep the 36 cap and 40-tick consumption interval. | Final pure-rain run collects 42, drinks 49 and docks with 11 left. The barrel route remains playable. |
| Lab separation | Requiring a full reference in order to boot the lab would disclose the solution. | Share only scenario constants, pixel primitives and cargo art. Export a file whitelist to a fresh folder. | Clean offline handout install. /reference/ returns 404 from the isolated starter. |
| First presentation | The title's left edge was cropped at 390×844. In taller tablet layouts the hull nearly touched the lettering. | Centre the portrait title independently and reserve vertical space for the airship. Keep separate controls at the side on wide screens. | Eleven browser sizes in [the run log](verification.txt). |
| Interaction | Rapid key and pointer inputs in one render frame could run a previously queued key twice. The fourth probe became a walk. | Consume each original keyboard event once. Keep the keyboard alternative to a drag. | Browser checks observe the exact four expected triples and the final refusal code. |
| Readability | The first touch layout made salvage small. In a storm the next-front header briefly repeated the current gust direction. At 720×480 and 768×480 the toolbar overlapped the hint. | Enlarge narrow-screen cargo, keep generous picking, separate active particles and next-front text, and split landscape breakpoints. | Tap route docks. Browser checks East on the header after the West impact, and checks instrument bounds and overlaps. |
| Packaging | An evaluator may be offline after installation or need to inspect a different submission. | Add one-file editions, license records and a command-line evaluation target. | Offline file launch, untouched external module and five deliberately faulty variants. |

## Representative AI development activity

1. Translated a survival-building request into the resource table, spatial rules, ordered storm events, failure and scoring conditions. Implemented the 20-tick simulation separately from Phaser.
2. Authored the starter marker, lane samples, input echo, pixel shapes, original airship, cockpit instruments, weather signals and Chinese and English interaction copy. Connected the reference scene to the simulation.
3. Drove early Node trials, corrected rain balance, tested additional edge cases, inspected Chromium captures and revised input handling and responsive layout. Constructed independent reference-free expectations and negative controls.
4. Ran a clean dependency installation and the full suite. Preserved selected unedited browser captures, a machine-recorded input log and raw terminal output. Checked sources and compared included open-source license texts to the local installed distributions.

## Observations from the recorded runs

The [input log](input-log.json) records the state observed **after** each listed input or checkpoint. Hook times in this log are return observations. The exact fixed-tick fixtures used by the independent evaluator are in [routes.json](../grader/routes.json). Real input and render frames may vary, so frame numbers in the browser log are not a pixel-by-pixel golden test.

* Desktop rain route. Four rapid probes use 9, 6, 2, 2 wood. After a timber haul and two spools the pilot places a second balloon and a bench. First impact reduces the intact 14/14 to 14/8. Both repairs together cost 2 fibre. The west, east and north impacts hit a balloon, the collector and another balloon respectively. Four catches and six patches end with stock 0/2/11 at tick 1960.
* Emulated touch route. The pilot walks, taps five blue barrels and one spool without a collector, and repairs the main after each impact. Three patches use 6 fibre. The outcome is home with 9/1/19. This exercises a second survival strategy and would not by itself earn the construction points.
* Negative outcomes. Doing nothing ends at tick 720. Catching only a barrel and leaving the envelope torn ends at tick 760. Each run's retry returns to nine planks and stock 9/5/18. These are separate test cases.
* Limits. The recorded browser is Chromium on macOS. Touch means synthesized touch in a mobile-size viewport. Real phones, other browser engines, assistive technology and subjective difficulty have not been independently tested. No performance or user-preference claims are inferred.

## Screen evidence

| Situation | Captured page |
| --- | --- |
| Initial lab and opening scene | [Starter](00-starter.png) · [Title](01-title.png) |
| Invalid purchase and legal hook | [Refusal](02-reject.png) · [Cast](03-hook.png) |
| Advance warning and lift crisis | [Warning](04-warning.png) · [Overload](05-storm.png) |
| Two returns | [Rain](06-home.png) · [Mobile](07-mobile.png) |
| Two losses | [Dry](08-dry.png) · [Fall](08-fall.png) |

For reproducible input conditions, commands and the test environment, see [the raw terminal record](verification.txt).
