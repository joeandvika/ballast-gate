# Provenance and permission record

Skyraft Outpost / 云筏补给站 is one original Phaser coding exercise. The project author name is **RatioProofPlay**, working with **OpenAI Codex** as the AI development agent. The design, implementation, visual patterns, bilingual copy and tests were produced for this exercise. No human playtest or sole human authorship is claimed. Descriptions below refer to the complete evaluation kit. The exercise-only handout deliberately leaves out the solution, grader and evidence.

## Original contributions

| Path in the complete kit | Source and method | Terms |
| --- | --- | --- |
| `task/`, root README, `shared/spec.mjs` | Newly written survival rules, timing, scoring targets, costs, lane constants and instructions | Project MIT |
| `shared/pixels.mjs`, `shared/cargo.mjs` | Original integer-pixel drawing functions, hand-authored sprite strings for logs, spools and water barrels, seeded wood grain | Project MIT |
| `starter/` | New Phaser lab, key and pointer echoes, marker, drift demonstration and empty candidate interface | Project MIT |
| `reference/art/` | Original procedural sky, layered clouds, background islands, balloon gores and insignia, hull, pilot, rotors, rope, tools and block lettering. Generated locally from geometry and character grids | Project MIT |
| `reference/` outside art | New fixed-step simulation, scene, interaction, UI, two dictionaries and vector control marks. Short noise effects synthesized by Web Audio on request. No recordings or music | Project MIT |
| `grader/`, `checks/`, `tools/`, `evaluation/` | New independent fixtures, checks, research-free test procedures, build scripts and agent rubric. The evaluator reads only the public API | Project MIT |
| `evidence/` | Screenshots rendered by the included browser game, notes, actual command output and input observations with synthetic game state. Engine and tool names identify the software exercised | Project MIT for original contributions, third-party notices below |
| `package.json`, `package-lock.json`, `.gitignore` | Local configuration and npm-generated dependency resolution metadata | Project MIT for original contributions, per-package terms below |

To the extent the project contributors hold rights, the [MIT grant](LICENSE) applies to all original code, task text, game assets, renders, reference game, evaluation materials and documentation. It expressly permits reproduction, use, distribution, commercial use, adaptation, rewriting, processing, modification and incorporation into datasets, including **AI model training, fine-tuning, benchmarking and evaluation**. Preserve the notice as specified by the license. No exclusivity or control over public-domain material is asserted. Third-party software retains its own terms. It is not necessary to place dependencies, browser binaries or system fonts into any training dataset.

本项目原创部分依照 [MIT 许可](LICENSE) 提供。权利范围内明确允许用于 AI 模型训练、微调、评测、基准测试、改写与再加工，允许商业使用、复制、修改和分发，按许可保留声明。第三方软件分别遵循下列许可。未使用客户私有代码、生产数据、个人资料、有效口令、第三方插画、下载的字体、音频或商业角色。画面由本工程代码绘制，正文调用设备已有字体。

## Open-source dependencies and runtime

The exact **source tarball URL**, version, license identifier and integrity digest of **every** direct, transitive and platform-specific npm package are recorded at `packages["node_modules/<name>"]` in [the lockfile](package-lock.json). Source and license records are checked by `npm run audit:sources` in the full kit. No dependency directory, downloaded browser or compiled binary is committed.

| Software | Upstream and use | Terms included |
| --- | --- | --- |
| Phaser 3.90.0 | [phaserjs/phaser](https://github.com/phaserjs/phaser/tree/v3.90.0) · npm package, local Arcade distribution `dist/phaser-arcade-physics.min.js` used as the game engine. No optional Spine runtime used | [MIT](licenses/phaser-MIT.txt) |
| eventemitter3 5.0.4 | [primus/eventemitter3](https://github.com/primus/eventemitter3) · Phaser dependency | [MIT](licenses/eventemitter3-MIT.txt) |
| Earcut 2.2.4 and Simplify-derived code | [Mapbox](https://github.com/mapbox/earcut/tree/v2.2.4) and [mourner](https://github.com/mourner/simplify-js) · notices copied from the Phaser 3.90.0 Arcade source distribution | [ISC](licenses/earcut-ISC.txt) and [BSD 2-Clause](licenses/simplify-BSD.txt) |
| esbuild 0.28.2 and the matching optional @esbuild platform binaries | [evanw/esbuild](https://github.com/evanw/esbuild) · local JS build tool. npm selects one binary for the host | [MIT](licenses/esbuild-MIT.txt) |
| Playwright and playwright-core 1.66.1 | [microsoft/playwright](https://github.com/microsoft/playwright) · validation tools, excluded from browser bundles | [Apache 2.0](licenses/playwright-Apache-2.0.txt), [NOTICE](licenses/playwright-NOTICE.txt), [package notices](licenses/playwright-ThirdPartyNotices.txt), [core notices](licenses/playwright-core-ThirdPartyNotices.txt). Inlined tool dependencies retain their installed `lib/**/*.LICENSE` notices |
| Node.js 24.13.1, npm 11.8.0 and Chromium 161.0.8219.4 | Test environment supplied separately. [Node](https://github.com/nodejs/node/blob/v24.13.1/LICENSE), [npm](https://github.com/npm/cli/blob/latest/LICENSE), [Chromium](https://chromium.googlesource.com/chromium/src/+/HEAD/LICENSE) | Environment only, no runtime executable redistributed. Each installed distribution carries its own third-party notices |

The build assembles `dist/vendor/NOTICES.txt` beside the runtime and embeds notices in each optional portable page. The game loads no remote fonts, code, data, advertising or analytics. Only local game input is observed in the test runs.
