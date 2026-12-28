# Ballast Gate · Original development brief

**B2 / 07596 · PlayCanvas · Physics puzzle · Hard · One level**

A brass shutter separates a pearl from a flooded dock. There is no motor. You have three unequal rails to share between two falling balls. Land the orange ballast on the pressure plate and route the mint pearl through the resulting opening. The pearl must come to rest inside the dock long enough to register.

Build the simulation behind the supplied playable surface. Players arrange the hardware before release. During a run only gravity, contact, the switch and the release timer can influence the result. A player must be able to discover more than one arrangement that works. Changing a single timing setting can turn a solution into a collision.

## What to submit

A working English game using the supplied PlayCanvas project, its fixed level data, the [observation contract](INTERFACE.md) and a short note on how to run your work. Include your source, dependency lock, a reproducible input for each of two distinct successful arrangements, one failure, and any added asset credits. Use offline assets, no remote services or keys. Do not hard-code outcomes, paths, releases by screen frame, or special cases for test inputs. Keep the test and ordinary physics identical.

## R1 · Setup and physical motion

Treat the board as a **1000 × 650** vertical plane. The top left is (0, 0). One unit is one marked millimetre. Positive x goes right, positive y goes down, positive angles tilt the right end down. Geometry in [level.mjs](../shared/level.mjs) is authoritative. All rectangle coordinates below are centres.

| Movable body | Size | Start | Mass |
| --- | --- | --- | --- |
| Ballast H | Radius 23 | (100, 72) | 4 |
| Pearl L | Radius 16 | (900, 72) | 1 |

| Static bodies | Geometry |
| --- | --- |
| A, B, C | Lengths 154, 188, 222 respectively. All 16 thick. |
| Sockets 1 to 6 | (155,154), (161,282), (839,158), (846,286), (601,307), (607,427) |
| Pressure assembly | pad (354,350) 144 × 20, back (436,300) 20 × 120, lip (285,339) 6 × 12 |
| Shutter | gate (326,443) 18 × 171 |
| Chute | (356,535) 314 × 18 at −9° |
| Dock | cup (138.5,616) 185 × 22, left-wall (56,567) 20 × 98, right-wall (221,588) 20 × 56 |

1. Give each rail one distinct socket and an angle from −30° to +30° in 6° steps. Moving to an occupied socket exchanges the rails and preserves each rail's angle. A cancelled or invalid drag leaves the layout intact.
2. The initial layout is A at 2 / −12°, B at 4 / +12°, C at 5 / +6°. Initial delay is 0.6 seconds. Allow 0.0 to 2.0 seconds in 0.1 second steps. Drag or select and tap. Keyboard equivalents are A/B/C, 1–6, Q/E and left/right arrows.
3. Lock the complete plan on launch. H starts at tick 0. L has no physical presence until its release tick, even though its reservoir is visible. Both start at rest. Delay 0 releases both at tick 0. Delay 12 releases L at the end of tick 12, with its first moving sample at tick 13.
4. Integrate at **120 fixed steps per simulated second**. Simulate solid contact for the balls, rails, fixed parts and closed gate, including contact between active balls. Sample active contacts at every step. Never steer a ball after release.
5. Use the supplied Matter.js 0.20.0 for reproducibility. World gravity is (0, 1) with scale 0.00118, about 1180 units/s². Use ten position iterations, eight velocity iterations, no sleeping, a 1000/120 ms update, and the remaining engine defaults. Static rectangles have friction 0.28, restitution 0 and slop 0.01. Create circles with maxSides 48, friction 0.20, air friction 0.004, restitution 0.075 and slop 0.01. Set mass explicitly. Bodies start unrotated except for tilted rectangles. Add the fixed list in file order, the three rails, closed gate and H, then L when due. The display uses PlayCanvas entities, a camera and a WebGL2 canvas.

## R2 · Pressure and the one-shot gate

Count using the pose **after** each physics step, before display rounding. Speeds are board units per second. The exact predicate for a steady ballast is simultaneous active contact with `pad`, 304.5 ≤ x ≤ 403.5, 316 ≤ y ≤ 318, |vx| ≤ 100 and |vy| ≤ 30. The half-unit horizontal allowance accounts for the polygon approximation of the ball.

- Start at zero. Each consecutive steady step adds one. Even a one-step interruption at 35 clears the count. The 36th steady step opens the gate for the **next** 150 collision steps. Leave the charge at 36 while open.
- The open gate has no collider. At the end of each open step subtract one, or close immediately if pressure was lost. On closing, restore the collider, clear the charge and mark the switch spent. This run gets no second opening.
- A valid passage happens when L's trailing edge crosses the left face of the gate right to left. The previous centre x must be > 301, the current x ≤ 301, and the current centre y strictly between 357.5 and 528.5. The gate must have been open **at the start of this step**. The final available step counts. Latches once.
- Before passage, hitting a closed gate ends the run as `early` or `late`, depending on whether the switch has been spent. Crossing the clearance line outside a valid opening is `miss`. At closure, an uncleared active pearl with 301 < x < 351 and 341.5 < y < 544.5 is `pinched`.

## R3 · Dock and terminal states

After passage, count a tick only if the entire pearl is inside x = 66…211, y = 558…605, allowing 0.5 units at each side. Equivalently its centre must satisfy **81.5 ≤ x ≤ 195.5 and 573.5 ≤ y ≤ 589.5**. A centre-only overlap, a brush against the lip or entry before passage cannot count. Set the count to zero on exit. The 60th consecutive qualifying tick wins with `docked`.

A centre beyond x < −28, x > 1028 or y > 678 is out. Losing H before passage ends the run as `heavy`. Losing active L ends it as `light`. End remaining runs at tick 960 as `timeout`. Freeze the terminal pose. Show the reason and one practical correction or a success message.

Resolve each tick in this order. Advance bodies, collect contacts, evaluate gate impact and crossing using the prior gate state, update pressure and closure, check dock, check H and L bounds, check time limit, then release L if due and still running. The first terminal reason wins. A legal dock on the final step therefore counts.

## R4 · Retry and inspection

Space launches, pauses or resumes. A pause freezes both bodies, all counters and pending releases until the player advances a single tick, advances 12 ticks or resumes. Opening help or leaving the tab pauses play. Closing help leaves it paused. Reset (R) retains the chosen layout and delay but clears live state, elapsed time, old contacts and the outcome. Restore original layout also resets the plan. A fresh replay must be computed from the plan. A review can inspect past samples without changing the result.

## R5 · Evidence and consistency

Keep the supplied input surface and observation adapter. A 30-draw clock groups 4 ticks per draw, a 60-draw clock groups 2. A terminal draw may be shorter. For the same plan both schedules must have identical contact and event order, ticks, counters, passage, result and reason. Allow at most 0.5 units of Euclidean centre drift per ball per tick between schedules. Use full precision internally. See [INTERFACE.md](INTERFACE.md) for the read-only data format. Ordinary play uses elapsed time.

A complete solution must run in a clean install, accept real input, produce observable physical contacts and pass both distinct routes and the negative cases. A canned victory or a bypass of the gate or dock cannot pass.
