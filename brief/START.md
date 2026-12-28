# Ballast Gate · Starter

Implement the physics of one hard PlayCanvas puzzle. Begin with the [development brief](brief/TASK.md) and [interface](brief/INTERFACE.md).

Use Node.js 24, npm 11 and WebGL2. From the folder containing this file run

```sh
npm ci
npx playwright install chromium
npm test
npm run dev -- --port=4177
```

Open [the lab](http://127.0.0.1:4177/starter/). This copy lets you place and tilt the rails, set a delay and use the manual. Launch is intentionally disabled until you connect a factory in `starter/index.mjs`. Keep the scene and inputs, add your implementation to `starter/` and restart the server to rebuild. `npm run build` also creates the local bundle in `dist/starter/`.

The included smoke test checks startup and editing. It does not certify your puzzle. Provide two winning configurations and a losing one with your submission. Check the timing and dock thresholds in the brief. The first installation downloads pinned packages and Chromium. The game runs locally without a login or network service.

See [RIGHTS.md](RIGHTS.md) and [NOTICES.txt](NOTICES.txt) for credits and reuse conditions.
