# Ballast Gate

**B2 / 07596** · One hard physics puzzle · PlayCanvas 2.25.0 · English

Three rails, six sockets, two falling balls. The orange ballast must settle on a pressure plate. The mint pearl has to clear a gate that opens once, then stay completely inside the dock for half a second. The player builds both paths before launch.

![The lab at setup. The blue-green mechanical board sits beside the rail and delay controls.](evidence/setup.jpg)

## Start here

| Your role | What to open |
| --- | --- |
| Exercise author | [Original brief](brief/TASK.md) and [simulation contract](brief/INTERFACE.md). Export a solution-free project with `npm run starter`. |
| Player | Run the reference below. Choose **How to play** for the controls. **Review** lets you inspect any tick of the run you just made. |
| Evaluator | [Acceptance matrix](ACCEPTANCE.md), [screen-only agent playtest and rubric](grader/PLAYTEST.md), [measured evidence](evidence/run.txt). These contain spoilers. |
| Reviewer | [Development and playtest record](DEVELOPMENT.md), [provenance](RIGHTS.md) and [upstream notices](NOTICES.txt). |

## Reproduce the game

From the directory with `package.json`, use Node.js 24, npm 11 and a Chromium browser with WebGL2. Install development dependencies too. The first two commands download packages and the test browser. No PlayCanvas Editor login, API key or remote asset server is needed.

```sh
npm ci
npx playwright install chromium
npm test
npm run dev
```

With the local server running, open the [reference game](http://127.0.0.1:4176/reference/) or the [starter workspace](http://127.0.0.1:4176/starter/). Stop the server with Ctrl+C. Restart to rebuild after source edits. To use another port run `npm run dev -- --port=4178`.

For a portable copy run `npm run offline` after installation. This builds **artifacts/Ballast-Gate.html**, opens it in offline Chromium, plays to a verified win using the normal clock, and checks for HTTP requests. Open that single file in a WebGL2 browser, with no server required. Licenses travel with the file. Build outputs are generated locally.

**Tested environment.** macOS 27.3.1 on arm64, Node v24.13.1, npm 11.8.0, Playwright 1.66.1 with Chromium 161.0.8219.4, esbuild 0.28.2, PlayCanvas 2.25.0 and Matter.js 0.20.0. See the [command transcript](evidence/run.txt) and [offline check](evidence/offline.txt). On Linux with missing system libraries, use a Chromium-ready image or install the system dependencies for your Playwright release. A blank canvas or the WebGL warning means the browser cannot initialize the scene.

## Give a learner the starter

```sh
npm run starter
cd artifacts/student
npm ci
npm test
npm run dev -- --port=4177
```

Give the learner **only the freshly exported folder**, before installing packages. It contains its own README, brief, lockfile, interactive PlayCanvas scene, controls, procedural assets, interface and smoke test. It excludes the completed simulation, evaluator, successful layouts, screenshots, development log and parent Git history. The public repository itself contains the answers. Keep it separate during a blind assessment.

The exported instance offers [the starter](http://127.0.0.1:4177/starter/) and returns 404 for the reference route. Launch is intentionally disabled until the learner supplies the simulation factory. The export command refuses to replace an existing learner folder. Move existing work to a safe place before exporting again.

## Grade an independent candidate

Serve the completed learner project on port 4177 as above. From a **second terminal in this evaluator project** run

```sh
npm run grade -- --url=http://127.0.0.1:4177/starter/
```

Keep the supplied DOM, engine, read-only adapter and board palette for automated grading. Point the grader at an HTTP loopback page using 127.0.0.1, with a trailing slash and no credentials, query or fragment. It operates the visible controls and observes the browser. It does not import a candidate's simulation. Use an isolated test environment for external submissions. The URL restriction alone is not a security sandbox.

| Command | What it checks |
| --- | --- |
| `npm test` | Rule tests, starter boot, controls and all nine full reference runs including timing and pixels. |
| `npm run rules` | Headless physics and boundary assertions only. |
| `npm run browser -- --case=early` | One named browser case. Use any name in [cases.mjs](grader/cases.mjs). |
| `npm run viewports` | Fifteen desktop, tablet and phone sizes using the regular URL and reduced motion. |
| `npm run verify-grader` | Connect the solver to a disposable student export. Then change 36 to 35 in that copy and require rejection at tick 430. One nested FAIL is intentional. |
| `npm run browser -- --plan=6,-30,1,12,3,-18,36` | Extra solution with no named fixture, tested with both clock schedules. |
| `npm run build` | Build local starter and reference web bundles without starting the server. |

For new probes append `--plan=A_slot,A_angle,B_slot,B_angle,C_slot,C_angle,delay_ticks` after `--`, replacing each field with an integer. Use the same flag with `grade` and its URL. The expected outcome defaults to `docked`. For a negative, add e.g. `--expect=early`. Use `--case` or `--plan` separately. A custom probe supplements the required suite.

Default runs save **report.json** and screenshots in `artifacts/reference/` or `artifacts/candidate/`. Custom plans have their own `-custom` suffix. Each report contains actions, inputs, expected outcome and contacts, observed event timeline, step count and pixel observations. A failed physics assertion identifies the first detected mismatch and records a screenshot when possible. The process exits nonzero on failure. Setup errors that precede any physics step have no mismatch tick. See [the archived report](evidence/report.json).

### Where the work lives

- `shared/` contains the PlayCanvas scene, board geometry, controls, audio, instruments, run review and shell shared by both versions.
- `starter/index.mjs` leaves the simulation open. `reference/` implements the completed world and rules.
- `tests/` covers geometry, physics invariants and the audit itself. `grader/` contains the browser controller, independent checks, scenarios and human-readable playtest.
- `tools/` builds, serves and exports the project. `evidence/` preserves the actual test record. `artifacts/` and `dist/` are local outputs.

Created with OpenAI Codex for this single exercise. [Rights and dependency details](RIGHTS.md).
