# Skyraft Outpost · 云筏补给站

Build **one expert survival and construction game in Phaser 3.90.0**. Read the player brief in [English](brief.md) or [中文](requirements.zh.md). Use the [test contract](contract.md) to keep your rules independently runnable.

## Start the lab

Use Node 24.13.1 and npm 11.8.0. From the handout directory run

```sh
npm ci
npm run dev
```

Open [the starter](http://127.0.0.1:4173/starter/). Pass `-- --port 4210` if 4173 is busy. Restart the local process after editing. The first install needs npm registry access or a complete cache. Runtime requires no external service. `npm run build` creates the local site. `npm run portable` also builds `dist/skyraft-starter.html` for offline use.

The supplied scene is a lab. WASD moves a marker across 7×5 cells. Click or drag for a coordinate echo. Space freezes the moving samples. Press 1–4, E and X to check key events. No resource, collision, building, storm, repair or victory logic is solved for you.

## What to return

1. Implement `create`, `action` and `step` in `starter/candidate.mjs`. Connect the browser scene in `starter/game.mjs` to the same module. Keep it locally runnable with the existing commands.
2. Supply your source, instructions, any added assets, provenance and applicable licenses. Record a complete run and at least one rejection and one failure. Keep private data and credentials out.
3. The evaluator may call your module with prescribed actions and play the game from a fresh browser. The two views must agree. A test-only simulation paired with a disconnected interface fails the task.

起始工程仅回显输入。请阅读[中文题面](requirements.zh.md)，实现独立规则模块并接入同一份 Phaser 场景。提交时保留锁文件、运行说明、测试记录和素材授权。
