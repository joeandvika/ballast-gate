# Skyraft Outpost · 云筏补给站

**One expert Phaser survival-building exercise, with a playable solution and independent evaluation kit.** Steer a pilot around a timber raft suspended from a balloon. Hook moving supplies, expand the deck and decide whether to patch or shed weight when the wind hits. Reach home with water after three storms. A complete uninterrupted run lasts 98 simulation seconds.

![Skyraft Outpost title screen](evidence/01-title.png)

## Run

Tested on macOS 27.3.1 arm64 with Node.js 24.13.1, npm 11.8.0, Phaser 3.90.0, esbuild 0.28.2, Playwright 1.66.1 and Chromium 161.0.8219.4. Use the directory containing this README. Pin to the supplied commit if checking out from a multi-branch repository.

```sh
npm ci --no-audit --no-fund
npm run dev
```

Open [the game](http://127.0.0.1:4173/reference/?lang=en) or [中文版](http://127.0.0.1:4173/reference/?lang=zh). The [starter lab](http://127.0.0.1:4173/starter/) is a separate Phaser scene. The server binds to loopback. Restart after editing. If the port is occupied, run `npm run dev -- --port 4210` and open port 4210 instead. Ctrl+C stops it.

The first installation requires npm access or a complete local package cache. Gameplay has no network dependency. `npm run build` creates a static site in `dist/`. `npm run preview` serves the existing build. `npm run portable` additionally creates **dist/skyraft-reference.html** and **dist/skyraft-starter.html** with inline code, art and notices. Open either file directly in a browser.

## Play

| Goal | Mouse or touch | Keyboard |
| --- | --- | --- |
| Move | Tap a connected plank | WASD or arrows |
| Salvage | From an edge drag towards a bundle and release, or tap the bundle | Q cycles targets, Space casts |
| Install | Select a tool then a tile | 1 deck, 2 balloon, 3 collector, 4 bench. Arrows + Enter place |
| Recover | Tap Patch, or Dismantle then a tile | E repairs, X selects removal. Esc cancels |
| Learn and pause | Flight manual or pause button | P pauses. H opens the manual during a flight |

Water drops once every two seconds. A blue barrel restores 10. Each working collector stores 14 at impact. Survive west, east and north winds at 30, 60 and 90 seconds. When mass exceeds effective lift, stabilize within eight seconds. The speaker starts muted. The manual and pause menu include reduced motion. A fresh retry resets the trip.

![A torn envelope and damaged west balloon](evidence/05-storm.png)

## Give the task to a candidate

Read [the original brief](task/brief.md), [中文题面](task/requirements.zh.md) and [the public state contract](task/contract.md). To distribute the starter without answers, run

```sh
npm run handout
```

Give **only the generated handout directory** to a candidate. It contains 28 files including the standalone lab, sample cargo, specification, empty rule interface, lockfile, local tooling and licensing. A separate copy can be exported using `npm run handout -- --out exercise-2`. The command will not overwrite an existing directory. `npm run starter` opens the local root on the lab. The full checkout also serves the solution. Use an isolated handout for assessed work.

## Evaluate

```sh
npm test
npm run test:engine
npm run test:replacement
```

The first command runs eight black-box cases without a browser. To evaluate a different implementation while keeping the evaluator unchanged, use `npm test -- --target /absolute/path/to/candidate.mjs`. Use `--only R1` for one case. The module must match the [public contract](task/contract.md). Run untrusted submissions only in an isolated environment without secrets. Candidate modules execute JavaScript. The second and third commands are internal regression checks on the reference, including a clean substitute and five faulty variants.

For the complete verification, install the Chromium revision for this Playwright version if absent, then run the suite. On a Linux machine without browser libraries use an environment that supplies Playwright's Chromium system dependencies. The recorded environment already had the browser installed.

```sh
npx playwright install chromium
npm run verify
```

The full verification checks license files, builds both portable pages, runs the rule, engine and replacement suites, exports and independently installs the starter using npm's local cache, and plays four full browser routes with ordinary controls. Allow about two minutes on a comparable machine. Browser runs generate fresh evidence under `artifacts/live/`. The original [run log](evidence/verification.txt), [input observations](evidence/input-log.json) and [recorded screenshots](evidence/changes.md#screen-evidence) stay unchanged. To run just the browser portion use `npm run test:browser`. For the shorter layout and input smoke test use `npm run test:browser -- --quick`. The browser driver reads a serialized observation at `?observe=1`, without state setters, simulated clock jumps or remote requests.

* [Human or agent playtest and 10-point rubric](evaluation/agent.md)
* [Requirement-by-requirement acceptance matrix](evaluation/matrix.md)
* [Design iterations, AI work record and automated feedback](evidence/changes.md)
* [Provenance, AI training and evaluation permissions](SOURCES.md) · [MIT](LICENSE) · [dependency notices](licenses/)

## 中文交付索引

这是同一题的起始工程、可玩参考成品和两套验收资料。按上方命令安装，运行 `npm run dev`，在标题页切换语言。独立题包通过 `npm run handout` 导出。浏览器离线版通过 `npm run portable` 构建。执行 `npm test` 检查固定操作和逐步库存，执行 `npm run verify` 完成依赖、替换解法、独立起点、浏览器和实际通关复核。请对照[中文需求](task/requirements.zh.md)、[操作与评分](evaluation/agent.md)、[验收对照](evaluation/matrix.md)及[来源授权](SOURCES.md)。真实命令输出与截图保存在 [evidence](evidence/) 目录。
