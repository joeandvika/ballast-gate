# Simulation interface

The starter owns the PlayCanvas scene, controls, app clock and review UI. Connect your physics in `starter/index.mjs`. Internal module structure is your choice.

```js
import {boot} from '../shared/boot.mjs'
import {createRun} from './simulation.mjs'
boot(createRun)
```

## Input

The factory gets a new plain object each launch. The array is in A, B, C order. Sockets are one-based, angles are in degrees, delay is an integer number of ticks. This example is the initial puzzle.

```json
{"rails":[{"slot":2,"deg":-12},{"slot":4,"deg":12},{"slot":5,"deg":6}],"delay":72}
```

Use `validPlan` in `shared/level.mjs` to validate direct calls. Reject invalid plans. Keep your own copy. Do not change the controls while simulating. The supplied `beam(i, rail)` returns a rectangle for zero-based index i.

## Factory result

| Member | Contract |
| --- | --- |
| `step()` | Advance exactly one physics tick if running. After a terminal result further calls have no effect. |
| `result` | A live property or getter. One of `running`, `won` or `lost`. The shell handles setup and pause. |
| `events` | Ordered, append-only array for this run. Start over on every launch. |
| `snapshot()` | A fresh serializable object including fresh contact arrays. Never hand out moving engine objects. |

The snapshot at tick 0 for the example above is

```json
{
  "tick": 0, "result": "running", "cause": "",
  "charge": 0, "window": 0, "spent": false, "hold": 0, "passed": false,
  "heavy": {"active": true, "x": 100, "y": 72, "vx": 0, "vy": 0, "rotation": 0, "contacts": []},
  "light": {"active": false, "x": 900, "y": 72, "vx": 0, "vy": 0, "rotation": 0, "contacts": []}
}
```

- `charge` is 0…36. `window` is **remaining** open ticks, 0…150. `spent` latches on closure. `passed` latches on clearance. `hold` is 0…60.
- `cause` stays empty while running. It becomes one of `heavy`, `light`, `early`, `late`, `pinched`, `miss`, `timeout` or `docked`. Only the last is a win.
- Give positions and velocities in board units and units/s, rotations in radians. Round observations to three decimal places. Matter's normalized `Body.getVelocity` components need multiplication by 60 to obtain units/s.
- `contacts` is the sorted list of currently active counterpart labels, including sustained contacts. Use `A`, `B`, `C`, `pad`, `back`, `lip`, `chute`, `cup`, `left-wall`, `right-wall`, `gate`, `heavy` or `light` as appropriate. Omit the inactive pearl from the simulation.

## Events

Record `{tick, type}` with the following additions. Use integer ticks. Re-entry after a gap produces a new contact, continuous contact produces one event. When a step has several contacts, log H before L and sort each ball's new counterpart labels lexically.

| Type | When | Extra fields |
| --- | --- | --- |
| `release-H`, `release-L` | Launch and actual release respectively | H first if simultaneous |
| `contact` | A new counterpart becomes active | `ball` is H or L, `body` is its counterpart label. Include ball centre `x` and `y` at that step. |
| `through` | L clears the gate | — |
| `press`, `break` | Charge becomes 1 or a partial charge breaks | `steps` on break gives the prior count |
| `open`, `close` | Window starts or ends | — |
| `inside`, `exit` | Hold becomes 1 or an ongoing hold breaks | `steps` on exit gives the prior hold |
| `won`, `lost` | First terminal decision | `reason` equals the final cause |

Order events by the tick sequence in [TASK.md](TASK.md). Record the terminal event at its decision point. A simultaneous passage and closure logs `through` before `close`. Finishing a full charge is distinct from breaking a partial charge. Count a new press after each interruption.

## Browser observation

Append `?test=1` to enable the supplied read-only observer. Optional `&hz=30` or `&hz=60` selects a deterministic number of ticks per draw. The gameplay surface is unchanged. A normal URL exposes no observer.

- `window.ballast.read()` gives a copy of the current shell mode, plan, selected index, armed selection, state, events, engine version, clock target, starter flag and canvas dimensions. The ready mode has null state and zero events.
- `window.ballast.history()` gives all snapshots from tick 0 through the current tick for this launch. `draws()` gives the final tick per advancing draw, including manual advances. Reset clears both.
- Visual review reads saved samples. The observer still describes the actual run and its original result. No jump-to-win, placement setter or simulated event injection is available.

Do not replace or bypass this observer. Tests set the layout using visible controls. You can debug your implementation one step at a time from Pause, or revisit a completed run from Review.
