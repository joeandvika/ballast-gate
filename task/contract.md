# Public simulation contract v1

This is an input/output contract for an independent evaluator. Implement an ES module with three synchronous named exports. Do not require a DOM or a network connection to load it. Use ordinary serializable data. Calls are made sequentially. Use your own rendering and internal helpers.

| Call | Contract |
| --- | --- |
| `create(seed=6158)` | Return a new state with the unsigned 32-bit seed. Independent calls cannot share mutable state. |
| `action(state,command)` | Mutate that state immediately. Return `{ok:true}` or `{ok:false,code}`. Extra result fields are allowed. Commands do not advance time. |
| `step(state,count=1)` | Advance up to count whole 50 ms ticks. Stop on pause or a terminal state. Return the same state object. A zero count is a no-op. |

Use `node grader/check.mjs --target /path/to/candidate.mjs` from a separate evaluator checkout. Only load trusted code into a Node process. Do not import the grader into a submission.

## Observations

A fresh state exposes at least the following properties. Extra deterministic fields are fine. All x/y coordinates use positive east/south. The tile origin is the centre.

| Field | Shape and initial value |
| --- | --- |
| seed, tick, phase, reason | 6158 (or explicit argument), 0, `active`, null |
| stock | `{wood:9,fiber:5,water:18}` |
| player | `{x:0,y:1}` (additional facing data allowed) |
| tiles | array of nine cells in [−1,1]². Cell fields `x,y,base,part,broken`. Initial base true, part null, broken false. Extension base false. |
| loot | eight carriers in lane order. Each exposes `id,kind,x,y,visible`. IDs 1 through 8. Kind is `wood`, `fiber` or `water`. |
| cast | null or an object with current position, `returning` and `cargo`. Cargo is null or `{id,kind}`. |
| mainTorn, storms, fallAt | false, 0, null. While overloaded, fallAt is the absolute deadline tick. |
| stats | running nonnegative integer counters `catches,misses,builds,repairs,salvaged,drank,rain,overflow`. Start at zero. Rain counts water stored from collectors after clipping. |
| events | chronological records. Retain at least the latest 72 events, starting with an empty array. Every record has `type,tick`. |

The following event fields are required. Further events and metadata are allowed. Every accepted collection, warning and impact must be represented once. A refused input must leave all physical state, timing and resource counters intact.

| Type | Additional fields |
| --- | --- |
| `blocked` | `code` on active gameplay rejection |
| `hook`, `collect` | `id,kind` at capture and return respectively. Include actual credited `amount` on collect. |
| `warning` | `side` in W, E, N |
| `storm` | `index` 1–3, `side`, `rain`, damaged module `part` or null |
| `finish` | `reason` equal to the terminal state reason |

## Commands

* `{type:"move",dx,dy}` moves one step N, E, S or W. Other directions reject with `direction`. No floor at the destination gives `waterEdge`. Multi-tile tap paths use successive legal steps.
* `{type:"cast",id:1}` leads a visible carrier. `{type:"cast",x,y}` aims at an absolute world point, including open sky. Reject an existing hook as `busy`, interior start as `edge`, unavailable ID as `gone`, invalid or nearer than 0.25 as `aim`, in this order. The player may keep moving.
* `{type:"build",part:"deck",x,y}` uses one of `deck,lift,tank,bench`. Validation order is invalid part or out of bounds / non-integer cell → `outside`. A plank colliding with a plank → `occupied`. No shared side → `adjacent`. A module without a plank → `floor`. Two modules → `occupied`. Then check `wood`, `fiber` and `heavy` in that order. Costs and mass are given in the [brief](brief.md). New parts start intact.
* `{type:"scrap",x,y}` removes a module and leaves its plank. For an empty plank, reject original deck (`original`), standing pilot (`standing`) or loss of cardinal connectivity (`split`). Missing plank → `floor`. Refund only the wood specified in the brief.
* `{type:"repair"}` uses the fixed priority from the brief. Within each class repair smallest y then smallest x. Reject `intact` if there is nothing to repair and `needFiber` if the current cost cannot be paid. Recalculate effective lift and the grace interval immediately on every successful change.
* `{type:"pause"}` and `{type:"resume"}` set phase to `paused` and `active`. While paused all gameplay inputs reject with `paused`. A terminal state rejects them with `ended`. `{type:"reset"}` works in every phase and recreates the entire original state at tick 0 with the same seed. Unknown active actions reject with `command`.

## Drift and interception

The public [scenario data](../shared/spec.mjs) supplies the initial lanes and numerical constants. Each lane array is `[kind,originX,originY,dx,dy,span,initialDistance]`. Start with the seed as an unsigned integer a. For each consecutive pair of lanes in order, update once with `a=(Math.imul(a,1664525)+1013904223)>>>0`. Speed per tick for both carriers equals the corresponding base from `[0.012,0.010,0.014,0.019]` plus `(a%5)*0.0003`. At seed 6158 the four speeds are 0.0123, 0.0112, 0.0143 and 0.0202 cells per tick.

Position equals origin plus direction times distance. Every tick advance distance even for unavailable carriers. On reaching span subtract span, add 8 to that carrier's ID and restore visibility. Keep lane order. Use ordinary double precision and no rounded gameplay positions.

For ID targeting, let D be current Euclidean distance from pilot to object. Lead by its velocity times D/0.48. For a point target, use the requested point directly. Limit ray length to 12. Advance the hook by min(remaining, 0.48) each tick. Test each visible centre against the closest point of that **closed segment** after drift. A radius of 0.42 is inclusive. Choose smallest distance along the segment to that closest point, then lowest lane index. Snap to the chosen centre, hide the ID immediately and turn home with that cargo. A missed ray turns at its end. Starting on the next tick, return at 0.66 cells/tick directly toward the pilot's current location, with no more outbound collisions. On reaching the pilot, credit once or count a miss. Water clips at 36 and records discarded excess. Stock cannot go negative.

## Tick order

1. Increment the tick. Advance all carriers. Advance the hook and apply any return.
2. Every 40th tick spend one water if available. Count the drink. Warn at ticks 440, 1040 and 1640 respectively.
3. At ticks 600, 1200 and 1800 add 14 water per intact collector before any damage. The main tears and the first intact module on the incoming side breaks. West means smallest x, east largest x, north smallest y. Ties prefer the cell closest to the centreline perpendicular to the front (absolute y for west/east, absolute x for north), then smaller y, then smaller x. Ignore broken modules. The main never loses more than four lift in total.
4. Compute weight and lift after every change. If overweight and no timer exists, set `fallAt=tick+160`. If still overweight, preserve the old deadline. If stable, clear it. When a player changes parts, perform this check in that action without advancing time.
5. After all same-tick credits and damage, zero water → `lost / dry`. Otherwise an expired overload → `lost / fall`. At tick 1960 a hydrated raft with sufficient lift gets `won / home`. Insufficient lift gives `lost / fall`. Clear the hook on any finish. A new game cannot inherit old timers, input paths, effects or debris. Repeated steps must leave a finished state unchanged.

Browser rendering may interpolate but must not change these tick outcomes. Numerical reproducibility is checked on game state, not on display frame times.
